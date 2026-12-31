/**
 * SHRUB FM-1 Studio — Main Application Controller
 */

import { ShrubAudioEngine, createDefaultPatch } from './audio-engine.js';
import { STUDIO_PRESETS } from './curriculum-data.js';
import { CurriculumAndLabsUI } from './curriculum-ui.js';
import { ShrubDrumAndClockEngine } from './drum-engine.js';
import { HardwareUI } from './hardware-ui.js';
import { MasteryAndDrillsUI, ProgressStore } from './mastery-drills.js';
import { MidiManager } from './midi-manager.js';

function deepMerge(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (Array.isArray(v)) {
      target[k] = v.map((item) => (item && typeof item === 'object' ? { ...item } : item));
    } else if (v && typeof v === 'object' && target[k] && typeof target[k] === 'object') {
      deepMerge(target[k], v);
    } else {
      target[k] = v;
    }
  }
  return target;
}

class ShrubStudioApp {
  constructor() {
    this.audioMode = 'simulator'; // 'simulator' | 'hardware'
    this.progress = new ProgressStore();
    this.audio = new ShrubAudioEngine();
    this.drums = new ShrubDrumAndClockEngine(this.audio);
    this.midi = new MidiManager();
    this.hardware = new HardwareUI(this);
    this.labsUI = new CurriculumAndLabsUI(this);
    this.masteryUI = new MasteryAndDrillsUI(this);

    this._lastCC = '—';
    this._lastNote = '—';

    this._wireAudioAndClock();
    this._wireMidi();
    this._wireTopbar();
    this._populatePresets();
    this._unlockAudioOnFirstGesture();

    // Initial Render
    this.labsUI.renderAll();
    this.masteryUI.renderGenres();
    this.masteryUI.renderDrills();
    this.updateGlobalProgress();
    this._startOscilloscope();
  }

  _unlockAudioOnFirstGesture() {
    const syncAudioBtn = () => {
      const btn = document.getElementById('btn-audio-init');
      if (!btn) return;
      const running = this.audio.ctx && this.audio.ctx.state === 'running';
      btn.classList.toggle('active', Boolean(running));
      btn.textContent = running ? '🔊 Audio ON' : '🔇 Tap for Sound';
    };

    const unlock = () => {
      const ctx = this.audio.ensureContext();
      if (ctx) {
        ctx.onstatechange = syncAudioBtn;
        if (ctx.state === 'suspended') {
          ctx.resume().then(syncAudioBtn).catch(() => {});
        }
      }
      syncAudioBtn();
    };

    // Keep listening across touchstart, touchend, click, pointerdown, and keydown so iPadOS Safari always unlocks
    for (const ev of ['touchstart', 'touchend', 'pointerdown', 'click', 'keydown']) {
      window.addEventListener(ev, unlock, { passive: true });
    }
    syncAudioBtn();
  }

  _wireAudioAndClock() {
    this.audio.onVoiceCountChange = (count, isDraft) => {
      const vc = document.getElementById('voice-count-readout');
      const db = document.getElementById('draft-badge');
      if (vc) vc.textContent = `${count} / 16`;
      if (db) {
        db.textContent = isDraft ? 'DRAFT' : this.audio.patch.performance.voicingMode.toUpperCase();
        db.style.color = isDraft ? 'var(--amber)' : 'var(--cyan)';
      }
    };

    this.drums.onMidiClockPulse = () => this.midi.sendClockPulse();

    this.drums.onDrumTrigger = (voiceId) => {
      const pad = document.querySelector(`[data-drum-pad="${voiceId}"]`);
      if (pad) {
        pad.classList.add('triggered');
        setTimeout(() => pad.classList.remove('triggered'), 90);
      }
    };

    this.drums.onStep = (stepIndex) => {
      document.querySelectorAll('.x0x-step.playhead').forEach((el) => el.classList.remove('playhead'));
      document.querySelectorAll(`.x0x-step[data-x0x-step="${stepIndex}"]`).forEach((el) => el.classList.add('playhead'));

      const step16 = stepIndex % 16;
      document.querySelectorAll('.step-303-cell.playhead').forEach((el) => el.classList.remove('playhead'));
      document.querySelectorAll(`.step-303-cell[data-acid-step="${step16}"]`).forEach((el) => el.classList.add('playhead'));
    };
  }

