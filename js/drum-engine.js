/**
 * SHRUB 12-Voice Drum Synthesizer + Master Sample-Accurate Lookahead Clock
 * + 8x64 X0X Drum Sequencer + 8-Lane Motion Sequencer + Song Mode
 */

export const DRUM_VOICES = [
  { id: 0, name: 'Kick 1', short: 'BD1', models: ['808 Sub', '909 Punch', 'Analog Boom', 'Tight Club', 'Soft Thump'], pitch: 50, decay: 55, tone: 35, drive: 40, level: 0.9 },
  { id: 1, name: 'Kick 2', short: 'BD2', models: ['FM Zap', 'Hard Tek', 'Acoustic', 'Industrial', 'Sub Drop'], pitch: 58, decay: 45, tone: 60, drive: 55, level: 0.8 },
  { id: 2, name: 'FM Snare', short: 'SD1', models: ['80s Gated', 'Crisp FM', 'Wood Crack', 'Cyber Snap', 'Tight Pop'], pitch: 52, decay: 48, tone: 62, drive: 42, level: 0.85 },
  { id: 3, name: 'AM Snare', short: 'SD2', models: ['Breakbeat', 'Ring Mod', 'Lo-Fi Grit', 'Splashy', 'Noise Snap'], pitch: 56, decay: 40, tone: 58, drive: 48, level: 0.8 },
  { id: 4, name: 'Clap', short: 'CP', models: ['808 Multi', '909 Bright', 'Layered', 'Tight Room', 'Trash Clap'], pitch: 50, decay: 45, tone: 65, drive: 35, level: 0.8 },
  { id: 5, name: 'Low Tom', short: 'LT', models: ['808 Floor', '909 Tom', 'FM Membrane', 'Deep Tribal', 'Synth Tom'], pitch: 38, decay: 52, tone: 42, drive: 25, level: 0.78 },
  { id: 6, name: 'High Tom', short: 'HT', models: ['808 Hi', '909 Hi', 'Timbale', 'FM Pop', 'Disco Tom'], pitch: 66, decay: 42, tone: 52, drive: 25, level: 0.75 },
  { id: 7, name: 'Closed Hat', short: 'CH', models: ['808 Metal', '909 Crisp', 'Noise Tick', 'FM Hat', 'Lo-Fi Hat'], pitch: 62, decay: 22, tone: 72, drive: 20, level: 0.72 },
  { id: 8, name: 'Open Hat', short: 'OH', models: ['808 Sizzle', '909 Open', 'Trash Ride', 'FM Shimmer', 'Airy Hat'], pitch: 60, decay: 64, tone: 76, drive: 25, level: 0.7 },
  { id: 9, name: 'Cowbell', short: 'CB', models: ['808 Classic', 'FM Clank', 'Agogo', 'Bright Bell', 'Electro'], pitch: 55, decay: 38, tone: 64, drive: 30, level: 0.68 },
  { id: 10, name: 'FM Metal', short: 'FM', models: ['Cyber Bell', 'Clang Perc', 'Mini Gong', 'Zap Ping', 'Metallic'], pitch: 60, decay: 50, tone: 70, drive: 35, level: 0.68 },
  { id: 11, name: 'Rimshot', short: 'RM', models: ['808 Rim', 'Woodblock', 'Clave', 'Side Stick', 'Sharp Click'], pitch: 64, decay: 18, tone: 65, drive: 28, level: 0.75 },
];

export const DEFAULT_X0X_LANES = [0, 2, 4, 7, 8, 5, 10, 11]; // 8 lanes mapped to 12 voices

