/**
 * M-VAVE FM-1 Hardware Faceplate + Multi-Touch 27-Key Visual Keyboard
 * Supports iPad Mini multi-touch (Pointer Events), computer keyboard, and Web MIDI highlighting.
 */

import { CHORD_MODES, SCALES, midiToName } from './audio-engine.js';

const IS_BLACK = [false, true, false, true, false, false, true, false, true, false, true, false];

// Computer keyboard mapping onto the 27-key layout (offsets 0..26)
const COMPUTER_KEY_TO_OFFSET = {
  z: 0, s: 1, x: 2, d: 3, c: 4, v: 5, g: 6, b: 7, h: 8, n: 9, j: 10, m: 11,
  q: 12, '2': 13, w: 14, '3': 15, e: 16, r: 17, '5': 18, t: 19, '6': 20, y: 21, '7': 22, u: 23,
  i: 24, '9': 25, o: 26,
};

export const FM1_PAGE_KNOBS = {
  HOME: [
    { label: 'WT POS', key: 'wtPos', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'CUTOFF', key: 'cutoff', min: 60, max: 14000, fmt: (v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}` },
    { label: 'RES', key: 'res', min: 0.5, max: 18, fmt: (v) => `${v.toFixed(1)}` },
    { label: 'FX MIX', key: 'fxMix', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
  ],
  EDIT: [
    { label: 'WT POS', key: 'wtPos', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'WARP', key: 'warpAmt', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'DETUNE', key: 'detune', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'SUB LVL', key: 'subLevel', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
  ],
  ENV: [
    { label: 'ATK', key: 'envAtk', min: 0.005, max: 2.0, fmt: (v) => `${Math.round(v * 1000)}ms` },
    { label: 'DEC', key: 'envDec', min: 0.02, max: 2.5, fmt: (v) => `${Math.round(v * 1000)}ms` },
    { label: 'SUS', key: 'envSus', min: 0, max: 1, fmt: (v) => `${Math.round(v * 100)}%` },
    { label: 'REL', key: 'envRel', min: 0.02, max: 4.0, fmt: (v) => `${v.toFixed(2)}s` },
  ],
  LFO: [
    { label: 'LFO1 RT', key: 'lfo1Rate', min: 0.05, max: 12, fmt: (v) => `${v.toFixed(1)}Hz` },
    { label: 'LFO1 DP', key: 'lfo1Depth', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'CHAOS1', key: 'chaos1Rate', min: 0.05, max: 5, fmt: (v) => `${v.toFixed(1)}Hz` },
    { label: 'MOD 1', key: 'mod1Amt', min: -100, max: 100, fmt: (v) => `${Math.round(v)}%` },
  ],
  SEL: [
    { label: 'GLIDE', key: 'glide', min: 0, max: 0.5, fmt: (v) => `${Math.round(v * 1000)}ms` },
    { label: 'UNISON', key: 'unison', min: 1, max: 8, fmt: (v) => `${Math.round(v)}v` },
    { label: 'CUTOFF', key: 'cutoff', min: 60, max: 14000, fmt: (v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}` },
    { label: 'KEYTRK', key: 'keytrack', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
  ],
  SEQ: [
    { label: 'BPM', key: 'bpm', min: 40, max: 220, fmt: (v) => `${Math.round(v)}` },
    { label: '303 CUT', key: 'acidCut', min: 80, max: 5000, fmt: (v) => `${Math.round(v)}` },
    { label: '303 RES', key: 'acidRes', min: 1, max: 20, fmt: (v) => `${v.toFixed(1)}` },
    { label: 'PUMP', key: 'pumpDepth', min: 0, max: 95, fmt: (v) => `${Math.round(v)}%` },
  ],
  FX: [
    { label: 'DRIVE', key: 'filterDrive', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'CHORUS', key: 'chorusMix', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'DELAY', key: 'delayMix', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'REVERB', key: 'reverbMix', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
  ],
  GLOBAL: [
    { label: 'SYN', key: 'mixSyn', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'SUB', key: 'mixSub', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'BASS303', key: 'mix303', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: 'DRUMS', key: 'mixDrums', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
  ],
  'SEQ+HOME': [
    { label: 'BD PITCH', key: 'drumPitch', min: 0, max: 100, fmt: (v) => `${Math.round(v)}` },
    { label: 'BD DECAY', key: 'drumDecay', min: 0, max: 100, fmt: (v) => `${Math.round(v)}` },
    { label: 'BD TONE', key: 'drumTone', min: 0, max: 100, fmt: (v) => `${Math.round(v)}` },
    { label: 'DRUMS', key: 'mixDrums', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
  ],
  'SEQ+GLO': [
    { label: '303 CUT', key: 'acidCut', min: 80, max: 5000, fmt: (v) => `${Math.round(v)}` },
    { label: '303 RES', key: 'acidRes', min: 1, max: 20, fmt: (v) => `${v.toFixed(1)}` },
    { label: 'ENV MOD', key: 'acidEnv', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
    { label: '303 LVL', key: 'mix303', min: 0, max: 100, fmt: (v) => `${Math.round(v)}%` },
  ],
};

const PAGE_HINTS = {
  HOME: 'Page: HOME • Turn SELECT for presets 1–128, press HOME to reset active warp.',
  EDIT: 'Page: EDIT • K1=WT Pos, K2=Warp, K3=Detune, K4=Sub. Black keys switch OSC A/B/Sub/Noise/Filter.',
  ENV: 'Page: ENV • K1–K4 shape ADSR for ENV 1 (Amp), ENV 2 (Filter), ENV 3 (Mod).',
  LFO: 'Page: LFO • Configure LFO 1–4 (incl. DRAW sub-page), Chaos 1–2, and 16-slot Mod Matrix.',
  SEL: 'Page: SEL • Lock 27 keys to a Scale, enable One-Finger Chords, or configure the Arpeggiator.',
  SEQ: 'Page: SEQ • 8-Lane Motion Sequencer. Combos: SEQ+FX Mute, SEQ+ENV Mono/Poly, SEQ+OCT+ Clear.',
  FX: 'Page: FX • 7-Slot FX Rack + PUMP sidechain. Hold SEL + encoder to reorder FX slots.',
  GLOBAL: 'Page: GLOBAL • Tap GLO 1x for Mixer (K1–K4: SYN/SUB/303/DRUMS), tap GLO 3x for BPM.',
  'SEQ+HOME': 'Combo: SEQ + HOME (Drum Mode) • White keys = 16 step triggers, Black keys = 12 drum voices.',
  'SEQ+GLO': 'Combo: SEQ + GLO (303 Lane) • Program monophonic 303 Acid notes, Slides, and Accents.',
};

export class HardwareUI {
  constructor(app) {
    this.app = app;
    this.baseOctave = 3; // C3 (MIDI 48) -> D5 (MIDI 74) = exact 27-key FM-1 span
    this.currentPage = 'HOME';
    this.activeKeyEls = new Map(); // midiNote -> element
    this.pointerNotes = new Map(); // pointerId -> midiNote
    this.computerHeld = new Map(); // keyChar -> midiNote
    this.highlightedButtons = new Set();
    this.highlightedKnobs = new Set();

    this.keyboardEl = document.getElementById('keyboard-27');
    this.knobsEl = document.getElementById('fm1-knobs');
    this.octReadoutEl = document.getElementById('oct-readout');
    this.oledPageEl = document.getElementById('oled-page-name');
    this.oledBpmModeEl = document.getElementById('oled-bpm-mode');
    this.oledMainEl = document.getElementById('oled-main-text');
    this.shortcutHintEl = document.getElementById('hw-shortcut-hint');

    this._bindButtons();
    this._bindComputerKeyboard();
    this.renderKeyboard();
    this.renderKnobs();
    this.updateOled();
  }

  _bindButtons() {
    document.querySelectorAll('#hw-page-buttons .hw-btn, .hw-combo[data-hw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hw = btn.dataset.hw;
        if (hw === 'OCT-') {
          this.shiftOctave(-1);
          return;
        }
        if (hw === 'OCT+') {
          this.shiftOctave(1);
          return;
        }
        this.setPage(hw, true);
      });
    });

    const toggleDock = document.getElementById('btn-toggle-dock');
    const dock = document.getElementById('hardware-dock');
    if (toggleDock && dock) {
      toggleDock.addEventListener('click', () => {
        const collapsed = dock.classList.toggle('collapsed');
        toggleDock.textContent = collapsed ? '▴ Expand Hardware' : '▾ Collapse Hardware';
      });
    }
  }

  _bindComputerKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const key = e.key.toLowerCase();
      if (key === '[') { this.shiftOctave(-1); return; }
      if (key === ']') { this.shiftOctave(1); return; }
      if (key in COMPUTER_KEY_TO_OFFSET) {
        const midi = this.baseOctave * 12 + 12 + COMPUTER_KEY_TO_OFFSET[key];
        this.computerHeld.set(key, midi);
        this.app.handleNoteOn(midi, 0.85, 'keyboard');
      }
    });

    window.addEventListener('keyup', (e) => {
      const key = e.key.toLowerCase();
      if (this.computerHeld.has(key)) {
        const midi = this.computerHeld.get(key);
        this.computerHeld.delete(key);
        this.app.handleNoteOff(midi, 'keyboard');
      }
    });
  }

  shiftOctave(delta) {
    this.baseOctave = Math.max(1, Math.min(5, this.baseOctave + delta));
    this.app.audio.allNotesOff();
    this.renderKeyboard();
  }

  setPage(page, navigateTab = false) {
    this.currentPage = FM1_PAGE_KNOBS[page] ? page : 'HOME';
    document.querySelectorAll('.hw-btn[data-hw]').forEach((b) => {
      b.classList.toggle('active', b.dataset.hw === this.currentPage);
    });
    if (this.shortcutHintEl) {
      this.shortcutHintEl.textContent = PAGE_HINTS[this.currentPage] || PAGE_HINTS.HOME;
    }
    if (navigateTab) {
      if (this.currentPage === 'SEQ+HOME' || this.currentPage === 'SEQ') {
        this.app.switchTab('groovebox');
      } else if (['EDIT', 'ENV', 'LFO', 'FX', 'SEL', 'SEQ+GLO'].includes(this.currentPage)) {
        this.app.switchTab('synth');
      }
    }
    this.renderKnobs();
    this.updateOled();
  }

  highlightHardware(buttons = [], knobs = []) {
    this.highlightedButtons = new Set(buttons);
    this.highlightedKnobs = new Set(knobs);
    document.querySelectorAll('.hw-btn[data-hw]').forEach((b) => {
      b.classList.toggle('highlight', this.highlightedButtons.has(b.dataset.hw));
    });
    if (buttons.length && FM1_PAGE_KNOBS[buttons[0]]) {
      this.setPage(buttons[0], false);
    } else {
      this.renderKnobs();
    }
  }

  getKnobValue(key) {
    const p = this.app.audio.patch;
    switch (key) {
      case 'wtPos': return p.oscA.wtPos;
      case 'warpAmt': return p.oscA.warpAmt;
      case 'detune': return p.oscA.detune;
      case 'unison': return p.oscA.unison;
      case 'subLevel': return p.sub.level * 100;
      case 'cutoff': return p.filter.cutoff;
      case 'res': return p.filter.res;
      case 'keytrack': return p.filter.keytrack;
      case 'filterDrive': return p.filter.drive;
      case 'fxMix': return (p.fxRack.find((f) => f.id === 'reverb')?.mix || 0) * 100;
      case 'chorusMix': return (p.fxRack.find((f) => f.id === 'chorus')?.mix || 0) * 100;
      case 'delayMix': return (p.fxRack.find((f) => f.id === 'delay')?.mix || 0) * 100;
      case 'reverbMix': return (p.fxRack.find((f) => f.id === 'reverb')?.mix || 0) * 100;
      case 'envAtk': return p.envelopes[0].attack;
      case 'envDec': return p.envelopes[0].decay;
      case 'envSus': return p.envelopes[0].sustain;
      case 'envRel': return p.envelopes[0].release;
      case 'lfo1Rate': return p.lfos[0].rate;
      case 'lfo1Depth': return p.lfos[0].depth * 100;
      case 'chaos1Rate': return p.chaos[0].rate;
      case 'mod1Amt': return p.modMatrix[0].amount;
      case 'glide': return p.performance.glide;
      case 'bpm': return this.app.drums.bpm;
      case 'acidCut': return p.acid303.cutoff;
      case 'acidRes': return p.acid303.res;
      case 'acidEnv': return p.acid303.envMod;
      case 'pumpDepth': return p.pump.depth * 100;
      case 'mixSyn': return p.mixer.syn * 100;
      case 'mixSub': return p.mixer.sub * 100;
      case 'mix303': return p.mixer.bass303 * 100;
      case 'mixDrums': return p.mixer.drums * 100;
      case 'drumPitch': return this.app.drums.voices[0].pitch;
      case 'drumDecay': return this.app.drums.voices[0].decay;
      case 'drumTone': return this.app.drums.voices[0].tone;
      default: return 0;
    }
  }

  setKnobValue(key, val) {
    const p = this.app.audio.patch;
    switch (key) {
      case 'wtPos': p.oscA.wtPos = val; break;
      case 'warpAmt': p.oscA.warpAmt = val; break;
      case 'detune': p.oscA.detune = val; break;
      case 'unison': p.oscA.unison = Math.round(val); break;
      case 'subLevel': p.sub.level = val / 100; break;
      case 'cutoff': p.filter.cutoff = val; this.app.audio.updateFilterParams(); break;
      case 'res': p.filter.res = val; this.app.audio.updateFilterParams(); break;
      case 'keytrack': p.filter.keytrack = val; break;
      case 'filterDrive': p.filter.drive = val; this.app.audio.updateFilterParams(); break;
      case 'fxMix':
      case 'reverbMix': {
        const fx = p.fxRack.find((f) => f.id === 'reverb');
        if (fx) { fx.mix = val / 100; fx.enabled = val > 1; }
        this.app.audio.updateFxParams();
        break;
      }
      case 'chorusMix': {
        const fx = p.fxRack.find((f) => f.id === 'chorus');
        if (fx) { fx.mix = val / 100; fx.enabled = val > 1; }
        this.app.audio.updateFxParams();
        break;
      }
      case 'delayMix': {
        const fx = p.fxRack.find((f) => f.id === 'delay');
        if (fx) { fx.mix = val / 100; fx.enabled = val > 1; }
        this.app.audio.updateFxParams();
        break;
      }
      case 'envAtk': p.envelopes[0].attack = val; break;
      case 'envDec': p.envelopes[0].decay = val; break;
      case 'envSus': p.envelopes[0].sustain = val; break;
      case 'envRel': p.envelopes[0].release = val; break;
      case 'lfo1Rate': p.lfos[0].rate = val; break;
      case 'lfo1Depth': p.lfos[0].depth = val / 100; break;
      case 'chaos1Rate': p.chaos[0].rate = val; break;
      case 'mod1Amt': p.modMatrix[0].amount = val; break;
      case 'glide': p.performance.glide = val; break;
      case 'bpm': this.app.setBpm(Math.round(val)); break;
      case 'acidCut': p.acid303.cutoff = val; break;
      case 'acidRes': p.acid303.res = val; break;
      case 'acidEnv': p.acid303.envMod = val; break;
      case 'pumpDepth': p.pump.depth = val / 100; p.pump.enabled = val > 2; break;
      case 'mixSyn': p.mixer.syn = val / 100; this.app.audio.updateMixer(); break;
      case 'mixSub': p.mixer.sub = val / 100; this.app.audio.updateMixer(); break;
      case 'mix303': p.mixer.bass303 = val / 100; this.app.audio.updateMixer(); break;
      case 'mixDrums': p.mixer.drums = val / 100; this.app.audio.updateMixer(); break;
      case 'drumPitch': this.app.drums.voices[0].pitch = val; break;
      case 'drumDecay': this.app.drums.voices[0].decay = val; break;
      case 'drumTone': this.app.drums.voices[0].tone = val; break;
      default: break;
    }
    this.updateOled();
    this.app.notifyPatchChanged('knob');
  }

  renderKnobs() {
    if (!this.knobsEl) return;
    const defs = FM1_PAGE_KNOBS[this.currentPage] || FM1_PAGE_KNOBS.HOME;
    this.knobsEl.innerHTML = '';

    defs.forEach((def, idx) => {
      const val = this.getKnobValue(def.key);
      const norm = Math.max(0, Math.min(1, (val - def.min) / (def.max - def.min)));
      const deg = -135 + norm * 270;

      const unit = document.createElement('div');
      unit.className = 'knob-unit';

      const dial = document.createElement('div');
      dial.className = `knob-dial${this.highlightedKnobs.has(idx + 1) ? ' highlight' : ''}`;
      dial.title = `K${idx + 1}: ${def.label} (drag vertically)`;

      const pointer = document.createElement('div');
      pointer.className = 'knob-pointer';
      pointer.style.transform = `rotate(${deg}deg)`;
      dial.appendChild(pointer);

      const label = document.createElement('span');
      label.className = 'knob-label';
      label.textContent = `K${idx + 1} ${def.label}`;

      // Pointer drag (mouse + iPad touch)
      let dragging = false;
      let startY = 0;
      let startVal = val;

      dial.addEventListener('pointerdown', (e) => {
        dragging = true;
        startY = e.clientY;
        startVal = this.getKnobValue(def.key);
        dial.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      dial.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const deltaNorm = (startY - e.clientY) / 110;
        const nextVal = Math.max(def.min, Math.min(def.max, startVal + deltaNorm * (def.max - def.min)));
        this.setKnobValue(def.key, nextVal);
        const n2 = (nextVal - def.min) / (def.max - def.min);
        pointer.style.transform = `rotate(${-135 + n2 * 270}deg)`;
      });

      const endDrag = () => { dragging = false; };
      dial.addEventListener('pointerup', endDrag);
      dial.addEventListener('pointercancel', endDrag);

      unit.appendChild(dial);
      unit.appendChild(label);
      this.knobsEl.appendChild(unit);
    });
  }

  updateOled() {
    const p = this.app.audio.patch;
    const defs = FM1_PAGE_KNOBS[this.currentPage] || FM1_PAGE_KNOBS.HOME;
    if (this.oledPageEl) this.oledPageEl.textContent = `${this.currentPage} PAGE`;
    if (this.oledBpmModeEl) {
      const modeTag = p.performance.draftMode ? 'DRAFT' : p.performance.voicingMode.toUpperCase();
      this.oledBpmModeEl.textContent = `${this.app.drums.bpm} BPM • ${modeTag}`;
    }
    if (this.oledMainEl) this.oledMainEl.textContent = p.name;

    defs.forEach((def, idx) => {
      const el = document.getElementById(`oled-k${idx + 1}`);
      if (el) el.textContent = def.fmt(this.getKnobValue(def.key));
    });

    // Update SEL/Arp pills above keyboard
    const scaleBadge = document.getElementById('sel-scale-badge');
    const chordBadge = document.getElementById('sel-chord-badge');
    const arpBadge = document.getElementById('arp-status-badge');
    const rootName = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][p.performance.root || 0];
    if (scaleBadge) scaleBadge.textContent = `SEL: ${p.performance.scale === 'Chromatic' ? 'Chromatic (Free)' : `${rootName} ${p.performance.scale}`}`;
    if (chordBadge) chordBadge.textContent = `Chord: ${p.performance.chordMode}`;
    if (arpBadge) arpBadge.textContent = `Arp: ${p.performance.arpMode}${p.performance.arpMode !== 'Off' ? ` (${p.performance.arpRate})` : ''}`;
  }

  renderKeyboard(highlightChordNotes = []) {
    if (!this.keyboardEl) return;
    this.keyboardEl.innerHTML = '';
    this.activeKeyEls.clear();

    const startMidi = (this.baseOctave + 1) * 12; // C of baseOctave
    const totalKeys = 27; // Exact M-VAVE FM-1 27-key layout (C to D, 2+ octaves)
    const endMidi = startMidi + totalKeys - 1;
    if (this.octReadoutEl) {
      this.octReadoutEl.textContent = `${midiToName(startMidi)}–${midiToName(endMidi)}`;
    }

    const perf = this.app.audio.patch.performance;
    const scaleSet = new Set((SCALES[perf.scale] || SCALES.Chromatic).map((iv) => (iv + (perf.root || 0)) % 12));
    const chordSet = new Set(highlightChordNotes.map((n) => n % 12));

    // Count white keys first to place black keys accurately
    const whiteNotes = [];
    for (let i = 0; i < totalKeys; i++) {
      const midi = startMidi + i;
      if (!IS_BLACK[midi % 12]) whiteNotes.push(midi);
    }
    const whiteCount = whiteNotes.length; // 16 white keys in C..D 27-key layout

    const bindKeyPointer = (el, midi) => {
      // Synchronous iPadOS WebKit audio unlock on touchstart
      el.addEventListener('touchstart', () => {
        this.app.audio.ensureContext();
      }, { passive: true });

      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.app.audio.ensureContext();
        el.setPointerCapture(e.pointerId);
        this.pointerNotes.set(e.pointerId, midi);
        this.app.handleNoteOn(midi, 0.88, 'keyboard');
      });

      const release = (e) => {
        if (this.pointerNotes.has(e.pointerId)) {
          const n = this.pointerNotes.get(e.pointerId);
          this.pointerNotes.delete(e.pointerId);
          this.app.handleNoteOff(n, 'keyboard');
        }
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
    };

    // Render white keys
    whiteNotes.forEach((midi) => {
      const el = document.createElement('div');
      el.className = 'key-white';
      if (perf.scale !== 'Chromatic' && scaleSet.has(midi % 12)) el.classList.add('in-scale');
      if (chordSet.has(midi % 12)) el.classList.add('chord-tone');
      el.dataset.midi = String(midi);
      el.textContent = midiToName(midi);
      bindKeyPointer(el, midi);
      this.keyboardEl.appendChild(el);
      this.activeKeyEls.set(midi, el);
    });

    // Render black keys overlaid at precise percentages
    let whiteIdx = 0;
    for (let i = 0; i < totalKeys; i++) {
      const midi = startMidi + i;
      if (!IS_BLACK[midi % 12]) {
        whiteIdx++;
        continue;
      }
      const el = document.createElement('div');
      el.className = 'key-black';
      if (perf.scale !== 'Chromatic' && scaleSet.has(midi % 12)) el.classList.add('in-scale');
      if (chordSet.has(midi % 12)) el.classList.add('chord-tone');
      const leftPct = (whiteIdx / whiteCount) * 100 - 2.1;
      el.style.left = `${leftPct}%`;
      el.dataset.midi = String(midi);
      el.textContent = midiToName(midi).replace(/\d+/, '');
      bindKeyPointer(el, midi);
      this.keyboardEl.appendChild(el);
      this.activeKeyEls.set(midi, el);
    }
  }

  setKeyVisual(midi, isActive) {
    const el = this.activeKeyEls.get(midi);
    if (el) el.classList.toggle('active', isActive);
  }
}