  _wireMidi() {
    const statusEl = document.getElementById('midi-status');
    const inSel = document.getElementById('midi-input-select');
    const outSel = document.getElementById('midi-output-select');

    this.midi.onStatusChange = (text, level) => {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.className = `status-badge status-${level}`;
    };

    this.midi.onDevicesChanged = (inputs, outputs, selIn, selOut) => {
      if (inSel) {
        inSel.innerHTML = `<option value="">Input: (None)</option>` +
          inputs.map((i) => `<option value="${i.id}" ${i.id === selIn ? 'selected' : ''}>IN: ${i.name}</option>`).join('');
      }
      if (outSel) {
        outSel.innerHTML = `<option value="">Output: (None)</option>` +
          outputs.map((o) => `<option value="${o.id}" ${o.id === selOut ? 'selected' : ''}>OUT: ${o.name}</option>`).join('');
      }
    };

    this.midi.onNoteOn = (note, vel) => this.handleNoteOn(note, vel, 'midi');
    this.midi.onNoteOff = (note) => this.handleNoteOff(note, 'midi');

    this.midi.onCC = (cc, val) => {
      this.updateMidiMonitor(`${MidiManager.formatCCName(cc)}=${val}`, null);
      const norm = val / 127;
      if (cc === 1) this.audio.modWheel = norm;
      else if (cc === 74) {
        this.audio.patch.filter.cutoff = 80 + norm * 12000;
        this.audio.updateFilterParams();
      } else if (cc === 71) {
        this.audio.patch.filter.res = 0.5 + norm * 16;
        this.audio.updateFilterParams();
      } else if (cc === 91) {
        const rev = this.audio.patch.fxRack.find((f) => f.id === 'reverb');
        if (rev) { rev.mix = norm; rev.enabled = norm > 0.02; this.audio.updateFxParams(); }
      }
      this.hardware.updateOled();
    };

    this.midi.onBpmSync = (bpm) => this.setBpm(bpm);

    document.getElementById('btn-midi-connect')?.addEventListener('click', () => this.midi.connect());
    inSel?.addEventListener('change', (e) => this.midi.selectInput(e.target.value));
    outSel?.addEventListener('change', (e) => this.midi.selectOutput(e.target.value));
    document.getElementById('chk-midi-clock-out')?.addEventListener('change', (e) => {
      this.midi.clockOutEnabled = e.target.checked;
    });
    document.getElementById('chk-midi-clock-in')?.addEventListener('change', (e) => {
      this.midi.clockInEnabled = e.target.checked;
    });

    // Auto-scan MIDI silently if supported
    if (this.midi.supported) {
      this.midi.connect();
    } else {
      this.midi.onStatusChange('iPad Safari / No Web MIDI — Web Audio Sim Active', 'warn');
    }
  }