function createEmptyPattern(length = 16) {
  return {
    length,
    tracks: DEFAULT_X0X_LANES.map((voiceId) => ({
      voiceId,
      muted: false,
      steps: Array.from({ length: 64 }, () => ({
        on: false,
        accent: false,
        prob: 100,
        pLockPitch: 0,
        pLockDecay: 0,
      })),
    })),
    acid303: Array.from({ length: 16 }, (_, i) => ({
      on: i % 4 === 0,
      note: 36, // C2
      accent: i === 0 || i === 12,
      slide: i === 8,
    })),
    motionLanes: [
      { name: 'Note Lane', target: 'note', enabled: false, values: [48, 0, 55, 0, 51, 0, 58, 0, 48, 0, 55, 0, 60, 0, 58, 0] },
      { name: 'Filter Cutoff', target: 'cutoff', enabled: false, values: [0, 0.1, 0.25, 0.4, 0.55, 0.35, 0.2, 0.1, -0.1, 0.15, 0.4, 0.65, 0.8, 0.5, 0.2, 0] },
      { name: 'OSC A WT Pos', target: 'wtPos', enabled: false, values: [0, 0.2, 0.4, 0.6, 0.8, 0.6, 0.4, 0.2, 0, -0.2, -0.4, -0.2, 0, 0.2, 0.5, 0.3] },
      { name: 'OSC A Warp', target: 'warp', enabled: false, values: [0, 0, 0.3, 0.5, 0, 0, 0.6, 0.2, 0, 0, 0.4, 0.8, 0.3, 0, 0.2, 0] },
      { name: 'FX Mix', target: 'fxMix', enabled: false, values: [0, 0, 0, 0.2, 0, 0, 0, 0.3, 0, 0, 0, 0.4, 0.6, 0.4, 0.2, 0] },
    ],
  };
}

export class ShrubDrumAndClockEngine {
  constructor(audioEngine) {
    this.audio = audioEngine;
    this.voices = DRUM_VOICES.map((v) => ({ ...v, modelIndex: 0 }));
    this.patterns = {
      A: createEmptyPattern(16),
      B: createEmptyPattern(16),
      C: createEmptyPattern(16),
      D: createEmptyPattern(16),
    };
    this.activePatternId = 'A';
    this.songMode = false;
    this.songChain = ['A', 'A', 'B', 'A'];
    this.songChainIdx = 0;

    // Seed Pattern A with a musical groove right away
    this._seedDefaultGroove(this.patterns.A);
    this._seedVariationGroove(this.patterns.B);

    // Master Transport & Lookahead Clock
    this.bpm = 116;
    this.isPlaying = false;
    this.currentStep = 0;
    this.nextStepTime = 0;
    this.schedulerTimer = null;
    this.arpIndex = 0;
    this.lastStepWallTime = 0;
    this.stepDurationSec = 60 / this.bpm / 4;

    // Callbacks
    this.onStep = null;
    this.onDrumTrigger = null;
    this.onMidiClockPulse = null;
  }

  _seedDefaultGroove(pat) {
    const setSteps = (trackIdx, indices, accents = []) => {
      for (const s of indices) {
        pat.tracks[trackIdx].steps[s].on = true;
        if (accents.includes(s)) pat.tracks[trackIdx].steps[s].accent = true;
      }
    };
    setSteps(0, [0, 4, 8, 12], [0, 8]); // Kick 1
    setSteps(1, [4, 12], [4, 12]); // FM Snare
    setSteps(2, [4, 12]); // Clap
    setSteps(3, [0, 2, 4, 6, 8, 10, 12, 14], [2, 6, 10, 14]); // Closed Hat
    setSteps(4, [2, 10]); // Open Hat
    // Acid 303 line in C minor
    const notes = [36, 36, 48, 36, 39, 36, 43, 46, 36, 36, 48, 43, 41, 39, 36, 43];
    const gates = [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1];
    pat.acid303 = notes.map((n, i) => ({
      on: Boolean(gates[i]),
      note: n,
      accent: i === 0 || i === 6 || i === 12,
      slide: i === 2 || i === 10 || i === 14,
    }));
  }

  _seedVariationGroove(pat) {
    this._seedDefaultGroove(pat);
    pat.tracks[0].steps[14].on = true;
    pat.tracks[5].steps[13].on = true;
    pat.tracks[5].steps[15].on = true;
    pat.tracks[6].steps[11].on = true;
    pat.tracks[6].steps[11].prob = 70;
  }

  getActivePattern() {
    return this.patterns[this.activePatternId] || this.patterns.A;
  }

