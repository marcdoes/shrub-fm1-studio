/**
 * SHRUB FM-1 Web Audio Synthesizer Engine
 * Simulates Dual Wavetable Oscillators (A & B), 22 REMAP + Classic Warp Modes,
 * Unison (1-8) + DRAFT Polyphony, Sub Osc, 6 Noise Colors (incl. RADIO),
 * Dedicated 303 Acid Bassline, Shared Stereo Filter (MG/Acid/SVF/Comb/Formant),
 * ENV 1-3, LFO 1-4, Chaos 1-2, 16-Slot Mod Matrix, 7-Slot Reorderable FX Rack,
 * PUMP Sidechain, SEL Scale/Chords, Algorithmic Arp, and Global Voicing.
 */

export const WAVETABLES = [
  'Basic Shapes',
  'Analog Saw/Sq',
  'Digital Spectral',
  'FM Metallic',
  'Acid Pulse',
  'Formant Choir',
  'Reese Growl',
  'Glass Bells',
];

export const REMAP_WARP_MODES = [
  'REMAP 01: Soft Fold',
  'REMAP 02: Hard Fold',
  'REMAP 03: Sine Shaper',
  'REMAP 04: Tube Warmth',
  'REMAP 05: Rectify Half',
  'REMAP 06: Rectify Full',
  'REMAP 07: Bit Quantize',
  'REMAP 08: Zero-Cross Notch',
  'REMAP 09: Chebyshev 3rd',
  'REMAP 10: Chebyshev 5th',
  'REMAP 11: Asymmetric Clip',
  'REMAP 12: Wave Mirror',
  'REMAP 13: Phase Pinch',
  'REMAP 14: Staircase 6',
  'REMAP 15: S-Curve Punch',
  'REMAP 16: Cubic Saturate',
  'REMAP 17: Dual Peak Fold',
  'REMAP 18: Harmonics Odd',
  'REMAP 19: Harmonics Even',
  'REMAP 20: Parabolic Bend',
  'REMAP 21: Glitch Step',
  'REMAP 22: Sub-Octave Crush',
];

export const CLASSIC_WARP_MODES = [
  'Off',
  'Sync',
  'Bend+',
  'Bend-',
  'PWM',
  'FM (from B)',
  'AM (from B)',
  'RM (from B)',
];

export const ALL_WARP_MODES = [...CLASSIC_WARP_MODES, ...REMAP_WARP_MODES];

export const NOISE_COLORS = [
  'White',
  'Pink',
  'Brown',
  'Vinyl',
  'Tape Hiss',
  'RADIO',
];

export const FILTER_TYPES = [
  'MG Ladder',
  'Acid Ladder',
  'SVF LP',
  'SVF BP',
  'SVF HP',
  'Comb',
  'Formant',
];

export const MOD_SOURCES = [
  'Off',
  'ENV 1',
  'ENV 2',
  'ENV 3',
  'LFO 1',
  'LFO 2',
  'LFO 3',
  'LFO 4',
  'CHAOS 1',
  'CHAOS 2',
  'Velocity',
  'ModWheel',
];

export const MOD_DESTS = [
  'Off',
  'OSC A WT Pos',
  'OSC B WT Pos',
  'OSC A Warp',
  'OSC B Warp',
  'Filter Cutoff',
  'Filter Res',
  'Master Pitch',
  'OSC A Level',
  'Noise Level',
  'FX Mix',
  '303 Cutoff',
];

export const SCALES = {
  Chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  Minor: [0, 2, 3, 5, 7, 8, 10],
  Major: [0, 2, 4, 5, 7, 9, 11],
  Dorian: [0, 2, 3, 5, 7, 9, 10],
  Mixolydian: [0, 2, 4, 5, 7, 9, 10],
  'Minor Pent': [0, 3, 5, 7, 10],
  'Harm Minor': [0, 2, 3, 5, 7, 8, 11],
  Lydian: [0, 2, 4, 6, 7, 9, 11],
};

export const CHORD_MODES = {
  Off: [0],
  'Power 5th': [0, 7],
  'Major Triad': [0, 4, 7],
  'Minor Triad': [0, 3, 7],
  Sus2: [0, 2, 7],
  Sus4: [0, 5, 7],
  Min7: [0, 3, 7, 10],
  Maj7: [0, 4, 7, 11],
  Dom9: [0, 4, 7, 10, 14],
};

export const ARP_MODES = ['Off', 'Up', 'Down', 'Up-Down', 'Random', 'Euclidean', 'Chord Pulse'];

export const FX_TYPES = [
  { id: 'distortion', name: 'Distortion / Tube' },
  { id: 'chorus', name: 'Chorus' },
  { id: 'phaser', name: 'Phaser' },
  { id: 'flanger', name: 'Flanger' },
  { id: 'delay', name: 'Delay' },
  { id: 'reverb', name: 'Reverb' },
  { id: 'comp', name: 'Compressor / EQ' },
];

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiToFreq(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}

export function midiToName(note) {
  const oct = Math.floor(note / 12) - 1;
  return `${NOTE_NAMES[((note % 12) + 12) % 12]}${oct}`;
}