  _wireTopbar() {
    // Tab switching
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });

    // Dual Audio Mode toggle
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audioMode = btn.dataset.mode;
        document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === this.audioMode));
        if (this.audioMode === 'hardware') {
          this.audio.allNotesOff();
          this.toast('Hardware Monitor Mode: Playing forwards MIDI to FM-1 (internal synth muted)');
        } else {
          this.toast('Web Audio Simulator Mode: Playing built-in SHRUB synth & 12-voice drums');
        }
      });
    });

    // Transport Play/Stop
    document.getElementById('btn-play-transport')?.addEventListener('click', () => this.toggleTransport());

    // BPM Input
    document.getElementById('master-bpm')?.addEventListener('change', (e) => this.setBpm(Number(e.target.value)));

    // Explicit Audio Init + Audible Test Chime
    document.getElementById('btn-audio-init')?.addEventListener('click', () => {
      const ctx = this.audio.ensureContext();
      const finish = () => {
        const btn = document.getElementById('btn-audio-init');
        const running = ctx.state === 'running';
        if (btn) {
          btn.classList.toggle('active', running);
          btn.textContent = running ? '🔊 Audio ON' : '🔇 Tap for Sound';
        }
        if (this.audioMode === 'hardware') {
          this.toast('Audio ON — note: switch to "Web Audio Sim" to hear iPad speakers');
        } else {
          this.auditionDemoNotes([60, 67], 360);
          this.toast(`Web Audio ${ctx.state.toUpperCase()} — playing test chime`);
        }
      };
      if (ctx.state !== 'running') {
        ctx.resume().then(finish).catch(finish);
      } else {
        finish();
      }
    });
  }

  _populatePresets() {
    const sel = document.getElementById('quick-preset-select');
    if (!sel) return;
    sel.innerHTML = Object.entries(STUDIO_PRESETS)
      .map(([id, pr]) => `<option value="${id}">${pr.name}</option>`)
      .join('');
    sel.addEventListener('change', () => {
      this.loadPreset(sel.value);
      this.labsUI.renderAll();
      this.toast(`Loaded preset: ${STUDIO_PRESETS[sel.value].name}`);
    });
  }

  switchTab(tabId) {
    document.querySelectorAll('.nav-tab').forEach((b) => {
      const active = b.dataset.tab === tabId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabId}`);
    });
    if (tabId === 'drills') this.masteryUI.renderDrills();
    if (tabId === 'groovebox') this.labsUI.renderGroovebox();
  }

  toggleTransport() {
    const btn = document.getElementById('btn-play-transport');
    if (this.drums.isPlaying) {
      this.drums.stop();
      this.midi.sendClockStop();
      if (btn) {
        btn.textContent = '▶ Play';
        btn.classList.remove('playing');
      }
    } else {
      this.drums.start();
      this.midi.sendClockStart();
      if (btn) {
        btn.textContent = '⏹ Stop';
        btn.classList.add('playing');
      }
    }
  }

  setBpm(bpm) {
    this.drums.setBpm(bpm);
    const inp = document.getElementById('master-bpm');
    if (inp) inp.value = String(this.drums.bpm);
    this.hardware.updateOled();
  }

  loadPreset(presetId) {
    const entry = STUDIO_PRESETS[presetId];
    if (!entry) return;
    this.audio.allNotesOff();
    const fresh = createDefaultPatch();
    fresh.name = entry.name;
    deepMerge(fresh, entry.patch);
    this.audio.patch = fresh;
    if (this.audio.ctx) {
      this.audio.updateFilterParams();
      this.audio.rebuildFxChain();
      this.audio.updateMixer();
    }
    const sel = document.getElementById('quick-preset-select');
    if (sel && sel.value !== presetId) sel.value = presetId;
    this.hardware.renderKeyboard();
    this.hardware.renderKnobs();
    this.hardware.updateOled();
    this.notifyPatchChanged('preset');
  }

  handleNoteOn(midiNote, velocity = 0.85, source = 'keyboard') {
    this.audio.heldKeys.add(midiNote);
    this.hardware.setKeyVisual(midiNote, true);
    this.updateMidiMonitor(null, MidiManager.formatNote(midiNote));

    // Grade incoming note if Timing Drill is running
    this.masteryUI.gradeIncomingNote(midiNote);

    if (source !== 'midi') {
      this.midi.sendNoteOn(midiNote, Math.round(velocity * 127));
    }

    // Play built-in synth unless in Hardware Monitor mode (and if Arp is off, play immediately)
    if (this.audioMode === 'simulator') {
      if (this.audio.patch.performance.arpMode === 'Off' || !this.drums.isPlaying) {
        this.audio.noteOn(midiNote, velocity);
      }
    }
  }

  handleNoteOff(midiNote, source = 'keyboard') {
    this.audio.heldKeys.delete(midiNote);
    this.hardware.setKeyVisual(midiNote, false);
    if (source !== 'midi') {
      this.midi.sendNoteOff(midiNote);
    }
    if (this.audioMode === 'simulator') {
      this.audio.noteOff(midiNote);
    }
  }

  auditionDemoNotes(notes, durationMs = 800) {
    this.audio.ensureContext();
    for (const n of notes) {
      this.audio.noteOn(n, 0.78, { bypassPerformance: true });
      this.hardware.setKeyVisual(n, true);
    }
    setTimeout(() => {
      for (const n of notes) {
        this.audio.noteOff(n);
        this.hardware.setKeyVisual(n, false);
      }
    }, durationMs);
  }

  updateMidiMonitor(ccText, noteText) {
    if (ccText !== null) this._lastCC = ccText;
    if (noteText !== null) this._lastNote = noteText;
    const el = document.getElementById('midi-cc-monitor');
    if (el) el.textContent = `CC: ${this._lastCC} | Note: ${this._lastNote}`;
  }

  notifyPatchChanged() {
    // Re-check patch challenges in real time if drills tab is visible
    if (document.getElementById('tab-drills')?.classList.contains('active')) {
      this.masteryUI.renderDrills();
    }
  }

  updateGlobalProgress() {
    const s = this.progress.getSummary();
    const txt = document.getElementById('global-progress-text');
    const fill = document.getElementById('global-progress-fill');
    if (txt) txt.textContent = `${s.overallPct}% Mastery`;
    if (fill) fill.style.width = `${s.overallPct}%`;
  }

  toast(msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  _startOscilloscope() {
    const canvas = document.getElementById('scope-canvas');
    if (!canvas) return;
    const ctx2d = canvas.getContext('2d');
    const data = new Uint8Array(512);

    const draw = () => {
      ctx2d.fillStyle = '#04070d';
      ctx2d.fillRect(0, 0, canvas.width, canvas.height);

      ctx2d.strokeStyle = '#1b2b47';
      ctx2d.beginPath();
      ctx2d.moveTo(0, canvas.height / 2);
      ctx2d.lineTo(canvas.width, canvas.height / 2);
      ctx2d.stroke();

      if (this.audio.analyser && this.audio.ctx && this.audio.ctx.state === 'running') {
        this.audio.analyser.getByteTimeDomainData(data);
        ctx2d.strokeStyle = '#00e5ff';
        ctx2d.lineWidth = 1.6;
        ctx2d.beginPath();
        const slice = canvas.width / data.length;
        for (let i = 0; i < data.length; i++) {
          const y = (data[i] / 255) * canvas.height;
          if (i === 0) ctx2d.moveTo(0, y);
          else ctx2d.lineTo(i * slice, y);
        }
        ctx2d.stroke();
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.shrubStudio = new ShrubStudioApp();

  // Register offline Service Worker (GitHub Pages & iPad Home Screen PWA)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }
});