  setBpm(bpm) {
    this.bpm = Math.max(40, Math.min(220, Number(bpm) || 116));
    this.stepDurationSec = 60 / this.bpm / 4;
  }

  start() {
    const ctx = this.audio.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.currentStep = 0;
    this.songChainIdx = 0;
    if (this.songMode && this.songChain.length > 0) {
      this.activePatternId = this.songChain[0];
    }
    this.nextStepTime = ctx.currentTime + 0.04;
    this.schedulerTimer = setInterval(() => this._schedulerTick(), 22);
  }

  stop() {
    this.isPlaying = false;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.audio.motionOffsets = { cutoff: 0, wtPos: 0, warp: 0, fxMix: 0, pitch: 0 };
  }

  _schedulerTick() {
    if (!this.isPlaying || !this.audio.ctx) return;
    const ctx = this.audio.ctx;
    const lookahead = 0.1;
    while (this.nextStepTime < ctx.currentTime + lookahead) {
      this._scheduleStep(this.currentStep, this.nextStepTime);
      this._advanceStep();
    }
  }

  _advanceStep() {
    this.stepDurationSec = 60 / this.bpm / 4;
    this.nextStepTime += this.stepDurationSec;
    const pat = this.getActivePattern();
    this.currentStep += 1;
    if (this.currentStep >= pat.length) {
      this.currentStep = 0;
      if (this.songMode && this.songChain.length > 0) {
        this.songChainIdx = (this.songChainIdx + 1) % this.songChain.length;
        this.activePatternId = this.songChain[this.songChainIdx];
      }
    }
  }

  _scheduleStep(stepIndex, when) {
    const pat = this.getActivePattern();
    const step16 = stepIndex % 16;

    // 1. Trigger PUMP Sidechain on quarter or eighth beats
    if (this.audio.patch.pump.enabled) {
      if ((this.audio.patch.pump.rate === '1/4' && stepIndex % 4 === 0) ||
          (this.audio.patch.pump.rate === '1/8' && stepIndex % 2 === 0)) {
        this.audio.triggerPump(when, this.bpm);
      }
    }

    // 2. Schedule 6 MIDI clock pulses per 16th note (24 PPQN)
    if (this.onMidiClockPulse) {
      for (let p = 0; p < 6; p++) {
        const delayMs = Math.max(0, (when - this.audio.ctx.currentTime + (p * this.stepDurationSec) / 6) * 1000);
        setTimeout(() => this.onMidiClockPulse && this.onMidiClockPulse(), delayMs);
      }
    }

    // 3. 8-Track X0X Drums (with probability, accent & per-step parameter locks)
    for (const track of pat.tracks) {
      if (track.muted) continue;
      const cell = track.steps[stepIndex];
      if (!cell || !cell.on) continue;
      if (cell.prob < 100 && Math.random() * 100 > cell.prob) continue;
      this.triggerDrum(track.voiceId, when, {
        accent: cell.accent,
        pitchLock: cell.pLockPitch || 0,
        decayLock: cell.pLockDecay || 0,
      });
    }

    // 4. Dedicated 303 Acid Lane
    const acidStep = pat.acid303[step16];
    if (this.audio.patch.acid303.enabled && acidStep && acidStep.on) {
      this.audio.trigger303(acidStep.note, {
        accent: acidStep.accent,
        slide: acidStep.slide,
        duration: this.stepDurationSec * 0.92,
        when,
      });
    }

    // 5. 8-Lane Motion Sequencer (Note lane + Parameter motion automation)
    for (const lane of pat.motionLanes) {
      if (!lane.enabled) continue;
      const val = lane.values[step16];
      if (lane.target === 'note' && val > 0) {
        const delayMs = Math.max(0, (when - this.audio.ctx.currentTime) * 1000);
        setTimeout(() => {
          if (!this.isPlaying) return;
          this.audio.noteOn(val, 0.78);
          setTimeout(() => this.audio.noteOff(val), Math.max(40, this.stepDurationSec * 820));
        }, delayMs);
      } else if (lane.target in this.audio.motionOffsets) {
        this.audio.motionOffsets[lane.target] = val;
      }
    }

    // 6. Algorithmic Arpeggiator (when keys are held)
    const perf = this.audio.patch.performance;
    if (perf.arpMode !== 'Off' && this.audio.heldKeys.size > 0) {
      const rateDiv = perf.arpRate === '1/8' ? 2 : 1;
      if (stepIndex % rateDiv === 0) {
        this._triggerArpStep(when);
      }
    }

    // 7. Notify UI playhead & Timing Grader on exact wall time
    const delayMs = Math.max(0, (when - this.audio.ctx.currentTime) * 1000);
    setTimeout(() => {
      this.lastStepWallTime = performance.now();
      if (this.onStep) this.onStep(stepIndex, this.activePatternId, this.lastStepWallTime);
    }, delayMs);
  }