export function createDefaultPatch() {
  return {
    name: '01: INIT SERUM SAW',
    oscA: {
      enabled: true,
      wavetable: 'Analog Saw/Sq',
      wtPos: 25,
      unison: 4,
      detune: 22,
      octave: 0,
      level: 0.75,
      warpMode: 'Off',
      warpAmt: 0,
    },
    oscB: {
      enabled: false,
      wavetable: 'Basic Shapes',
      wtPos: 50,
      unison: 1,
      detune: 10,
      octave: 0,
      level: 0.5,
      warpMode: 'Off',
      warpAmt: 0,
    },
    sub: {
      enabled: true,
      shape: 'sine',
      octave: -1,
      level: 0.35,
    },
    noise: {
      enabled: false,
      color: 'RADIO',
      level: 0.2,
      tone: 55,
    },
    acid303: {
      enabled: true,
      wave: 'sawtooth',
      cutoff: 520,
      res: 14,
      envMod: 72,
      decay: 0.24,
      accent: 0.75,
      slideTime: 0.065,
      level: 0.65,
    },
    filter: {
      type: 'MG Ladder',
      cutoff: 3200,
      res: 2.2,
      drive: 18,
      keytrack: 35,
      envAmt: 2600,
    },
    envelopes: [
      { name: 'ENV 1 (Amp)', attack: 0.01, decay: 0.35, sustain: 0.72, release: 0.32 },
      { name: 'ENV 2 (Filter)', attack: 0.008, decay: 0.28, sustain: 0.25, release: 0.25 },
      { name: 'ENV 3 (Mod)', attack: 0.05, decay: 0.6, sustain: 0.4, release: 0.5 },
    ],
    lfos: [
      { name: 'LFO 1', shape: 'sine', rate: 0.8, sync: false, depth: 0.5, custom: [0, 0.4, 0.8, 1, 0.8, 0.4, 0, -0.4, -0.8, -1, -0.8, -0.4, 0, 0.3, 0.6, 0.2] },
      { name: 'LFO 2', shape: 'triangle', rate: 2.0, sync: false, depth: 0.5, custom: [-1, -0.5, 0, 0.5, 1, 0.5, 0, -0.5, -1, -0.5, 0, 0.5, 1, 0.5, 0, -0.5] },
      { name: 'LFO 3', shape: 'saw', rate: 0.25, sync: false, depth: 0.5, custom: [1, 0.85, 0.7, 0.55, 0.4, 0.25, 0.1, -0.05, -0.2, -0.35, -0.5, -0.65, -0.8, -0.9, -1, 0] },
      { name: 'LFO 4', shape: 's&h', rate: 4.0, sync: false, depth: 0.5, custom: [0.6, 0.6, -0.4, -0.4, 0.9, 0.9, -0.8, -0.8, 0.2, 0.2, -0.1, -0.1, 0.7, 0.7, -0.6, -0.6] },
    ],
    chaos: [
      { name: 'CHAOS 1', rate: 0.45, smooth: 0.88, value: 0 },
      { name: 'CHAOS 2', rate: 1.4, smooth: 0.72, value: 0 },
    ],
    modMatrix: Array.from({ length: 16 }, (_, idx) => {
      if (idx === 0) return { slot: 1, source: 'ENV 2', dest: 'Filter Cutoff', amount: 45, bipolar: false };
      if (idx === 1) return { slot: 2, source: 'LFO 1', dest: 'OSC A WT Pos', amount: 25, bipolar: true };
      return { slot: idx + 1, source: 'Off', dest: 'Off', amount: 0, bipolar: true };
    }),
    fxRack: [
      { id: 'distortion', name: 'Distortion / Tube', enabled: false, mix: 0.35, param1: 0.45, param2: 0.5 },
      { id: 'chorus', name: 'Chorus', enabled: true, mix: 0.32, param1: 0.35, param2: 0.5 },
      { id: 'phaser', name: 'Phaser', enabled: false, mix: 0.4, param1: 0.4, param2: 0.5 },
      { id: 'flanger', name: 'Flanger', enabled: false, mix: 0.35, param1: 0.3, param2: 0.5 },
      { id: 'delay', name: 'Delay', enabled: true, mix: 0.24, param1: 0.375, param2: 0.38 },
      { id: 'reverb', name: 'Reverb', enabled: true, mix: 0.28, param1: 0.62, param2: 0.5 },
      { id: 'comp', name: 'Compressor / EQ', enabled: true, mix: 1.0, param1: 0.45, param2: 0.55 },
    ],
    pump: {
      enabled: false,
      depth: 0.65,
      rate: '1/4', // '1/4' | '1/8'
      curve: 0.6,
    },
    performance: {
      scale: 'Chromatic',
      root: 0, // C
      chordMode: 'Off',
      arpMode: 'Off',
      arpRate: '1/16',
      arpOctaves: 1,
      voicingMode: 'Poly', // Poly | Mono | Legato
      draftMode: false,
      glide: 0.04,
    },
    mixer: {
      syn: 0.8,
      sub: 0.65,
      bass303: 0.75,
      drums: 0.85,
      master: 0.85,
    },
  };
}

function makeRemapCurve(modeIndex, amount) {
  const n = 512;
  const curve = new Float32Array(n);
  const k = Math.max(0.05, amount / 100);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    let y = x;
    switch (modeIndex % 22) {
      case 0: y = Math.sin(x * Math.PI * (0.5 + k * 2.2)); break; // Soft Fold
      case 1: y = Math.asin(Math.sin(x * (1 + k * 5))) * (2 / Math.PI); break; // Hard Fold
      case 2: y = Math.sin(x * (1.2 + k * 3.5)); break;
      case 3: y = Math.tanh(x * (1 + k * 7)); break;
      case 4: y = x > 0 ? x : x * (1 - k); break;
      case 5: y = Math.abs(x) * 2 - 1; y = x * (1 - k) + y * k; break;
      case 6: { const steps = Math.max(2, Math.round(16 - k * 13)); y = Math.round(x * steps) / steps; break; }
      case 7: y = Math.abs(x) < k * 0.45 ? 0 : x; break;
      case 8: y = (1 - k) * x + k * (4 * x * x * x - 3 * x); break;
      case 9: y = (1 - k) * x + k * (16 * Math.pow(x, 5) - 20 * Math.pow(x, 3) + 5 * x); break;
      case 10: y = x > 0 ? Math.tanh(x * (1 + k * 8)) : Math.tanh(x * (1 + k * 2)); break;
      case 11: y = (1 - k) * x + k * Math.cos(x * Math.PI * 1.5); break;
      case 12: y = Math.sign(x) * Math.pow(Math.abs(x), 1 + k * 3); break;
      case 13: y = Math.round(x * 6) / 6 * k + x * (1 - k); break;
      case 14: y = Math.tanh(Math.sinh(x * (1 + k * 1.5))); break;
      case 15: y = x - (k * 0.33) * x * x * x; break;
      case 16: y = Math.sin(x * Math.PI * (1 + k * 3.5)) * Math.cos(x * k * 2); break;
      case 17: y = Math.tanh(x * (1 + k * 5)) + 0.25 * k * Math.sin(3 * x * Math.PI); break;
      case 18: y = x + 0.4 * k * (2 * x * x - 1); break;
      case 19: y = (1 - k) * x + k * (x * Math.abs(x) * 1.6); break;
      case 20: y = (Math.floor((x + 1) * (3 + k * 9)) % 2 === 0 ? x : -x * 0.7); break;
      default: y = Math.tanh((x + 0.5 * k * Math.sign(Math.sin(x * 6))) * 2); break;
    }
    curve[i] = Math.max(-1, Math.min(1, y));
  }
  return curve;
}

