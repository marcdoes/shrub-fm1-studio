/**
 * Web MIDI Manager for M-VAVE FM-1 (USB & Bluetooth MIDI, CC Visualization, 24 PPQN Clock Sync)
 * Gracefully degrades on browsers without Web MIDI (e.g., iPadOS Safari).
 */

import { midiToName } from './audio-engine.js';

export class MidiManager {
  constructor() {
    this.access = null;
    this.selectedInput = null;
    this.selectedOutput = null;
    this.clockOutEnabled = false;
    this.clockInEnabled = false;
    this.supported = typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';

    // Incoming clock BPM detection
    this._clockTimestamps = [];

    // Event hooks
    this.onNoteOn = null;
    this.onNoteOff = null;
    this.onCC = null;
    this.onBpmSync = null;
    this.onDevicesChanged = null;
    this.onStatusChange = null;
  }

  async connect() {
    if (!this.supported) {
      this._emitStatus('Web MIDI unavailable (iPad Safari: using Web Audio Sim)', 'warn');
      return false;
    }

    try {
      this.access = await navigator.requestMIDIAccess({ sysex: false });
      this.access.onstatechange = () => this._refreshDevices();
      this._refreshDevices();
      return true;
    } catch (err) {
      this._emitStatus(`MIDI permission denied: ${err.message || err}`, 'warn');
      return false;
    }
  }

  _emitStatus(text, level = 'idle') {
    if (this.onStatusChange) this.onStatusChange(text, level);
  }

  _refreshDevices() {
    if (!this.access) return;
    const inputs = Array.from(this.access.inputs.values());
    const outputs = Array.from(this.access.outputs.values());

    const isFm1 = (name = '') => /m-?vave|fm-?1|shrub|sinco|cuvave/i.test(name);

    // Auto-pick FM-1 if available, otherwise first available port
    if (!this.selectedInput || !inputs.some((i) => i.id === this.selectedInput.id)) {
      const preferred = inputs.find((i) => isFm1(i.name)) || inputs[0] || null;
      this.selectInput(preferred ? preferred.id : '');
    }
    if (!this.selectedOutput || !outputs.some((o) => o.id === this.selectedOutput.id)) {
      const preferred = outputs.find((o) => isFm1(o.name)) || outputs[0] || null;
      this.selectOutput(preferred ? preferred.id : '');
    }

    if (inputs.length || outputs.length) {
      const name = this.selectedInput?.name || this.selectedOutput?.name || 'MIDI Device';
      this._emitStatus(`Connected: ${name}`, 'ok');
    } else {
      this._emitStatus('Web MIDI ready — no USB/BLE devices detected', 'idle');
    }

    if (this.onDevicesChanged) {
      this.onDevicesChanged(inputs, outputs, this.selectedInput?.id || '', this.selectedOutput?.id || '');
    }
  }

  selectInput(id) {
    if (this.selectedInput) {
      this.selectedInput.onmidimessage = null;
    }
    if (!this.access || !id) {
      this.selectedInput = null;
      return;
    }
    const found = this.access.inputs.get(id) || null;
    this.selectedInput = found;
    if (found) {
      found.onmidimessage = (evt) => this._handleMessage(evt);
    }
  }

  selectOutput(id) {
    if (!this.access || !id) {
      this.selectedOutput = null;
      return;
    }
    this.selectedOutput = this.access.outputs.get(id) || null;
  }

  _handleMessage(evt) {
    const data = evt.data;
    if (!data || data.length === 0) return;
    const status = data[0];

    // Real-time MIDI Clock (24 PPQN)
    if (status === 0xf8) {
      if (this.clockInEnabled) {
        const now = performance.now();
        this._clockTimestamps.push(now);
        if (this._clockTimestamps.length > 24) this._clockTimestamps.shift();
        if (this._clockTimestamps.length >= 12) {
          const spanMs = this._clockTimestamps[this._clockTimestamps.length - 1] - this._clockTimestamps[0];
          const pulses = this._clockTimestamps.length - 1;
          const quarterMs = (spanMs / pulses) * 24;
          const bpm = Math.round(60000 / quarterMs);
          if (bpm >= 40 && bpm <= 220 && this.onBpmSync) {
            this.onBpmSync(bpm);
          }
        }
      }
      return;
    }

    const cmd = status & 0xf0;
    const d1 = data[1] ?? 0;
    const d2 = data[2] ?? 0;

    if (cmd === 0x90 && d2 > 0) {
      if (this.onNoteOn) this.onNoteOn(d1, d2 / 127, 'midi');
    } else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) {
      if (this.onNoteOff) this.onNoteOff(d1, 'midi');
    } else if (cmd === 0xb0) {
      if (this.onCC) this.onCC(d1, d2);
    }
  }

  sendNoteOn(note, velocity = 100, channel = 0) {
    if (!this.selectedOutput) return;
    try {
      this.selectedOutput.send([0x90 | (channel & 0x0f), note & 0x7f, Math.max(1, Math.min(127, Math.round(velocity)))]);
    } catch (_) {}
  }

  sendNoteOff(note, channel = 0) {
    if (!this.selectedOutput) return;
    try {
      this.selectedOutput.send([0x80 | (channel & 0x0f), note & 0x7f, 0]);
    } catch (_) {}
  }

  sendCC(cc, value, channel = 0) {
    if (!this.selectedOutput) return;
    try {
      this.selectedOutput.send([0xb0 | (channel & 0x0f), cc & 0x7f, Math.max(0, Math.min(127, Math.round(value)))]);
    } catch (_) {}
  }

  sendClockPulse() {
    if (!this.clockOutEnabled || !this.selectedOutput) return;
    try {
      this.selectedOutput.send([0xf8]);
    } catch (_) {}
  }

  sendClockStart() {
    if (!this.clockOutEnabled || !this.selectedOutput) return;
    try {
      this.selectedOutput.send([0xfa]);
    } catch (_) {}
  }

  sendClockStop() {
    if (!this.clockOutEnabled || !this.selectedOutput) return;
    try {
      this.selectedOutput.send([0xfc]);
    } catch (_) {}
  }

  static formatCCName(cc) {
    const map = {
      1: 'ModWheel',
      7: 'Volume',
      10: 'Pan',
      71: 'Resonance',
      72: 'Release',
      73: 'Attack',
      74: 'Cutoff',
      91: 'Reverb',
      93: 'Chorus',
    };
    return map[cc] ? `CC${cc} (${map[cc]})` : `CC${cc}`;
  }

  static formatNote(note) {
    return `${midiToName(note)} (${note})`;
  }
}