  _triggerArpStep(when) {
    const perf = this.audio.patch.performance;
    const baseNotes = Array.from(this.audio.heldKeys).sort((a, b) => a - b);
    const expanded = [];
    for (let oct = 0; oct < (perf.arpOctaves || 1); oct++) {
      for (const n of baseNotes) {
        for (const mapped of this.audio.mapPerformanceNotes(n)) {
          expanded.push(Math.min(108, mapped + oct * 12));
        }
      }
    }
    const pool = Array.from(new Set(expanded)).sort((a, b) => a - b);
    if (!pool.length) return;

    let noteToPlay = pool[0];
    if (perf.arpMode === 'Up') {
      noteToPlay = pool[this.arpIndex % pool.length];
    } else if (perf.arpMode === 'Down') {
      noteToPlay = pool[pool.length - 1 - (this.arpIndex % pool.length)];
    } else if (perf.arpMode === 'Up-Down') {
      const span = Math.max(1, pool.length * 2 - 2);
      const pos = this.arpIndex % span;
      noteToPlay = pos < pool.length ? pool[pos] : pool[span - pos];
    } else if (perf.arpMode === 'Random') {
      noteToPlay = pool[Math.floor(Math.random() * pool.length)];
    } else if (perf.arpMode === 'Euclidean') {
      // 5-over-16 Euclidean accent pattern
      const hit = ((this.arpIndex * 5) % 16) < 5;
      this.arpIndex++;
      if (!hit) return;
      noteToPlay = pool[this.arpIndex % pool.length];
    } else if (perf.arpMode === 'Chord Pulse') {
      const delayMs = Math.max(0, (when - this.audio.ctx.currentTime) * 1000);
      setTimeout(() => {
        for (const n of pool.slice(0, 4)) {
          this.audio.noteOn(n, 0.72, { bypassPerformance: true });
          setTimeout(() => this.audio.noteOff(n), Math.max(40, this.stepDurationSec * 700));
        }
      }, delayMs);
      this.arpIndex++;
      return;
    }

    this.arpIndex++;
    const delayMs = Math.max(0, (when - this.audio.ctx.currentTime) * 1000);
    setTimeout(() => {
      this.audio.noteOn(noteToPlay, 0.8, { bypassPerformance: true });
      setTimeout(() => this.audio.noteOff(noteToPlay), Math.max(40, this.stepDurationSec * 780));
    }, delayMs);
  }