export class ShrubAudioEngine {
  constructor() {
    this.ctx = null;
    this.patch = createDefaultPatch();
    this.masterGain = null;
    this.synBus = null;
    this.subBus = null;
    this.bass303Bus = null;
    this.drumBus = null;
    this.pumpGain = null;
    this.analyser = null;

    // Shared Stereo Filter nodes
    this.filterInput = null;
    this.filterDrive = null;
    this.filterA = null;
    this.filterB = null;
    this.combDelay = null;
    this.combFb = null;
    this.combWet = null;
    this.filterDryOut = null;
    this.filterOutput = null;

    // FX chain nodes
    this.fxNodes = {};
    this.fxChainIn = null;
    this.fxChainOut = null;

    // Voices & state
    this.activeVoices = new Map(); // id -> voice obj
    this.heldKeys = new Set();
    this.lastFreq = 220;
    this.modWheel = 0;
    this.voiceCounter = 0;
    this.modTimer = null;
    this.lfoPhase = [0, 0, 0, 0];
    this.shValues = [0, 0, 0, 0];
    this.chaosState = [
      { x: 0.1, y: 0.2, z: 0.3, out: 0 },
      { x: -0.2, y: 0.4, z: 0.1, out: 0 },
    ];
    this.motionOffsets = {
      cutoff: 0,
      wtPos: 0,
      warp: 0,
      fxMix: 0,
      pitch: 0,
    };

    // Cached buffers
    this.noiseBuffers = {};
    this.reverbBuffer = null;
    this.waveCache = new Map();

    // 303 persistent monophonic voice state
    this.last303Note = null;

    // Listeners
    this.onVoiceCountChange = null;
  }

  ensureContext() {
    // On iPadOS 17+ Safari, set AudioSession to 'playback' so the iPad Silent toggle does not mute Web Audio
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch (_) {}

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this._buildAudioGraph();
      this._startModLoop();
    }
    if (this.ctx.state !== 'running') {
      try {
        this.ctx.resume();
        // iOS/iPadOS WebKit hardware wake: play a 1-sample silent buffer synchronously inside user gesture
        const silentBuf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch (_) {}
    }
    return this.ctx;
  }

  _buildAudioGraph() {
    const ctx = this.ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.patch.mixer.master;

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.78;

    this.pumpGain = ctx.createGain();
    this.pumpGain.gain.value = 1.0;

    // Buses
    this.synBus = ctx.createGain();
    this.synBus.gain.value = this.patch.mixer.syn;

    this.subBus = ctx.createGain();
    this.subBus.gain.value = this.patch.mixer.sub;

    this.bass303Bus = ctx.createGain();
    this.bass303Bus.gain.value = this.patch.mixer.bass303;

    this.drumBus = ctx.createGain();
    this.drumBus.gain.value = this.patch.mixer.drums;

    // Shared Stereo Filter Section
    this.filterInput = ctx.createGain();
    this.filterDrive = ctx.createWaveShaper();
    this.filterDrive.oversample = '2x';
    this.filterA = ctx.createBiquadFilter();
    this.filterB = ctx.createBiquadFilter();
    this.filterOutput = ctx.createGain();

    // Comb path
    this.combDelay = ctx.createDelay(0.1);
    this.combDelay.delayTime.value = 0.006;
    this.combFb = ctx.createGain();
    this.combFb.gain.value = 0.65;
    this.combWet = ctx.createGain();
    this.combWet.gain.value = 0;

    this.filterInput.connect(this.filterDrive);
    this.filterDrive.connect(this.filterA);
    this.filterA.connect(this.filterB);
    this.filterB.connect(this.filterOutput);

    // Parallel comb / formant path
    this.filterDrive.connect(this.combDelay);
    this.combDelay.connect(this.combFb);
    this.combFb.connect(this.combDelay);
    this.combDelay.connect(this.combWet);
    this.combWet.connect(this.filterOutput);

    // FX chain endpoints
    this.fxChainIn = ctx.createGain();
    this.fxChainOut = ctx.createGain();
    this.filterOutput.connect(this.fxChainIn);

    this._createNoiseBuffers();
    this._createReverbImpulse();
    this._buildFxModules();
    this.rebuildFxChain();

    // Wire buses -> PUMP -> Master -> Analyser -> Speakers
    this.fxChainOut.connect(this.synBus);
    this.synBus.connect(this.pumpGain);
    this.subBus.connect(this.pumpGain);
    this.bass303Bus.connect(this.pumpGain);

    // Drums bypass PUMP sidechain ducking (drums are the punch!)
    this.drumBus.connect(this.masterGain);
    this.pumpGain.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    this.updateFilterParams();
    this.updateMixer();
  }