  /** Synthesize any of the 12 SHRUB Drum Voices with 5 models & 4 shaping controls */
  triggerDrum(voiceId, when = null, { accent = false, pitchLock = 0, decayLock = 0 } = {}) {
    const ctx = this.audio.ensureContext();
    const t = when ?? ctx.currentTime;
    const v = this.voices[voiceId];
    if (!v) return;

    const m = v.modelIndex || 0;
    const pitchFactor = Math.pow(2, ((v.pitch - 50) * 0.24 + pitchLock) / 12);
    const decayScale = Math.max(0.15, ((v.decay + decayLock) / 50));
    const toneNorm = v.tone / 100;
    const driveNorm = v.drive / 100;
    const gainLevel = v.level * (accent ? 1.25 : 0.92);

    const out = ctx.createGain();
    out.gain.value = gainLevel;
    out.connect(this.audio.drumBus);

    if (voiceId === 0 || voiceId === 1) {
      // Kick 1 & Kick 2
      const osc = ctx.createOscillator();
      osc.type = voiceId === 1 && m >= 1 ? 'triangle' : 'sine';
      const baseHz = (voiceId === 0 ? 48 : 58) * pitchFactor * (1 + m * 0.08);
      const startHz = baseHz * (3.2 + toneNorm * 3.8 + (voiceId === 1 ? 1.5 : 0));
      const dec = (0.18 + decayScale * 0.36);

      osc.frequency.setValueAtTime(startHz, t);
      osc.frequency.exponentialRampToValueAtTime(baseHz, t + 0.032 + (1 - toneNorm) * 0.03);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(1.0, t + 0.003);
      env.gain.exponentialRampToValueAtTime(0.001, t + dec);

      const shaper = ctx.createWaveShaper();
      shaper.curve = this.audio._makeDistortionCurve(driveNorm * 0.75);

      osc.connect(shaper);
      shaper.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + dec + 0.02);
    } else if (voiceId === 2 || voiceId === 3) {
      // FM Snare & AM Snare
      const dec = 0.12 + decayScale * 0.24;
      const bodyOsc = ctx.createOscillator();
      bodyOsc.type = 'triangle';
      const bodyHz = (voiceId === 2 ? 185 : 215) * pitchFactor * (1 + m * 0.07);
      bodyOsc.frequency.setValueAtTime(bodyHz * 1.4, t);
      bodyOsc.frequency.exponentialRampToValueAtTime(bodyHz, t + 0.04);

      const modOsc = ctx.createOscillator();
      modOsc.frequency.value = bodyHz * (voiceId === 2 ? 1.7 + m * 0.35 : 2.3 + m * 0.4);
      const modGain = ctx.createGain();
      modGain.gain.value = voiceId === 2 ? bodyHz * (0.8 + toneNorm * 2.4) : 0.6;
      if (voiceId === 2) {
        modOsc.connect(modGain);
        modGain.connect(bodyOsc.frequency);
      }

      const bodyEnv = ctx.createGain();
      bodyEnv.gain.setValueAtTime(0.75, t);
      bodyEnv.gain.exponentialRampToValueAtTime(0.001, t + dec * 0.7);
      bodyOsc.connect(bodyEnv);
      bodyEnv.connect(out);

      // Noise snap
      const noise = ctx.createBufferSource();
      noise.buffer = this.audio.noiseBuffers.White;
      const bp = ctx.createBiquadFilter();
      bp.type = 'highpass';
      bp.frequency.value = 900 + toneNorm * 2600;
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.85, t);
      // 80s Gated Snare model (m===0 on FM Snare) holds then gates sharply!
      if (voiceId === 2 && m === 0) {
        nEnv.gain.setValueAtTime(0.85, t + dec * 0.65);
        nEnv.gain.linearRampToValueAtTime(0.001, t + dec * 0.85);
      } else {
        nEnv.gain.exponentialRampToValueAtTime(0.001, t + dec);
      }
      noise.connect(bp);
      bp.connect(nEnv);
      nEnv.connect(out);

      bodyOsc.start(t);
      modOsc.start(t);
      noise.start(t);
      bodyOsc.stop(t + dec + 0.03);
      modOsc.stop(t + dec + 0.03);
      noise.stop(t + dec + 0.03);
    } else if (voiceId === 4) {
      // Clap (multi-burst bandpass noise)
      const dec = 0.14 + decayScale * 0.22;
      const bursts = [0, 0.011, 0.022, 0.034];
      for (let i = 0; i < bursts.length; i++) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.audio.noiseBuffers.White;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = (1100 + toneNorm * 1400 + m * 160) * pitchFactor;
        bp.Q.value = 1.6;
        const env = ctx.createGain();
        const bt = t + bursts[i];
        const bDec = i === bursts.length - 1 ? dec : 0.018;
        env.gain.setValueAtTime(0.75, bt);
        env.gain.exponentialRampToValueAtTime(0.001, bt + bDec);
        noise.connect(bp);
        bp.connect(env);
        env.connect(out);
        noise.start(bt);
        noise.stop(bt + bDec + 0.02);
      }
    } else if (voiceId === 5 || voiceId === 6) {
      // Low Tom & High Tom
      const osc = ctx.createOscillator();
      osc.type = m >= 2 ? 'triangle' : 'sine';
      const baseHz = (voiceId === 5 ? 92 : 165) * pitchFactor * (1 + m * 0.07);
      const dec = 0.14 + decayScale * 0.28;
      osc.frequency.setValueAtTime(baseHz * 1.65, t);
      osc.frequency.exponentialRampToValueAtTime(baseHz, t + 0.06);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.9, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + dec);
      osc.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + dec + 0.02);
    } else if (voiceId === 7 || voiceId === 8) {
      // Closed Hat & Open Hat (metallic noise + highpass)
      const isOpen = voiceId === 8;
      const dec = (isOpen ? 0.18 + decayScale * 0.42 : 0.03 + decayScale * 0.075);
      const noise = ctx.createBufferSource();
      noise.buffer = this.audio.noiseBuffers.White;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = (5200 + toneNorm * 4500 + m * 400) * pitchFactor;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = (8200 + m * 600) * pitchFactor;
      bp.Q.value = 1.1;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.65, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + dec);
      noise.connect(hp);
      hp.connect(bp);
      bp.connect(env);
      env.connect(out);
      noise.start(t);
      noise.stop(t + dec + 0.02);
    } else if (voiceId === 9) {
      // Cowbell (808 dual detuned squares through bandpass)
      const dec = 0.09 + decayScale * 0.24;
      const freqs = [540 * pitchFactor, 800 * pitchFactor * (1 + m * 0.04)];
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 720 * pitchFactor;
      bp.Q.value = 2.6;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.65, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + dec);
      bp.connect(env);
      env.connect(out);
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(f, t);
        osc.connect(bp);
        osc.start(t);
        osc.stop(t + dec + 0.02);
      }
    } else if (voiceId === 10) {
      // FM Metal Percussion
      const dec = 0.1 + decayScale * 0.35;
      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const ratio = 1.414 + m * 0.57;
      car.frequency.setValueAtTime(340 * pitchFactor, t);
      mod.frequency.setValueAtTime(340 * pitchFactor * ratio, t);
      const mGain = ctx.createGain();
      mGain.gain.setValueAtTime(600 + toneNorm * 2200, t);
      mGain.gain.exponentialRampToValueAtTime(40, t + dec);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.7, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + dec);
      mod.connect(mGain);
      mGain.connect(car.frequency);
      car.connect(env);
      env.connect(out);
      car.start(t);
      mod.start(t);
      car.stop(t + dec + 0.02);
      mod.stop(t + dec + 0.02);
    } else {
      // Rimshot (sharp woody transient)
      const dec = 0.035 + decayScale * 0.06;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime((440 + m * 90) * pitchFactor, t);
      osc.frequency.exponentialRampToValueAtTime(190 * pitchFactor, t + 0.015);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1650 * pitchFactor;
      bp.Q.value = 3.2;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.95, t);
      env.gain.exponentialRampToValueAtTime(0.001, t + dec);
      osc.connect(bp);
      bp.connect(env);
      env.connect(out);
      osc.start(t);
      osc.stop(t + dec + 0.02);
    }

    if (this.onDrumTrigger) {
      const delayMs = Math.max(0, (t - ctx.currentTime) * 1000);
      setTimeout(() => this.onDrumTrigger && this.onDrumTrigger(voiceId), delayMs);
    }
  }

  randomizePattern(patternId = this.activePatternId) {
    const pat = this.patterns[patternId];
    if (!pat) return;
    const densities = [0.28, 0.2, 0.16, 0.55, 0.14, 0.12, 0.12, 0.18];
    pat.tracks.forEach((tr, idx) => {
      for (let s = 0; s < pat.length; s++) {
        const hit = idx === 0 ? (s % 4 === 0 || Math.random() < 0.12) : Math.random() < densities[idx];
        tr.steps[s].on = hit;
        tr.steps[s].accent = hit && Math.random() < 0.25;
        tr.steps[s].prob = hit && Math.random() < 0.2 ? 75 : 100;
      }
    });
  }
}