  _createNoiseBuffers() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    for (const color of NOISE_COLORS) {
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (color === 'White') {
          data[i] = white * 0.55;
        } else if (color === 'Pink') {
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.96300 * b1 + white * 0.2965164;
          b2 = 0.57000 * b2 + white * 1.0526913;
          data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
        } else if (color === 'Brown') {
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 2.8;
        } else if (color === 'Vinyl') {
          const crackle = Math.random() > 0.9982 ? (Math.random() * 2 - 1) * 0.95 : 0;
          lastOut = (lastOut + 0.04 * white) / 1.04;
          data[i] = lastOut * 0.9 + crackle;
        } else if (color === 'Tape Hiss') {
          const hiss = white - lastOut * 0.55;
          lastOut = white;
          data[i] = hiss * 0.24;
        } else {
          // RADIO: AM carrier heterodyne + static bursts + shortwave flutter
          const t = i / ctx.sampleRate;
          const carrier = Math.sin(2 * Math.PI * (1450 + Math.sin(t * 2.7) * 420) * t) * 0.16;
          const flutter = 0.5 + 0.5 * Math.sin(2 * Math.PI * 5.2 * t);
          const burst = Math.random() > 0.995 ? (Math.random() * 2 - 1) * 0.8 : 0;
          data[i] = (white * 0.35 * flutter + carrier + burst) * 0.7;
        }
      }
      this.noiseBuffers[color] = buf;
    }
  }

  _createReverbImpulse() {
    const ctx = this.ctx;
    const length = Math.floor(ctx.sampleRate * 2.6);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.4);
        data[i] = (Math.random() * 2 - 1) * decay;
      }
    }
    this.reverbBuffer = impulse;
  }

  _makeDistortionCurve(amount = 0.5) {
    const n = 256;
    const curve = new Float32Array(n);
    const drive = 1 + amount * 28;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(x * drive);
    }
    return curve;
  }

  _buildFxModules() {
    const ctx = this.ctx;

    const makeDryWetSlot = (id, wireWet) => {
      const input = ctx.createGain();
      const output = ctx.createGain();
      const dry = ctx.createGain();
      const wet = ctx.createGain();
      input.connect(dry);
      dry.connect(output);
      const extras = wireWet(input, wet);
      wet.connect(output);
      this.fxNodes[id] = { input, output, dry, wet, ...extras };
    };

    // 1. Distortion / Tube
    makeDryWetSlot('distortion', (inp, wet) => {
      const shaper = ctx.createWaveShaper();
      shaper.curve = this._makeDistortionCurve(0.45);
      shaper.oversample = '2x';
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 6000;
      inp.connect(shaper);
      shaper.connect(tone);
      tone.connect(wet);
      return { shaper, tone };
    });

    // 2. Chorus
    makeDryWetSlot('chorus', (inp, wet) => {
      const d1 = ctx.createDelay(0.08);
      d1.delayTime.value = 0.018;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.85;
      const depth = ctx.createGain();
      depth.gain.value = 0.004;
      lfo.connect(depth);
      depth.connect(d1.delayTime);
      lfo.start();
      inp.connect(d1);
      d1.connect(wet);
      return { delay: d1, lfo, depth };
    });

    // 3. Phaser
    makeDryWetSlot('phaser', (inp, wet) => {
      const ap1 = ctx.createBiquadFilter();
      const ap2 = ctx.createBiquadFilter();
      ap1.type = 'allpass';
      ap2.type = 'allpass';
      ap1.frequency.value = 900;
      ap2.frequency.value = 1800;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.6;
      const depth = ctx.createGain();
      depth.gain.value = 650;
      lfo.connect(depth);
      depth.connect(ap1.frequency);
      depth.connect(ap2.frequency);
      lfo.start();
      inp.connect(ap1);
      ap1.connect(ap2);
      ap2.connect(wet);
      return { ap1, ap2, lfo, depth };
    });

    // 4. Flanger
    makeDryWetSlot('flanger', (inp, wet) => {
      const d = ctx.createDelay(0.04);
      d.delayTime.value = 0.004;
      const fb = ctx.createGain();
      fb.gain.value = 0.55;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.35;
      const depth = ctx.createGain();
      depth.gain.value = 0.0025;
      lfo.connect(depth);
      depth.connect(d.delayTime);
      lfo.start();
      inp.connect(d);
      d.connect(fb);
      fb.connect(d);
      d.connect(wet);
      return { delay: d, fb, lfo, depth };
    });

    // 5. Delay
    makeDryWetSlot('delay', (inp, wet) => {
      const d = ctx.createDelay(1.5);
      d.delayTime.value = 0.375;
      const fb = ctx.createGain();
      fb.gain.value = 0.38;
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 4200;
      inp.connect(d);
      d.connect(damp);
      damp.connect(fb);
      fb.connect(d);
      damp.connect(wet);
      return { delay: d, fb, damp };
    });

    // 6. Reverb
    makeDryWetSlot('reverb', (inp, wet) => {
      const conv = ctx.createConvolver();
      conv.buffer = this.reverbBuffer;
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 6500;
      inp.connect(conv);
      conv.connect(damp);
      damp.connect(wet);
      return { conv, damp };
    });

    // 7. Compressor / EQ
    makeDryWetSlot('comp', (inp, wet) => {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 4;
      comp.attack.value = 0.008;
      comp.release.value = 0.16;
      const eq = ctx.createBiquadFilter();
      eq.type = 'highshelf';
      eq.frequency.value = 3200;
      eq.gain.value = 2.0;
      inp.connect(comp);
      comp.connect(eq);
      eq.connect(wet);
      return { comp, eq };
    });
  }

  rebuildFxChain() {
    if (!this.ctx) return;
    try {
      this.fxChainIn.disconnect();
    } catch (_) {}
    for (const node of Object.values(this.fxNodes)) {
      try {
        node.output.disconnect();
      } catch (_) {}
    }

    let current = this.fxChainIn;
    for (const slot of this.patch.fxRack) {
      const mod = this.fxNodes[slot.id];
      if (!mod) continue;
      current.connect(mod.input);
      current = mod.output;
    }
    current.connect(this.fxChainOut);
    this.updateFxParams();
  }

  updateFxParams(extraFxMixOffset = 0) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const slot of this.patch.fxRack) {
      const mod = this.fxNodes[slot.id];
      if (!mod) continue;
      const mix = slot.enabled ? Math.max(0, Math.min(1, slot.mix + extraFxMixOffset)) : 0;
      mod.wet.gain.setTargetAtTime(mix, now, 0.02);
      mod.dry.gain.setTargetAtTime(slot.id === 'comp' && slot.enabled ? 1 - mix : 1 - mix * 0.45, now, 0.02);

      if (slot.id === 'distortion') {
        mod.shaper.curve = this._makeDistortionCurve(slot.param1);
        mod.tone.frequency.setTargetAtTime(1400 + slot.param2 * 10000, now, 0.03);
      } else if (slot.id === 'chorus') {
        mod.lfo.frequency.setTargetAtTime(0.2 + slot.param1 * 3.0, now, 0.03);
        mod.depth.gain.setTargetAtTime(0.001 + slot.param2 * 0.007, now, 0.03);
      } else if (slot.id === 'phaser') {
        mod.lfo.frequency.setTargetAtTime(0.15 + slot.param1 * 3.5, now, 0.03);
        mod.depth.gain.setTargetAtTime(200 + slot.param2 * 1100, now, 0.03);
      } else if (slot.id === 'flanger') {
        mod.lfo.frequency.setTargetAtTime(0.1 + slot.param1 * 2.5, now, 0.03);
        mod.fb.gain.setTargetAtTime(slot.param2 * 0.85, now, 0.03);
      } else if (slot.id === 'delay') {
        mod.delay.delayTime.setTargetAtTime(0.08 + slot.param1 * 0.72, now, 0.04);
        mod.fb.gain.setTargetAtTime(Math.min(0.84, slot.param2), now, 0.03);
      } else if (slot.id === 'reverb') {
        mod.damp.frequency.setTargetAtTime(1500 + slot.param1 * 9000, now, 0.04);
      } else if (slot.id === 'comp') {
        mod.comp.threshold.setTargetAtTime(-32 + (1 - slot.param1) * 26, now, 0.03);
        mod.eq.gain.setTargetAtTime((slot.param2 - 0.5) * 12, now, 0.03);
      }
    }
  }

  updateMixer() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const m = this.patch.mixer;
    this.synBus.gain.setTargetAtTime(m.syn, now, 0.02);
    this.subBus.gain.setTargetAtTime(m.sub, now, 0.02);
    this.bass303Bus.gain.setTargetAtTime(m.bass303, now, 0.02);
    this.drumBus.gain.setTargetAtTime(m.drums, now, 0.02);
    this.masterGain.gain.setTargetAtTime(m.master, now, 0.02);
  }

  updateFilterParams(cutoffOffsetHz = 0, resOffset = 0, keyFreq = 261.63) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const f = this.patch.filter;
    const ktRatio = (f.keytrack / 100) * ((keyFreq - 261.63) * 0.8);
    const cutoff = Math.max(40, Math.min(18000, f.cutoff + cutoffOffsetHz + ktRatio));
    const q = Math.max(0.4, Math.min(22, f.res + resOffset));

    // Drive curve
    this.filterDrive.curve = this._makeDistortionCurve((f.drive || 0) / 100);

    if (f.type === 'MG Ladder') {
      this.filterA.type = 'lowpass';
      this.filterB.type = 'lowpass';
      this.filterA.frequency.setTargetAtTime(cutoff, now, 0.015);
      this.filterB.frequency.setTargetAtTime(cutoff, now, 0.015);
      this.filterA.Q.setTargetAtTime(q * 0.75, now, 0.015);
      this.filterB.Q.setTargetAtTime(q * 0.65, now, 0.015);
      this.combWet.gain.setTargetAtTime(0, now, 0.02);
    } else if (f.type === 'Acid Ladder') {
      this.filterA.type = 'lowpass';
      this.filterB.type = 'peaking';
      this.filterA.frequency.setTargetAtTime(cutoff, now, 0.012);
      this.filterA.Q.setTargetAtTime(Math.min(20, q * 1.45), now, 0.012);
      this.filterB.frequency.setTargetAtTime(Math.min(14000, cutoff * 1.05), now, 0.015);
      this.filterB.gain.setTargetAtTime(Math.min(12, q * 0.8), now, 0.015);
      this.combWet.gain.setTargetAtTime(0, now, 0.02);
    } else if (f.type === 'SVF LP' || f.type === 'SVF BP' || f.type === 'SVF HP') {
      const t = f.type === 'SVF LP' ? 'lowpass' : f.type === 'SVF BP' ? 'bandpass' : 'highpass';
      this.filterA.type = t;
      this.filterB.type = 'allpass';
      this.filterA.frequency.setTargetAtTime(cutoff, now, 0.015);
      this.filterA.Q.setTargetAtTime(q, now, 0.015);
      this.combWet.gain.setTargetAtTime(0, now, 0.02);
    } else if (f.type === 'Comb') {
      this.filterA.type = 'lowpass';
      this.filterB.type = 'allpass';
      this.filterA.frequency.setTargetAtTime(14000, now, 0.02);
      const combDelayTime = Math.max(0.001, Math.min(0.04, 1 / Math.max(45, cutoff * 0.18)));
      this.combDelay.delayTime.setTargetAtTime(combDelayTime, now, 0.015);
      this.combFb.gain.setTargetAtTime(Math.min(0.92, 0.35 + (q / 22) * 0.57), now, 0.015);
      this.combWet.gain.setTargetAtTime(0.85, now, 0.02);
    } else if (f.type === 'Formant') {
      // Vowel formant sweep across A-E-I-O-U controlled by Cutoff
      const norm = Math.max(0, Math.min(1, Math.log2(cutoff / 80) / 7.5));
      const f1 = 280 + norm * 520;
      const f2 = 750 + (1 - Math.abs(norm - 0.5) * 1.4) * 1650;
      this.filterA.type = 'bandpass';
      this.filterB.type = 'peaking';
      this.filterA.frequency.setTargetAtTime(f1, now, 0.02);
      this.filterA.Q.setTargetAtTime(2.5 + q * 0.35, now, 0.02);
      this.filterB.frequency.setTargetAtTime(f2, now, 0.02);
      this.filterB.Q.setTargetAtTime(3.2 + q * 0.3, now, 0.02);
      this.filterB.gain.setTargetAtTime(10, now, 0.02);
      this.combWet.gain.setTargetAtTime(0, now, 0.02);
    }
  }

  /** Trigger BPM-synced PUMP sidechain ducking on quarter/eighth beats */
  triggerPump(when, bpm) {
    if (!this.ctx || !this.patch.pump.enabled) return;
    const depth = Math.max(0, Math.min(0.95, this.patch.pump.depth));
    const beatSec = 60 / Math.max(40, bpm);
    const dur = this.patch.pump.rate === '1/8' ? beatSec * 0.5 : beatSec;
    const g = this.pumpGain.gain;
    g.cancelScheduledValues(when);
    g.setValueAtTime(1.0, when);
    g.linearRampToValueAtTime(1.0 - depth, when + 0.012);
    g.exponentialRampToValueAtTime(1.0, when + Math.max(0.06, dur * (0.45 + this.patch.pump.curve * 0.5)));
  }

  /** Synthesize harmonic PeriodicWave for wavetable name + wtPos (0..100) + warp */
  getPeriodicWave(wavetable, wtPos, warpMode = 'Off', warpAmt = 0) {
    const posBin = Math.round(wtPos / 4) * 4;
    const warpBin = Math.round(warpAmt / 8) * 8;
    const key = `${wavetable}:${posBin}:${warpMode}:${warpBin}`;
    if (this.waveCache.has(key)) return this.waveCache.get(key);

    const harmonics = 32;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);
    const p = posBin / 100;
    const w = warpBin / 100;

    for (let h = 1; h < harmonics; h++) {
      let amp = 0;
      if (wavetable === 'Basic Shapes') {
        // Sine -> Triangle -> Saw -> Square morph
        const sine = h === 1 ? 1 : 0;
        const tri = h % 2 === 1 ? (1 / (h * h)) * (h % 4 === 1 ? 1 : -1) : 0;
        const saw = 1 / h;
        const sq = h % 2 === 1 ? 1 / h : 0;
        if (p < 0.33) amp = sine * (1 - p * 3) + tri * (p * 3);
        else if (p < 0.66) amp = tri * (1 - (p - 0.33) * 3) + saw * ((p - 0.33) * 3);
        else amp = saw * (1 - (p - 0.66) * 3) + sq * ((p - 0.66) * 3);
      } else if (wavetable === 'Analog Saw/Sq') {
        const saw = 1 / h;
        const sq = h % 2 === 1 ? 1.2 / h : 0;
        amp = saw * (1 - p) + sq * p;
      } else if (wavetable === 'Digital Spectral') {
        amp = Math.sin(h * (0.4 + p * 2.4)) / Math.pow(h, 0.72);
      } else if (wavetable === 'FM Metallic') {
        amp = (Math.cos(h * (1.1 + p * 4.2)) * 0.8 + (h === 1 ? 0.6 : 0)) / Math.pow(h, 0.6);
      } else if (wavetable === 'Acid Pulse') {
        const pw = 0.1 + p * 0.4;
        amp = Math.sin(h * Math.PI * pw) / h;
      } else if (wavetable === 'Formant Choir') {
        const peak1 = 2 + p * 5;
        const peak2 = 8 + (1 - p) * 10;
        amp = (Math.exp(-Math.pow((h - peak1) / 2.2, 2)) + 0.7 * Math.exp(-Math.pow((h - peak2) / 3.0, 2))) / Math.sqrt(h);
      } else if (wavetable === 'Reese Growl') {
        amp = (1 / Math.pow(h, 0.85)) * (0.6 + 0.4 * Math.cos(h * p * 3.14));
      } else {
        // Glass Bells
        amp = ((h === 1 || h === 2 || h === 5 || h === 9 || h === 13) ? 1 : 0.12 * p) / Math.pow(h, 0.65);
      }

      // Classic harmonic warps
      if (warpMode === 'PWM') {
        amp *= Math.sin(h * Math.PI * (0.5 - w * 0.42));
      } else if (warpMode === 'Sync') {
        amp *= 0.6 + 0.9 * Math.abs(Math.sin(h * (0.5 + w * 2.8)));
      } else if (warpMode === 'Bend+') {
        amp *= Math.pow(h, w * 0.35);
      } else if (warpMode === 'Bend-') {
        amp *= Math.pow(h, -w * 0.45);
      }

      imag[h] = amp;
    }

    const wave = this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    if (this.waveCache.size > 400) this.waveCache.clear();
    this.waveCache.set(key, wave);
    return wave;
  }

  /** Quantize raw MIDI note through SEL Scale Lock and expand One-Finger Chords */
  mapPerformanceNotes(rawNote) {
    const perf = this.patch.performance;
    let baseNote = rawNote;
    const scaleIntervals = SCALES[perf.scale] || SCALES.Chromatic;

    if (perf.scale !== 'Chromatic') {
      const rel = ((rawNote - perf.root) % 12 + 12) % 12;
      let nearest = scaleIntervals[0];
      let bestDist = 99;
      for (const deg of scaleIntervals) {
        const dist = Math.abs(deg - rel);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = deg;
        }
      }
      baseNote = rawNote + (nearest - rel);
    }

    const chordIntervals = CHORD_MODES[perf.chordMode] || [0];
    return chordIntervals.map((iv) => Math.max(24, Math.min(108, baseNote + iv)));
  }

  getActiveVoiceCount() {
    let total = 0;
    for (const v of this.activeVoices.values()) {
      total += v.oscCount || 1;
    }
    return total;
  }

  _notifyVoices() {
    if (this.onVoiceCountChange) {
      this.onVoiceCountChange(this.getActiveVoiceCount(), this.patch.performance.draftMode);
    }
  }

  /** Trigger a synth note (handles Poly, Mono, Legato, Glide, Unison, DRAFT 16-voice cap, Warp, Sub, Noise) */
  noteOn(rawNote, velocity = 0.85, { bypassPerformance = false } = {}) {
    const ctx = this.ensureContext();
    const notes = bypassPerformance ? [rawNote] : this.mapPerformanceNotes(rawNote);
    const ids = [];

    for (const note of notes) {
      ids.push(this._startSingleVoice(note, velocity, rawNote));
    }
    return ids;
  }

  _startSingleVoice(note, velocity, triggerKey) {
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const p = this.patch;
    const perf = p.performance;
    const targetFreq = midiToFreq(note);

    // Mono / Legato handling
    if ((perf.voicingMode === 'Mono' || perf.voicingMode === 'Legato') && this.activeVoices.size > 0) {
      if (perf.voicingMode === 'Legato') {
        const first = this.activeVoices.values().next().value;
        if (first) {
          const glide = Math.max(0.005, perf.glide);
          for (const o of first.oscillators) {
            o.osc.frequency.cancelScheduledValues(now);
            o.osc.frequency.setTargetAtTime(targetFreq * o.mult, now, glide * 0.4);
          }
          first.note = note;
          first.triggerKey = triggerKey;
          this.lastFreq = targetFreq;
          this.updateFilterParams(0, 0, targetFreq);
          return first.id;
        }
      } else {
        for (const id of Array.from(this.activeVoices.keys())) {
          this._stopVoiceById(id, true);
        }
      }
    }

    // Voice limit (16 total oscillators in standard mode; DRAFT caps unison to 2 for full 16-note chords!)
    const maxTotalOscs = 16;
    const effectiveUnisonA = perf.draftMode ? Math.min(2, p.oscA.unison) : p.oscA.unison;
    const effectiveUnisonB = perf.draftMode ? Math.min(2, p.oscB.unison) : p.oscB.unison;
    const needed = (p.oscA.enabled ? effectiveUnisonA : 0) + (p.oscB.enabled ? effectiveUnisonB : 0);

    while (this.getActiveVoiceCount() + needed > maxTotalOscs && this.activeVoices.size > 0) {
      const oldestId = this.activeVoices.keys().next().value;
      this._stopVoiceById(oldestId, true);
    }

    const id = ++this.voiceCounter;
    const voiceGain = ctx.createGain();
    const ampEnv = p.envelopes[0];
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(Math.max(0.05, velocity) * 0.32, now + Math.max(0.004, ampEnv.attack));
    voiceGain.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, velocity * 0.32 * Math.max(0.02, ampEnv.sustain)),
      now + Math.max(0.004, ampEnv.attack) + Math.max(0.01, ampEnv.decay)
    );

    // Optional REMAP waveshaper per voice
    let voiceDest = this.filterInput;
    let warpShaper = null;
    const remapIdxA = REMAP_WARP_MODES.indexOf(p.oscA.warpMode);
    if (remapIdxA >= 0 && p.oscA.warpAmt > 0) {
      warpShaper = ctx.createWaveShaper();
      warpShaper.curve = makeRemapCurve(remapIdxA, p.oscA.warpAmt);
      warpShaper.oversample = '2x';
      voiceGain.connect(warpShaper);
      warpShaper.connect(this.filterInput);
      voiceDest = warpShaper;
    } else {
      voiceGain.connect(this.filterInput);
    }

    const oscillators = [];
    const nodesToStop = [];

    // Build OSC B first so FM/AM/RM from B can modulate OSC A!
    let oscBModSource = null;
    const buildOscBank = (oscCfg, unisonCount, isB) => {
      if (!oscCfg.enabled) return;
      const mult = Math.pow(2, oscCfg.octave || 0);
      const wave = this.getPeriodicWave(oscCfg.wavetable, oscCfg.wtPos + this.motionOffsets.wtPos, oscCfg.warpMode, oscCfg.warpAmt + this.motionOffsets.warp);
      const bankGain = ctx.createGain();
      bankGain.gain.value = oscCfg.level / Math.sqrt(Math.max(1, unisonCount));
      bankGain.connect(voiceGain);

      for (let u = 0; u < unisonCount; u++) {
        const osc = ctx.createOscillator();
        osc.setPeriodicWave(wave);
        const normPos = unisonCount === 1 ? 0 : (u / (unisonCount - 1)) * 2 - 1;
        const detuneCents = normPos * (oscCfg.detune || 0) * 0.7;
        const startFreq = perf.glide > 0.005 ? this.lastFreq * mult : targetFreq * mult;
        osc.frequency.setValueAtTime(startFreq, now);
        if (perf.glide > 0.005) {
          osc.frequency.setTargetAtTime(targetFreq * mult, now, perf.glide * 0.35);
        }
        osc.detune.setValueAtTime(detuneCents, now);

        const panner = ctx.createStereoPanner();
        panner.pan.value = normPos * 0.65;
        osc.connect(panner);
        panner.connect(bankGain);
        osc.start(now);

        oscillators.push({ osc, mult, baseDetune: detuneCents, isB });
        nodesToStop.push(osc);
        if (isB && u === 0) oscBModSource = osc;
      }
    };

    buildOscBank(p.oscB, effectiveUnisonB, true);
    buildOscBank(p.oscA, effectiveUnisonA, false);

    // Wire FM / AM / RM from OSC B into OSC A
    if (oscBModSource && p.oscA.warpAmt > 0) {
      if (p.oscA.warpMode === 'FM (from B)') {
        const fmGain = ctx.createGain();
        fmGain.gain.value = targetFreq * (p.oscA.warpAmt / 100) * 3.5;
        oscBModSource.connect(fmGain);
        for (const item of oscillators) {
          if (!item.isB) fmGain.connect(item.osc.frequency);
        }
      } else if (p.oscA.warpMode === 'AM (from B)' || p.oscA.warpMode === 'RM (from B)') {
        const amGain = ctx.createGain();
        amGain.gain.value = (p.oscA.warpAmt / 100) * 0.6;
        oscBModSource.connect(amGain);
        amGain.connect(voiceGain.gain);
      }
    }

    // Sub Oscillator (dedicated bus)
    let subGain = null;
    if (p.sub.enabled && p.sub.level > 0.01) {
      const subOsc = ctx.createOscillator();
      subOsc.type = p.sub.shape || 'sine';
      const subMult = Math.pow(2, p.sub.octave || -1);
      subOsc.frequency.setValueAtTime(targetFreq * subMult, now);
      subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.0001, now);
      subGain.gain.linearRampToValueAtTime(p.sub.level * velocity * 0.35, now + Math.max(0.005, ampEnv.attack));
      subGain.gain.exponentialRampToValueAtTime(
        Math.max(0.0005, p.sub.level * velocity * 0.35 * Math.max(0.02, ampEnv.sustain)),
        now + Math.max(0.005, ampEnv.attack) + Math.max(0.01, ampEnv.decay)
      );
      subOsc.connect(subGain);
      subGain.connect(this.subBus);
      subOsc.start(now);
      oscillators.push({ osc: subOsc, mult: subMult, baseDetune: 0, isSub: true });
      nodesToStop.push(subOsc);
    }

    // Noise Generator (6 colors including RADIO)
    let noiseGain = null;
    if (p.noise.enabled && p.noise.level > 0.01) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffers[p.noise.color] || this.noiseBuffers.White;
      src.loop = true;
      const nFilter = ctx.createBiquadFilter();
      nFilter.type = p.noise.color === 'RADIO' ? 'bandpass' : 'lowpass';
      nFilter.frequency.value = 400 + (p.noise.tone / 100) * 9000;
      nFilter.Q.value = p.noise.color === 'RADIO' ? 4.5 : 0.8;
      noiseGain = ctx.createGain();
      noiseGain.gain.value = p.noise.level * 0.45;
      src.connect(nFilter);
      nFilter.connect(noiseGain);
      noiseGain.connect(voiceGain);
      src.start(now);
      nodesToStop.push(src);
    }

    // Trigger ENV 2 on Shared Filter Cutoff
    const env2 = p.envelopes[1];
    const envCutoffBoost = (p.filter.envAmt || 0) * velocity;
    if (Math.abs(envCutoffBoost) > 20) {
      const baseCut = Math.max(50, p.filter.cutoff);
      const peakCut = Math.max(50, Math.min(18000, baseCut + envCutoffBoost));
      const susCut = Math.max(50, Math.min(18000, baseCut + envCutoffBoost * env2.sustain));
      for (const flt of [this.filterA, this.filterB]) {
        if (flt.type === 'lowpass' || flt.type === 'bandpass' || flt.type === 'highpass') {
          flt.frequency.cancelScheduledValues(now);
          flt.frequency.setValueAtTime(baseCut, now);
          flt.frequency.linearRampToValueAtTime(peakCut, now + Math.max(0.004, env2.attack));
          flt.frequency.exponentialRampToValueAtTime(susCut, now + Math.max(0.004, env2.attack) + Math.max(0.02, env2.decay));
        }
      }
    }

    this.lastFreq = targetFreq;
    this.activeVoices.set(id, {
      id,
      note,
      triggerKey,
      velocity,
      startTime: now,
      voiceGain,
      subGain,
      noiseGain,
      warpShaper,
      oscillators,
      nodesToStop,
      oscCount: Math.max(1, needed),
    });

    this._notifyVoices();
    return id;
  }

  noteOff(rawNote) {
    for (const [id, v] of Array.from(this.activeVoices.entries())) {
      if (v.triggerKey === rawNote || v.note === rawNote) {
        this._stopVoiceById(id, false);
      }
    }
  }

  allNotesOff() {
    for (const id of Array.from(this.activeVoices.keys())) {
      this._stopVoiceById(id, true);
    }
  }

  _stopVoiceById(id, fast = false) {
    const v = this.activeVoices.get(id);
    if (!v || !this.ctx) return;
    this.activeVoices.delete(id);
    const now = this.ctx.currentTime;
    const rel = fast ? 0.025 : Math.max(0.015, this.patch.envelopes[0].release);

    try {
      v.voiceGain.gain.cancelScheduledValues(now);
      v.voiceGain.gain.setValueAtTime(Math.max(0.0001, v.voiceGain.gain.value), now);
      v.voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + rel);
      if (v.subGain) {
        v.subGain.gain.cancelScheduledValues(now);
        v.subGain.gain.setValueAtTime(Math.max(0.0001, v.subGain.gain.value), now);
        v.subGain.gain.exponentialRampToValueAtTime(0.0001, now + rel);
      }
      for (const node of v.nodesToStop) {
        try {
          node.stop(now + rel + 0.03);
        } catch (_) {}
      }
    } catch (_) {}

    this._notifyVoices();
  }

  /** Dedicated Monophonic 303 Acid Bassline Synth (SHRUB Sub-Oscillator 303 Engine) */
  trigger303(note, { accent = false, slide = false, duration = 0.18, when = null } = {}) {
    const ctx = this.ensureContext();
    const t = when ?? ctx.currentTime;
    const c = this.patch.acid303;
    if (!c.enabled) return;

    const osc = ctx.createOscillator();
    osc.type = c.wave || 'sawtooth';
    const targetFreq = midiToFreq(note);
    const startFreq = slide && this.last303Note !== null ? midiToFreq(this.last303Note) : targetFreq;
    osc.frequency.setValueAtTime(startFreq, t);
    if (slide && this.last303Note !== null) {
      osc.frequency.exponentialRampToValueAtTime(targetFreq, t + Math.max(0.02, c.slideTime));
    }
    this.last303Note = note;

    // 303 Acid resonant ladder filter
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    const accentBoost = accent ? 1 + c.accent * 1.15 : 1.0;
    const baseCut = Math.max(70, Math.min(8000, c.cutoff));
    const peakCut = Math.min(14000, baseCut + (c.envMod / 100) * 5200 * accentBoost);
    flt.Q.setValueAtTime(Math.min(22, c.res * (accent ? 1.25 : 1.0)), t);
    flt.frequency.setValueAtTime(peakCut, t);
    flt.frequency.exponentialRampToValueAtTime(baseCut, t + Math.max(0.04, c.decay * (accent ? 0.72 : 1.0)));

    const shaper = ctx.createWaveShaper();
    shaper.curve = this._makeDistortionCurve(accent ? 0.45 : 0.22);

    const amp = ctx.createGain();
    const peakGain = c.level * (accent ? 0.52 : 0.34);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(peakGain, t + 0.004);
    amp.gain.exponentialRampToValueAtTime(0.0005, t + Math.max(0.06, duration * (slide ? 1.35 : 0.95)));

    osc.connect(flt);
    flt.connect(shaper);
    shaper.connect(amp);
    amp.connect(this.bass303Bus);

    osc.start(t);
    osc.stop(t + Math.max(0.08, duration * 1.45) + 0.02);
  }

  /** Control-rate Modulation Loop (LFO 1-4, Chaos 1-2, 16-Slot Mod Matrix) */
  _startModLoop() {
    if (this.modTimer) clearInterval(this.modTimer);
    let lastTs = performance.now();

    this.modTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const nowMs = performance.now();
      const dt = Math.min(0.1, (nowMs - lastTs) / 1000);
      lastTs = nowMs;

      // Advance LFO 1-4
      const lfoVals = [0, 0, 0, 0];
      for (let i = 0; i < 4; i++) {
        const lfo = this.patch.lfos[i];
        const prevPhase = this.lfoPhase[i];
        this.lfoPhase[i] = (this.lfoPhase[i] + dt * Math.max(0.02, lfo.rate)) % 1;
        const ph = this.lfoPhase[i];
        let val = 0;
        if (lfo.shape === 'sine') val = Math.sin(ph * Math.PI * 2);
        else if (lfo.shape === 'triangle') val = 1 - 4 * Math.abs(Math.round(ph - 0.25) - (ph - 0.25));
        else if (lfo.shape === 'saw') val = 1 - 2 * ph;
        else if (lfo.shape === 'square') val = ph < 0.5 ? 1 : -1;
        else if (lfo.shape === 's&h') {
          if (ph < prevPhase) this.shValues[i] = Math.random() * 2 - 1;
          val = this.shValues[i];
        } else if (lfo.shape === 'custom' && Array.isArray(lfo.custom) && lfo.custom.length) {
          const idx = Math.floor(ph * lfo.custom.length) % lfo.custom.length;
          val = lfo.custom[idx];
        }
        lfoVals[i] = val * (lfo.depth ?? 1);
      }

      // Advance Chaos 1 & 2 (Lorenz-like smooth attractor)
      const chaosVals = [0, 0];
      for (let c = 0; c < 2; c++) {
        const cfg = this.patch.chaos[c];
        const st = this.chaosState[c];
        const step = dt * Math.max(0.05, cfg.rate) * 3.2;
        const dx = 10 * (st.y - st.x) * step * 0.15;
        const dy = (st.x * (28 - st.z) - st.y) * step * 0.15;
        const dz = (st.x * st.y - (8 / 3) * st.z) * step * 0.15;
        st.x = Math.max(-25, Math.min(25, st.x + dx));
        st.y = Math.max(-25, Math.min(25, st.y + dy));
        st.z = Math.max(0.1, Math.min(48, st.z + dz));
        const raw = Math.tanh(st.x / 12);
        const sm = cfg.smooth ?? 0.85;
        st.out = st.out * sm + raw * (1 - sm);
        cfg.value = st.out;
        chaosVals[c] = st.out;
      }

      const sourceValues = {
        'ENV 1': this.activeVoices.size > 0 ? this.patch.envelopes[0].sustain : 0,
        'ENV 2': this.activeVoices.size > 0 ? this.patch.envelopes[1].sustain : 0,
        'ENV 3': this.activeVoices.size > 0 ? this.patch.envelopes[2].sustain : 0,
        'LFO 1': lfoVals[0],
        'LFO 2': lfoVals[1],
        'LFO 3': lfoVals[2],
        'LFO 4': lfoVals[3],
        'CHAOS 1': chaosVals[0],
        'CHAOS 2': chaosVals[1],
        Velocity: this.activeVoices.size > 0 ? 0.85 : 0,
        ModWheel: this.modWheel,
      };

      let cutMod = this.motionOffsets.cutoff * 3500;
      let resMod = 0;
      let pitchCents = this.motionOffsets.pitch * 1200;
      let fxMixMod = this.motionOffsets.fxMix * 0.5;
      let wtModA = this.motionOffsets.wtPos * 40;
      let warpModA = this.motionOffsets.warp * 40;

      for (const row of this.patch.modMatrix) {
        if (!row.source || row.source === 'Off' || !row.dest || row.dest === 'Off' || row.amount === 0) continue;
        const src = sourceValues[row.source] ?? 0;
        const amt = (row.amount / 100) * (row.bipolar ? src : (src + 1) * 0.5);
        if (row.dest === 'Filter Cutoff') cutMod += amt * 4500;
        else if (row.dest === 'Filter Res') resMod += amt * 8;
        else if (row.dest === 'Master Pitch') pitchCents += amt * 120;
        else if (row.dest === 'FX Mix') fxMixMod += amt * 0.45;
        else if (row.dest === 'OSC A WT Pos') wtModA += amt * 45;
        else if (row.dest === 'OSC A Warp') warpModA += amt * 45;
      }

      // Apply modulation to filter, pitch, and FX
      if (Math.abs(cutMod) > 1 || Math.abs(resMod) > 0.05) {
        this.updateFilterParams(cutMod, resMod, this.lastFreq);
      }
      if (Math.abs(fxMixMod) > 0.01) {
        this.updateFxParams(fxMixMod);
      }
      if (this.activeVoices.size > 0) {
        const now = this.ctx.currentTime;
        const modulatedWave = (Math.abs(wtModA) > 2 || Math.abs(warpModA) > 2)
          ? this.getPeriodicWave(
              this.patch.oscA.wavetable,
              Math.max(0, Math.min(100, this.patch.oscA.wtPos + wtModA)),
              this.patch.oscA.warpMode,
              Math.max(0, Math.min(100, this.patch.oscA.warpAmt + warpModA))
            )
          : null;

        for (const v of this.activeVoices.values()) {
          for (const item of v.oscillators) {
            if (Math.abs(pitchCents) > 0.5) {
              item.osc.detune.setTargetAtTime(item.baseDetune + pitchCents, now, 0.02);
            }
            if (modulatedWave && !item.isB && !item.isSub) {
              item.osc.setPeriodicWave(modulatedWave);
            }
          }
        }
      }
    }, 25);
  }
}
