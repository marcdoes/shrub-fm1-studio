/**
 * Interactive UI Renderers for:
 *  - 8-Module SHRUB Curriculum (with live embedded labs & FM-1 hardware checklists)
 *  - Full Synth & FX Lab (Osc A/B, 22 REMAP Warps, Sub/Noise/303, Filter, ENV/LFO DRAW/Chaos/16-Slot Mod Matrix, 7-Slot Reorderable FX + PUMP, SEL/Arp/Global)
 *  - Groovebox Lab (12-Voice Drum Synth, 8x64 X0X Sequencer, 8-Lane Motion Sequencer, Song Mode & Gain-Staging Mixer)
 */

import {
  ALL_WARP_MODES,
  ARP_MODES,
  CHORD_MODES,
  FILTER_TYPES,
  MOD_DESTS,
  MOD_SOURCES,
  NOISE_COLORS,
  NOTE_NAMES,
  SCALES,
  WAVETABLES,
  midiToName,
} from './audio-engine.js';
import { CURRICULUM_MODULES } from './curriculum-data.js';
import { MidiManager } from './midi-manager.js';

export class CurriculumAndLabsUI {
  constructor(app) {
    this.app = app;
    this.activeModuleId = 'm1';
    this.selectedDrumVoice = 0;
    this.x0xPage = 0; // 0..3 (steps 1-16, 17-32, 33-48, 49-64)
    this.selectedStepInspector = { trackIdx: 0, stepIdx: 0 };
    this.selectedLfoIdx = 0;
  }

  renderAll() {
    this.renderCurriculum();
    this.renderSynthLab();
    this.renderGroovebox();
  }

  // =========================================================================
  // 1. 8-MODULE CURRICULUM
  // =========================================================================
  renderCurriculum() {
    const sidebar = document.getElementById('module-sidebar');
    const content = document.getElementById('module-content');
    if (!sidebar || !content) return;

    sidebar.innerHTML = '';
    for (const mod of CURRICULUM_MODULES) {
      const doneCount = mod.checklist.filter((c) => this.app.progress.isCheckDone(c.id)).length;
      const pct = Math.round((doneCount / mod.checklist.length) * 100);
      const btn = document.createElement('button');
      btn.className = `module-nav-item${mod.id === this.activeModuleId ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="module-nav-head">
          <span>MODULE ${mod.num}</span>
          <span style="color:${pct === 100 ? 'var(--lime)' : 'var(--text-2)'}">${doneCount}/${mod.checklist.length} ✓</span>
        </div>
        <span class="module-nav-title">${mod.title}</span>
        <span class="module-nav-sub">${mod.subtitle}</span>
      `;
      btn.addEventListener('click', () => {
        this.activeModuleId = mod.id;
        this.app.hardware.highlightHardware(mod.hwButtons, mod.hwKnobs);
        this.renderCurriculum();
      });
      sidebar.appendChild(btn);
    }

    const mod = CURRICULUM_MODULES.find((m) => m.id === this.activeModuleId) || CURRICULUM_MODULES[0];
    content.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              <span class="tag-cyan">MODULE ${mod.num} / 08</span>
              ${mod.hwButtons.map((b) => `<span class="hw-kbd">${b}</span>`).join('')}
            </div>
            <h2 class="card-title">${mod.title}</h2>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn-primary" id="btn-load-mod-preset">⚡ Load Module Lab Patch</button>
            <button class="btn-sm" id="btn-highlight-fm1">🔦 Highlight FM-1 Buttons</button>
            <button class="btn-sm" id="btn-audition-chord">🎹 Audition Sound</button>
          </div>
        </div>
        <p style="margin:0 0 10px 0;color:var(--text-1);">${mod.summary}</p>
        <div class="grid-3">
          ${mod.keyConcepts
            .map(
              (kc) => `
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:9px;">
              <div style="font-weight:700;color:var(--cyan);margin-bottom:4px;font-size:12px;">${kc.title}</div>
              <div style="font-size:11.5px;color:var(--text-1);">${kc.body}</div>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="card" id="module-interactive-lab"></div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">✅ Try This on Your Physical M-VAVE FM-1</h3>
          <span class="tag-lime">Saved to localStorage</span>
        </div>
        <div class="checklist" id="module-checklist"></div>
      </div>
    `;

    content.querySelector('#btn-load-mod-preset').addEventListener('click', () => {
      this.app.loadPreset(mod.labPreset);
      this.renderAll();
      this.app.toast(`Loaded lab patch for Module ${mod.num}`);
    });

    content.querySelector('#btn-highlight-fm1').addEventListener('click', () => {
      this.app.hardware.highlightHardware(mod.hwButtons, mod.hwKnobs);
      this.app.toast(`Highlighted ${mod.hwButtons.join(' + ')} on FM-1 faceplate`);
    });

    content.querySelector('#btn-audition-chord').addEventListener('click', () => {
      this.app.auditionDemoNotes([48, 55, 60, 63], 950);
    });

    // Populate checklist
    const clRoot = content.querySelector('#module-checklist');
    for (const item of mod.checklist) {
      const done = this.app.progress.isCheckDone(item.id);
      const row = document.createElement('label');
      row.className = `checklist-item${done ? ' done' : ''}`;
      row.innerHTML = `<input type="checkbox" ${done ? 'checked' : ''} /><span>${item.text}</span>`;
      row.querySelector('input').addEventListener('change', (e) => {
        this.app.progress.setCheckDone(item.id, e.target.checked);
        row.classList.toggle('done', e.target.checked);
        this.app.updateGlobalProgress();
        this.renderCurriculum();
      });
      clRoot.appendChild(row);
    }

    // Mount module-specific live interactive lab
    const labHost = content.querySelector('#module-interactive-lab');
    this._mountModuleLab(mod.id, labHost);
  }

  _mountModuleLab(modId, host) {
    if (modId === 'm1') {
      host.innerHTML = `<div class="card-header"><h3 class="card-title">Interactive Lab: Dual Wavetables, Unison, DRAFT &amp; 22 REMAP Warps</h3><span class="tag-amber">Live Web Audio</span></div><div id="m1-lab-inner"></div>`;
      this._renderOscSection(host.querySelector('#m1-lab-inner'));
    } else if (modId === 'm2') {
      host.innerHTML = `<div class="card-header"><h3 class="card-title">Interactive Lab: Sub Oscillator, 6 Noise Colors (RADIO) &amp; 303 Acid Engine</h3><span class="tag-lime">Press Play to hear 303</span></div><div id="m2-lab-inner"></div>`;
      this._renderSubNoise303Section(host.querySelector('#m2-lab-inner'));
    } else if (modId === 'm3') {
      host.innerHTML = `<div class="card-header"><h3 class="card-title">Interactive Lab: Shared Stereo Filter A/B Comparator</h3><span class="tag-cyan">MG / Acid / SVF / Comb / Formant</span></div><div id="m3-lab-inner"></div>`;
      this._renderFilterSection(host.querySelector('#m3-lab-inner'));
    } else if (modId === 'm4') {
      host.innerHTML = `<div class="card-header"><h3 class="card-title">Interactive Lab: ENV 1–3, LFO 1–4 DRAW, Chaos 1–2 &amp; 16-Slot Mod Matrix</h3><span class="tag-magenta">60Hz Live Modulation</span></div><div id="m4-lab-inner"></div>`;
      this._renderModSection(host.querySelector('#m4-lab-inner'));
    } else if (modId === 'm5') {
      host.innerHTML = `<div class="card-header"><h3 class="card-title">Interactive Lab: Reorderable 7-Slot FX Rack &amp; PUMP Sidechain</h3><span class="tag-cyan">Reorder with ◀ / ▶ (FM-1: SEL + Enc)</span></div><div id="m5-lab-inner"></div>`;
      this._renderFxSection(host.querySelector('#m5-lab-inner'));
    } else if (modId === 'm6') {
      host.innerHTML = `<div class="card-header"><h3 class="card-title">Interactive Lab: SEL Scale Lock, One-Finger Chords, Arp &amp; Voicing</h3><span class="tag-lime">Watch 27-Key Highlights Update Live</span></div><div id="m6-lab-inner"></div>`;
      this._renderPerformanceSection(host.querySelector('#m6-lab-inner'));
    } else if (modId === 'm7') {
      host.innerHTML = `
        <div class="card-header">
          <h3 class="card-title">Interactive Lab: 12-Voice Drum Synth, 8×64 X0X &amp; 8-Lane Motion Sequencer</h3>
          <button class="btn-primary" id="btn-jump-groovebox">Open Full Groovebox Workspace →</button>
        </div>
        <div id="m7-mixer-preview"></div>
      `;
      host.querySelector('#btn-jump-groovebox').addEventListener('click', () => this.app.switchTab('groovebox'));
      this._renderMixerSection(host.querySelector('#m7-mixer-preview'));
    } else if (modId === 'm8') {
      this._renderEcosystemLab(host);
    }
  }

  // =========================================================================
  // 2. FULL SYNTH & FX LAB TAB
  // =========================================================================
  renderSynthLab() {
    const root = document.getElementById('synth-lab-root');
    if (!root) return;
    root.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="card">
          <div class="card-header"><h3 class="card-title">Oscillators A &amp; B + Unison + DRAFT + 22 REMAP Warps</h3><span class="hw-kbd">EDIT</span></div>
          <div id="synth-osc-slot"></div>
        </div>
        <div class="card">
          <div class="card-header"><h3 class="card-title">Sub Oscillator, 6 Noise Colors (RADIO) &amp; 303 Acid Bassline</h3><span class="hw-kbd">SEQ + GLO</span></div>
          <div id="synth-sub-slot"></div>
        </div>
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3 class="card-title">Shared Stereo Filter</h3><span class="hw-kbd">EDIT → FLT</span></div>
            <div id="synth-flt-slot"></div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">Performance: SEL Scales/Chords, Arp &amp; Voicing</h3><span class="hw-kbd">SEL / GLO</span></div>
            <div id="synth-perf-slot"></div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3 class="card-title">Deep Modulation: ENV 1–3, LFO 1–4 DRAW, Chaos 1–2 &amp; 16-Slot Matrix</h3><span class="hw-kbd">ENV / LFO</span></div>
          <div id="synth-mod-slot"></div>
        </div>
        <div class="card">
          <div class="card-header"><h3 class="card-title">7-Slot Reorderable FX Rack &amp; PUMP Sidechain</h3><span class="hw-kbd">FX / SEL</span></div>
          <div id="synth-fx-slot"></div>
        </div>
      </div>
    `;
    this._renderOscSection(root.querySelector('#synth-osc-slot'));
    this._renderSubNoise303Section(root.querySelector('#synth-sub-slot'));
    this._renderFilterSection(root.querySelector('#synth-flt-slot'));
    this._renderPerformanceSection(root.querySelector('#synth-perf-slot'));
    this._renderModSection(root.querySelector('#synth-mod-slot'));
    this._renderFxSection(root.querySelector('#synth-fx-slot'));
  }

  // =========================================================================
  // REUSABLE SYNTH SUBSYSTEM RENDERERS
  // =========================================================================
  _renderOscSection(container) {
    const p = this.app.audio.patch;
    const renderOneOsc = (key, title) => {
      const o = p[key];
      return `
        <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="color:var(--cyan);">${title}</strong>
            <label class="checkbox-inline"><input type="checkbox" data-osc="${key}" data-prop="enabled" ${o.enabled ? 'checked' : ''}/> Active</label>
          </div>
          <div class="param-row"><label>Wavetable</label>
            <select data-osc="${key}" data-prop="wavetable">${WAVETABLES.map((w) => `<option value="${w}" ${o.wavetable === w ? 'selected' : ''}>${w}</option>`).join('')}</select>
            <span class="param-val">WT</span>
          </div>
          <div class="param-row"><label>WT Pos (K1)</label><input type="range" min="0" max="100" value="${o.wtPos}" data-osc="${key}" data-prop="wtPos"/><span class="param-val">${Math.round(o.wtPos)}%</span></div>
          <div class="param-row"><label>Unison Voices</label><input type="range" min="1" max="8" value="${o.unison}" data-osc="${key}" data-prop="unison"/><span class="param-val">${o.unison}v</span></div>
          <div class="param-row"><label>Detune (K3)</label><input type="range" min="0" max="100" value="${o.detune}" data-osc="${key}" data-prop="detune"/><span class="param-val">${Math.round(o.detune)}%</span></div>
          <div class="param-row"><label>Octave</label><input type="range" min="-2" max="2" value="${o.octave}" data-osc="${key}" data-prop="octave"/><span class="param-val">${o.octave >= 0 ? '+' : ''}${o.octave}</span></div>
          <div class="param-row"><label>Level</label><input type="range" min="0" max="100" value="${Math.round(o.level * 100)}" data-osc="${key}" data-prop="level"/><span class="param-val">${Math.round(o.level * 100)}%</span></div>
          <div class="param-row"><label>Warp Mode</label>
            <select data-osc="${key}" data-prop="warpMode">${ALL_WARP_MODES.map((w) => `<option value="${w}" ${o.warpMode === w ? 'selected' : ''}>${w}</option>`).join('')}</select>
            <span class="param-val">30</span>
          </div>
          <div class="param-row"><label>Warp Amt (K2)</label><input type="range" min="0" max="100" value="${o.warpAmt}" data-osc="${key}" data-prop="warpAmt"/><span class="param-val">${Math.round(o.warpAmt)}%</span></div>
        </div>
      `;
    };

    container.innerHTML = `
      <div class="grid-2">${renderOneOsc('oscA', 'OSC A (Primary Wavetable)')}${renderOneOsc('oscB', 'OSC B (Secondary / FM Modulator)')}</div>
      <div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px 10px;flex-wrap:wrap;gap:8px;">
        <label class="checkbox-inline" style="color:var(--amber);font-weight:700;">
          <input type="checkbox" id="chk-draft-mode" ${p.performance.draftMode ? 'checked' : ''} />
          DRAFT Polyphony Mode (caps per-note unison cost so chords stay up to 16 voices without stealing)
        </label>
        <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-1);">
          Voice cost per key: <b style="color:var(--cyan);">${(p.oscA.enabled ? (p.performance.draftMode ? Math.min(2, p.oscA.unison) : p.oscA.unison) : 0) + (p.oscB.enabled ? (p.performance.draftMode ? Math.min(2, p.oscB.unison) : p.oscB.unison) : 0)}</b> / 16 max
        </span>
      </div>
    `;

    container.querySelectorAll('[data-osc]').forEach((el) => {
      const eventName = el.tagName === 'INPUT' && el.type === 'range' ? 'input' : 'change';
      el.addEventListener(eventName, () => {
        const oscKey = el.dataset.osc;
        const prop = el.dataset.prop;
        let val = el.type === 'checkbox' ? el.checked : el.value;
        if (['wtPos', 'unison', 'detune', 'octave', 'warpAmt'].includes(prop)) val = Number(val);
        if (prop === 'level') val = Number(val) / 100;
        p[oscKey][prop] = val;
        const valSpan = el.closest('.param-row')?.querySelector('.param-val');
        if (valSpan && el.type === 'range') {
          valSpan.textContent = prop === 'unison' ? `${val}v` : prop === 'octave' ? `${val >= 0 ? '+' : ''}${val}` : prop === 'level' ? `${Math.round(val * 100)}%` : `${Math.round(val)}%`;
        }
        this.app.hardware.updateOled();
        this.app.notifyPatchChanged('osc');
      });
    });

    container.querySelector('#chk-draft-mode').addEventListener('change', (e) => {
      p.performance.draftMode = e.target.checked;
      this.app.audio._notifyVoices();
      this.app.hardware.updateOled();
      this.renderOscCounts?.();
      this.app.notifyPatchChanged('draft');
    });
  }

  _renderSubNoise303Section(container) {
    const p = this.app.audio.patch;
    const pat = this.app.drums.getActivePattern();
    container.innerHTML = `
      <div class="grid-3" style="margin-bottom:10px;">
        <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:9px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong style="color:var(--cyan);">Sub Oscillator</strong><label class="checkbox-inline"><input type="checkbox" id="sub-en" ${p.sub.enabled ? 'checked' : ''}/> On</label></div>
          <div class="param-row"><label>Shape</label>
            <select id="sub-shape">${['sine', 'triangle', 'sawtooth', 'square'].map((s) => `<option value="${s}" ${p.sub.shape === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
            <span class="param-val">SUB</span>
          </div>
          <div class="param-row"><label>Octave</label><input id="sub-oct" type="range" min="-2" max="1" value="${p.sub.octave}"/><span class="param-val">${p.sub.octave}</span></div>
          <div class="param-row"><label>Level</label><input id="sub-lvl" type="range" min="0" max="100" value="${Math.round(p.sub.level * 100)}"/><span class="param-val">${Math.round(p.sub.level * 100)}%</span></div>
        </div>

        <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:9px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong style="color:var(--amber);">6-Color Noise</strong><label class="checkbox-inline"><input type="checkbox" id="noise-en" ${p.noise.enabled ? 'checked' : ''}/> On</label></div>
          <div class="param-row"><label>Color</label>
            <select id="noise-col">${NOISE_COLORS.map((c) => `<option value="${c}" ${p.noise.color === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
            <span class="param-val">6</span>
          </div>
          <div class="param-row"><label>Level</label><input id="noise-lvl" type="range" min="0" max="100" value="${Math.round(p.noise.level * 100)}"/><span class="param-val">${Math.round(p.noise.level * 100)}%</span></div>
          <div class="param-row"><label>Tone / Freq</label><input id="noise-tone" type="range" min="5" max="100" value="${p.noise.tone}"/><span class="param-val">${p.noise.tone}%</span></div>
        </div>

        <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:9px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong style="color:var(--lime);">303 Acid Bassline</strong>
            <div style="display:flex;gap:6px;align-items:center;">
              <button class="btn-sm" id="btn-test-303">Acid Note</button>
              <label class="checkbox-inline"><input type="checkbox" id="a303-en" ${p.acid303.enabled ? 'checked' : ''}/> On</label>
            </div>
          </div>
          <div class="param-row"><label>Wave</label>
            <select id="a303-wave"><option value="sawtooth" ${p.acid303.wave === 'sawtooth' ? 'selected' : ''}>303 Saw</option><option value="square" ${p.acid303.wave === 'square' ? 'selected' : ''}>303 Square</option></select>
            <span class="param-val">MONO</span>
          </div>
          <div class="param-row"><label>Cutoff</label><input id="a303-cut" type="range" min="80" max="4200" value="${p.acid303.cutoff}"/><span class="param-val">${Math.round(p.acid303.cutoff)}Hz</span></div>
          <div class="param-row"><label>Resonance</label><input id="a303-res" type="range" min="1" max="20" step="0.5" value="${p.acid303.res}"/><span class="param-val">${p.acid303.res}</span></div>
          <div class="param-row"><label>Env Mod</label><input id="a303-env" type="range" min="0" max="100" value="${p.acid303.envMod}"/><span class="param-val">${p.acid303.envMod}%</span></div>
          <div class="param-row"><label>Decay</label><input id="a303-dec" type="range" min="0.06" max="0.8" step="0.02" value="${p.acid303.decay}"/><span class="param-val">${Math.round(p.acid303.decay * 1000)}ms</span></div>
        </div>
      </div>

      <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px;">
          <strong style="font-size:12px;color:var(--lime);">303 Acid 16-Step Lane (FM-1: Hold SEQ + GLO)</strong>
          <span style="font-size:11px;color:var(--text-2);">Click ON, pick Note, toggle Accent (A) &amp; Slide (S) — press Play in top bar to audition</span>
        </div>
        <div class="step-303-grid" id="grid-303-steps"></div>
      </div>
    `;

    // Bind Sub, Noise, 303 params
    const bind = (sel, fn, ev = 'input') => {
      const el = container.querySelector(sel);
      if (el) el.addEventListener(ev, (e) => { fn(e.target); this.app.hardware.updateOled(); this.app.notifyPatchChanged('sub303'); });
    };
    bind('#sub-en', (el) => { p.sub.enabled = el.checked; }, 'change');
    bind('#sub-shape', (el) => { p.sub.shape = el.value; }, 'change');
    bind('#sub-oct', (el) => { p.sub.octave = Number(el.value); el.nextElementSibling.textContent = el.value; });
    bind('#sub-lvl', (el) => { p.sub.level = Number(el.value) / 100; el.nextElementSibling.textContent = `${el.value}%`; });
    bind('#noise-en', (el) => { p.noise.enabled = el.checked; }, 'change');
    bind('#noise-col', (el) => { p.noise.color = el.value; }, 'change');
    bind('#noise-lvl', (el) => { p.noise.level = Number(el.value) / 100; el.nextElementSibling.textContent = `${el.value}%`; });
    bind('#noise-tone', (el) => { p.noise.tone = Number(el.value); el.nextElementSibling.textContent = `${el.value}%`; });
    bind('#a303-en', (el) => { p.acid303.enabled = el.checked; }, 'change');
    bind('#a303-wave', (el) => { p.acid303.wave = el.value; }, 'change');
    bind('#a303-cut', (el) => { p.acid303.cutoff = Number(el.value); el.nextElementSibling.textContent = `${el.value}Hz`; });
    bind('#a303-res', (el) => { p.acid303.res = Number(el.value); el.nextElementSibling.textContent = el.value; });
    bind('#a303-env', (el) => { p.acid303.envMod = Number(el.value); el.nextElementSibling.textContent = `${el.value}%`; });
    bind('#a303-dec', (el) => { p.acid303.decay = Number(el.value); el.nextElementSibling.textContent = `${Math.round(Number(el.value) * 1000)}ms`; });

    container.querySelector('#btn-test-303').addEventListener('click', () => {
      this.app.audio.trigger303(36, { accent: true, slide: false, duration: 0.25 });
      setTimeout(() => this.app.audio.trigger303(48, { accent: false, slide: true, duration: 0.25 }), 210);
    });

    const grid = container.querySelector('#grid-303-steps');
    const acidNotes = [36, 38, 39, 41, 43, 44, 46, 48, 50, 51, 55];
    pat.acid303.forEach((step, idx) => {
      const cell = document.createElement('div');
      cell.className = `step-303-cell${step.on ? ' active' : ''}`;
      cell.dataset.acidStep = String(idx);
      cell.innerHTML = `
        <span style="color:var(--text-2);font-family:var(--font-mono);">${idx + 1}</span>
        <button class="btn-sm" style="padding:2px 6px;font-size:10px;width:100%;${step.on ? 'border-color:var(--lime);color:var(--lime);' : ''}">${step.on ? 'ON' : '—'}</button>
        <select style="width:100%;padding:2px;font-size:10px;">
          ${acidNotes.map((n) => `<option value="${n}" ${step.note === n ? 'selected' : ''}>${midiToName(n)}</option>`).join('')}
        </select>
        <div style="display:flex;gap:3px;width:100%;">
          <button class="btn-sm btn-acc" style="flex:1;padding:2px;font-size:9px;${step.accent ? 'background:var(--amber-dim);color:var(--amber);border-color:var(--amber);' : ''}" title="Accent">A</button>
          <button class="btn-sm btn-sld" style="flex:1;padding:2px;font-size:9px;${step.slide ? 'background:var(--magenta-dim);color:var(--magenta);border-color:var(--magenta);' : ''}" title="Slide">S</button>
        </div>
      `;
      const [onBtn] = cell.querySelectorAll('button');
      onBtn.addEventListener('click', () => {
        step.on = !step.on;
        this._renderSubNoise303Section(container);
      });
      cell.querySelector('select').addEventListener('change', (e) => { step.note = Number(e.target.value); });
      cell.querySelector('.btn-acc').addEventListener('click', () => {
        step.accent = !step.accent;
        this._renderSubNoise303Section(container);
      });
      cell.querySelector('.btn-sld').addEventListener('click', () => {
        step.slide = !step.slide;
        this._renderSubNoise303Section(container);
      });
      grid.appendChild(cell);
    });
  }

  _renderFilterSection(container) {
    const f = this.app.audio.patch.filter;
    container.innerHTML = `
      <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px;">
        ${FILTER_TYPES.map((ft) => `<button class="btn-sm ${f.type === ft ? 'btn-cyan' : ''}" data-ftype="${ft}">${ft}</button>`).join('')}
      </div>
      <div class="param-row"><label>Cutoff (K2)</label><input id="flt-cut" type="range" min="60" max="14000" value="${f.cutoff}"/><span class="param-val">${Math.round(f.cutoff)}Hz</span></div>
      <div class="param-row"><label>Resonance (K3)</label><input id="flt-res" type="range" min="0.5" max="18" step="0.1" value="${f.res}"/><span class="param-val">${f.res.toFixed(1)}</span></div>
      <div class="param-row"><label>Drive</label><input id="flt-drv" type="range" min="0" max="100" value="${f.drive}"/><span class="param-val">${Math.round(f.drive)}%</span></div>
      <div class="param-row"><label>Keytracking</label><input id="flt-kt" type="range" min="0" max="100" value="${f.keytrack}"/><span class="param-val">${Math.round(f.keytrack)}%</span></div>
      <div class="param-row"><label>ENV 2 Depth</label><input id="flt-env" type="range" min="-4000" max="6000" step="50" value="${f.envAmt}"/><span class="param-val">${Math.round(f.envAmt)}Hz</span></div>
    `;

    container.querySelectorAll('[data-ftype]').forEach((btn) => {
      btn.addEventListener('click', () => {
        f.type = btn.dataset.ftype;
        this.app.audio.updateFilterParams();
        this._renderFilterSection(container);
        this.app.notifyPatchChanged('filter');
      });
    });

    const wire = (id, prop, fmt) => {
      const el = container.querySelector(id);
      el.addEventListener('input', () => {
        f[prop] = Number(el.value);
        el.nextElementSibling.textContent = fmt(f[prop]);
        this.app.audio.updateFilterParams();
        this.app.hardware.updateOled();
        this.app.notifyPatchChanged('filter');
      });
    };
    wire('#flt-cut', 'cutoff', (v) => `${Math.round(v)}Hz`);
    wire('#flt-res', 'res', (v) => v.toFixed(1));
    wire('#flt-drv', 'drive', (v) => `${Math.round(v)}%`);
    wire('#flt-kt', 'keytrack', (v) => `${Math.round(v)}%`);
    wire('#flt-env', 'envAmt', (v) => `${Math.round(v)}Hz`);
  }

  _renderModSection(container) {
    const p = this.app.audio.patch;
    const lfo = p.lfos[this.selectedLfoIdx];
    container.innerHTML = `
      <div class="grid-3" style="margin-bottom:10px;">
        ${p.envelopes
          .map(
            (env, i) => `
          <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px;">
            <strong style="color:var(--cyan);font-size:12px;">${env.name}</strong>
            <div class="param-row"><label>Attack</label><input type="range" min="0.004" max="2.5" step="0.005" value="${env.attack}" data-env="${i}" data-ep="attack"/><span class="param-val">${Math.round(env.attack * 1000)}ms</span></div>
            <div class="param-row"><label>Decay</label><input type="range" min="0.02" max="2.5" step="0.01" value="${env.decay}" data-env="${i}" data-ep="decay"/><span class="param-val">${Math.round(env.decay * 1000)}ms</span></div>
            <div class="param-row"><label>Sustain</label><input type="range" min="0" max="1" step="0.02" value="${env.sustain}" data-env="${i}" data-ep="sustain"/><span class="param-val">${Math.round(env.sustain * 100)}%</span></div>
            <div class="param-row"><label>Release</label><input type="range" min="0.02" max="4.0" step="0.02" value="${env.release}" data-env="${i}" data-ep="release"/><span class="param-val">${env.release.toFixed(2)}s</span></div>
          </div>`
          )
          .join('')}
      </div>

      <div class="grid-2" style="margin-bottom:10px;">
        <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:9px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="color:var(--lime);">LFO 1–4 &amp; Custom DRAW Curve</strong>
            <div style="display:flex;gap:4px;">
              ${p.lfos.map((l, idx) => `<button class="btn-sm ${idx === this.selectedLfoIdx ? 'btn-cyan' : ''}" data-lfo-tab="${idx}">${l.name}</button>`).join('')}
            </div>
          </div>
          <div class="param-row"><label>Shape</label>
            <select id="lfo-shape">${['sine', 'triangle', 'saw', 'square', 's&h', 'custom'].map((s) => `<option value="${s}" ${lfo.shape === s ? 'selected' : ''}>${s === 'custom' ? 'Custom (DRAW)' : s}</option>`).join('')}</select>
            <span class="param-val">LFO</span>
          </div>
          <div class="param-row"><label>Rate</label><input id="lfo-rate" type="range" min="0.05" max="12" step="0.05" value="${lfo.rate}"/><span class="param-val">${lfo.rate.toFixed(2)}Hz</span></div>
          <div class="param-row"><label>Depth</label><input id="lfo-depth" type="range" min="0" max="1" step="0.02" value="${lfo.depth}"/><span class="param-val">${Math.round(lfo.depth * 100)}%</span></div>
          <div style="font-size:10px;color:var(--text-2);margin:4px 0;">Click or drag bars below to DRAW custom LFO shape (auto-selects Custom DRAW):</div>
          <canvas id="lfo-draw-canvas" width="320" height="68" style="width:100%;height:68px;background:#05080f;border:1px solid var(--border);border-radius:4px;touch-action:none;cursor:crosshair;"></canvas>
        </div>

        <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:9px;">
          <strong style="color:var(--magenta);display:block;margin-bottom:8px;">Chaos 1 &amp; Chaos 2 (Lorenz Organic Drift)</strong>
          ${p.chaos
            .map(
              (c, ci) => `
            <div style="margin-bottom:10px;">
              <div style="font-weight:700;font-size:11px;color:var(--text-0);margin-bottom:4px;">${c.name}</div>
              <div class="param-row"><label>Drift Rate</label><input type="range" min="0.05" max="4" step="0.05" value="${c.rate}" data-chaos="${ci}" data-cp="rate"/><span class="param-val">${c.rate.toFixed(2)}Hz</span></div>
              <div class="param-row"><label>Smoothing</label><input type="range" min="0.4" max="0.98" step="0.02" value="${c.smooth}" data-chaos="${ci}" data-cp="smooth"/><span class="param-val">${Math.round(c.smooth * 100)}%</span></div>
            </div>`
            )
            .join('')}
          <div style="font-size:11px;color:var(--text-2);">Route CHAOS 1 or 2 inside the 16-Slot Mod Matrix below to create non-repeating analog drift on WT Pos, Warp, or Filter Cutoff.</div>
        </div>
      </div>

      <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px;max-height:240px;overflow-y:auto;">
        <strong style="display:block;margin-bottom:6px;color:var(--cyan);">16-Slot Modulation Matrix</strong>
        <table class="mod-table">
          <thead><tr><th>Slot</th><th>Source</th><th>Destination</th><th>Amount</th><th>Mode</th></tr></thead>
          <tbody>
            ${p.modMatrix
              .map(
                (row, rIdx) => `
              <tr>
                <td style="font-family:var(--font-mono);color:var(--text-2);">#${row.slot}</td>
                <td><select data-mod-row="${rIdx}" data-mp="source">${MOD_SOURCES.map((s) => `<option value="${s}" ${row.source === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
                <td><select data-mod-row="${rIdx}" data-mp="dest">${MOD_DESTS.map((d) => `<option value="${d}" ${row.dest === d ? 'selected' : ''}>${d}</option>`).join('')}</select></td>
                <td style="min-width:120px;">
                  <div style="display:flex;align-items:center;gap:6px;">
                    <input type="range" min="-100" max="100" value="${row.amount}" data-mod-row="${rIdx}" data-mp="amount"/>
                    <span class="param-val" style="min-width:36px;">${row.amount}%</span>
                  </div>
                </td>
                <td><button class="btn-sm" data-mod-bipolar="${rIdx}" style="padding:2px 6px;font-size:10px;">${row.bipolar ? '± Bi' : '+ Uni'}</button></td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    // Bind Envelopes
    container.querySelectorAll('[data-env]').forEach((el) => {
      el.addEventListener('input', () => {
        const idx = Number(el.dataset.env);
        const prop = el.dataset.ep;
        const val = Number(el.value);
        p.envelopes[idx][prop] = val;
        el.nextElementSibling.textContent = prop === 'sustain' ? `${Math.round(val * 100)}%` : prop === 'release' ? `${val.toFixed(2)}s` : `${Math.round(val * 1000)}ms`;
        this.app.notifyPatchChanged('env');
      });
    });

    // Bind LFO selector & params
    container.querySelectorAll('[data-lfo-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedLfoIdx = Number(btn.dataset.lfoTab);
        this._renderModSection(container);
      });
    });
    container.querySelector('#lfo-shape').addEventListener('change', (e) => { lfo.shape = e.target.value; });
    container.querySelector('#lfo-rate').addEventListener('input', (e) => { lfo.rate = Number(e.target.value); e.target.nextElementSibling.textContent = `${lfo.rate.toFixed(2)}Hz`; });
    container.querySelector('#lfo-depth').addEventListener('input', (e) => { lfo.depth = Number(e.target.value); e.target.nextElementSibling.textContent = `${Math.round(lfo.depth * 100)}%`; });

    // Bind LFO DRAW canvas
    const canvas = container.querySelector('#lfo-draw-canvas');
    const drawBars = () => {
      const c2 = canvas.getContext('2d');
      c2.clearRect(0, 0, canvas.width, canvas.height);
      c2.strokeStyle = '#1f2e4a';
      c2.beginPath();
      c2.moveTo(0, canvas.height / 2);
      c2.lineTo(canvas.width, canvas.height / 2);
      c2.stroke();
      const bw = canvas.width / lfo.custom.length;
      lfo.custom.forEach((v, i) => {
        const y = ((1 - v) / 2) * canvas.height;
        c2.fillStyle = '#00e5ff';
        c2.fillRect(i * bw + 2, Math.min(y, canvas.height / 2), bw - 4, Math.max(2, Math.abs(y - canvas.height / 2)));
      });
    };
    drawBars();
    let drawing = false;
    const applyDraw = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      const idx = Math.min(lfo.custom.length - 1, Math.floor(x * lfo.custom.length));
      lfo.custom[idx] = 1 - y * 2;
      lfo.shape = 'custom';
      container.querySelector('#lfo-shape').value = 'custom';
      drawBars();
    };
    canvas.addEventListener('pointerdown', (e) => { drawing = true; canvas.setPointerCapture(e.pointerId); applyDraw(e); });
    canvas.addEventListener('pointermove', (e) => { if (drawing) applyDraw(e); });
    canvas.addEventListener('pointerup', () => { drawing = false; });

    // Bind Chaos
    container.querySelectorAll('[data-chaos]').forEach((el) => {
      el.addEventListener('input', () => {
        const ci = Number(el.dataset.chaos);
        const prop = el.dataset.cp;
        p.chaos[ci][prop] = Number(el.value);
        el.nextElementSibling.textContent = prop === 'rate' ? `${p.chaos[ci][prop].toFixed(2)}Hz` : `${Math.round(p.chaos[ci][prop] * 100)}%`;
      });
    });

    // Bind 16-Slot Mod Matrix
    container.querySelectorAll('[data-mod-row]').forEach((el) => {
      const ev = el.type === 'range' ? 'input' : 'change';
      el.addEventListener(ev, () => {
        const rIdx = Number(el.dataset.modRow);
        const mp = el.dataset.mp;
        p.modMatrix[rIdx][mp] = mp === 'amount' ? Number(el.value) : el.value;
        if (mp === 'amount') el.nextElementSibling.textContent = `${el.value}%`;
        this.app.notifyPatchChanged('mod');
      });
    });
    container.querySelectorAll('[data-mod-bipolar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rIdx = Number(btn.dataset.modBipolar);
        p.modMatrix[rIdx].bipolar = !p.modMatrix[rIdx].bipolar;
        btn.textContent = p.modMatrix[rIdx].bipolar ? '± Bi' : '+ Uni';
      });
    });
  }

  _renderFxSection(container) {
    const p = this.app.audio.patch;
    container.innerHTML = `
      <div class="fx-rack" id="fx-slots-grid">
        ${p.fxRack
          .map(
            (slot, idx) => `
          <div class="fx-slot ${slot.enabled ? 'enabled' : ''}">
            <div class="fx-slot-head">
              <strong style="font-size:11px;color:${slot.enabled ? 'var(--cyan)' : 'var(--text-2)'};">${idx + 1}. ${slot.name}</strong>
              <div style="display:flex;gap:3px;">
                <button class="btn-sm" style="padding:1px 5px;font-size:10px;" data-fx-move="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>◀</button>
                <button class="btn-sm" style="padding:1px 5px;font-size:10px;" data-fx-move="${idx}" data-dir="1" ${idx === p.fxRack.length - 1 ? 'disabled' : ''}>▶</button>
              </div>
            </div>
            <label class="checkbox-inline" style="margin-bottom:6px;"><input type="checkbox" data-fx-idx="${idx}" data-fp="enabled" ${slot.enabled ? 'checked' : ''}/> Active</label>
            <div class="param-row" style="grid-template-columns:52px 1fr 34px;"><label>Mix</label><input type="range" min="0" max="100" value="${Math.round(slot.mix * 100)}" data-fx-idx="${idx}" data-fp="mix"/><span class="param-val">${Math.round(slot.mix * 100)}%</span></div>
            <div class="param-row" style="grid-template-columns:52px 1fr 34px;"><label>Param 1</label><input type="range" min="0" max="100" value="${Math.round(slot.param1 * 100)}" data-fx-idx="${idx}" data-fp="param1"/><span class="param-val">${Math.round(slot.param1 * 100)}</span></div>
            <div class="param-row" style="grid-template-columns:52px 1fr 34px;"><label>Param 2</label><input type="range" min="0" max="100" value="${Math.round(slot.param2 * 100)}" data-fx-idx="${idx}" data-fp="param2"/><span class="param-val">${Math.round(slot.param2 * 100)}</span></div>
          </div>`
          )
          .join('')}
      </div>

      <div style="margin-top:10px;background:var(--bg-2);border:1px solid var(--amber);border-radius:6px;padding:10px;display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="color:var(--amber);">⚡ PUMP Sidechain Ducking Module</strong>
            <label class="checkbox-inline"><input type="checkbox" id="pump-en" ${p.pump.enabled ? 'checked' : ''}/> Enable PUMP</label>
          </div>
          <div class="param-row"><label>Depth</label><input id="pump-depth" type="range" min="0" max="95" value="${Math.round(p.pump.depth * 100)}"/><span class="param-val">${Math.round(p.pump.depth * 100)}%</span></div>
          <div class="param-row"><label>Rate</label>
            <select id="pump-rate"><option value="1/4" ${p.pump.rate === '1/4' ? 'selected' : ''}>1/4 Note (4-on-floor)</option><option value="1/8" ${p.pump.rate === '1/8' ? 'selected' : ''}>1/8 Note (Fast Pulse)</option></select>
            <span class="param-val">SYNC</span>
          </div>
        </div>
        <div style="font-size:11.5px;color:var(--text-1);">
          PUMP ducks <b>SYN + SUB + 303</b> in tight lock with the internal BPM clock while leaving the <b>12-Voice Drums</b> completely untouched — zero external trigger routing required! Press <b>▶ Play</b> and hold a chord to hear it breathe.
        </div>
      </div>
    `;

    container.querySelectorAll('[data-fx-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.fxMove);
        const dir = Number(btn.dataset.dir);
        const next = idx + dir;
        if (next < 0 || next >= p.fxRack.length) return;
        const [item] = p.fxRack.splice(idx, 1);
        p.fxRack.splice(next, 0, item);
        this.app.audio.rebuildFxChain();
        this._renderFxSection(container);
        this.app.toast(`Moved ${item.name} to Slot ${next + 1}`);
      });
    });

    container.querySelectorAll('[data-fx-idx]').forEach((el) => {
      const ev = el.type === 'range' ? 'input' : 'change';
      el.addEventListener(ev, () => {
        const idx = Number(el.dataset.fxIdx);
        const fp = el.dataset.fp;
        if (fp === 'enabled') {
          p.fxRack[idx].enabled = el.checked;
          el.closest('.fx-slot').classList.toggle('enabled', el.checked);
        } else {
          p.fxRack[idx][fp] = Number(el.value) / 100;
          el.nextElementSibling.textContent = fp === 'mix' ? `${el.value}%` : el.value;
        }
        this.app.audio.updateFxParams();
        this.app.notifyPatchChanged('fx');
      });
    });

    container.querySelector('#pump-en').addEventListener('change', (e) => { p.pump.enabled = e.target.checked; this.app.notifyPatchChanged('pump'); });
    container.querySelector('#pump-depth').addEventListener('input', (e) => { p.pump.depth = Number(e.target.value) / 100; e.target.nextElementSibling.textContent = `${e.target.value}%`; this.app.notifyPatchChanged('pump'); });
    container.querySelector('#pump-rate').addEventListener('change', (e) => { p.pump.rate = e.target.value; this.app.notifyPatchChanged('pump'); });
  }

  _renderPerformanceSection(container) {
    const perf = this.app.audio.patch.performance;
    container.innerHTML = `
      <div class="param-row"><label>SEL Scale Lock</label>
        <select id="perf-scale">${Object.keys(SCALES).map((s) => `<option value="${s}" ${perf.scale === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <span class="param-val">SEL</span>
      </div>
      <div class="param-row"><label>Scale Root</label>
        <select id="perf-root">${NOTE_NAMES.map((n, i) => `<option value="${i}" ${perf.root === i ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <span class="param-val">ROOT</span>
      </div>
      <div class="param-row"><label>One-Finger Chord</label>
        <select id="perf-chord">${Object.keys(CHORD_MODES).map((c) => `<option value="${c}" ${perf.chordMode === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
        <span class="param-val">CHORD</span>
      </div>
      <div class="param-row"><label>Arpeggiator</label>
        <select id="perf-arp">${ARP_MODES.map((a) => `<option value="${a}" ${perf.arpMode === a ? 'selected' : ''}>${a}</option>`).join('')}</select>
        <span class="param-val">ARP</span>
      </div>
      <div class="param-row"><label>Arp Rate / Oct</label>
        <div style="display:flex;gap:6px;">
          <select id="perf-arp-rate"><option value="1/16" ${perf.arpRate === '1/16' ? 'selected' : ''}>1/16</option><option value="1/8" ${perf.arpRate === '1/8' ? 'selected' : ''}>1/8</option></select>
          <select id="perf-arp-oct"><option value="1" ${perf.arpOctaves === 1 ? 'selected' : ''}>1 Oct</option><option value="2" ${perf.arpOctaves === 2 ? 'selected' : ''}>2 Oct</option><option value="3" ${perf.arpOctaves === 3 ? 'selected' : ''}>3 Oct</option></select>
        </div>
        <span class="param-val">SYNC</span>
      </div>
      <div class="param-row"><label>Global Voicing</label>
        <select id="perf-voice">${['Poly', 'Mono', 'Legato'].map((v) => `<option value="${v}" ${perf.voicingMode === v ? 'selected' : ''}>${v}</option>`).join('')}</select>
        <span class="param-val">GLO</span>
      </div>
      <div class="param-row"><label>Glide / Porta</label>
        <input id="perf-glide" type="range" min="0" max="0.4" step="0.005" value="${perf.glide}"/>
        <span class="param-val">${Math.round(perf.glide * 1000)}ms</span>
      </div>
    `;

    const bind = (id, prop, isNum = false) => {
      const el = container.querySelector(id);
      el.addEventListener(el.type === 'range' ? 'input' : 'change', () => {
        perf[prop] = isNum ? Number(el.value) : el.value;
        if (el.type === 'range') el.nextElementSibling.textContent = `${Math.round(perf[prop] * 1000)}ms`;
        this.app.hardware.renderKeyboard();
        this.app.hardware.updateOled();
        this.app.notifyPatchChanged('perf');
      });
    };
    bind('#perf-scale', 'scale');
    bind('#perf-root', 'root', true);
    bind('#perf-chord', 'chordMode');
    bind('#perf-arp', 'arpMode');
    bind('#perf-arp-rate', 'arpRate');
    bind('#perf-arp-oct', 'arpOctaves', true);
    bind('#perf-voice', 'voicingMode');
    bind('#perf-glide', 'glide', true);
  }

  // =========================================================================
  // 3. GROOVEBOX TAB (12-VOICE DRUMS, 8x64 X0X, 8-LANE MOTION, SONG MODE, MIXER)
  // =========================================================================
  renderGroovebox() {
    const root = document.getElementById('groovebox-root');
    if (!root) return;
    const d = this.app.drums;
    const pat = d.getActivePattern();
    const selVoice = d.voices[this.selectedDrumVoice];
    const inspTrack = pat.tracks[this.selectedStepInspector.trackIdx] || pat.tracks[0];
    const inspStep = inspTrack.steps[this.selectedStepInspector.stepIdx] || inspTrack.steps[0];

    root.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <!-- 12-Voice Drum Synth -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🥁 12-Voice SHRUB Drum Synth <span class="hw-kbd">SEQ + HOME</span></h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn-amber" id="btn-rand-kit">🎲 Randomize Pattern (SEL + Enc)</button>
            </div>
          </div>
          <div class="drum-pads" id="drum-pads-grid">
            ${d.voices
              .map(
                (v) => `
              <button class="drum-pad ${v.id === this.selectedDrumVoice ? 'selected' : ''}" data-drum-pad="${v.id}">
                <span class="pad-num">${v.short} • M${v.modelIndex + 1}</span>
                <span class="pad-name">${v.name}</span>
              </button>`
              )
              .join('')}
          </div>

          <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:10px;display:grid;grid-template-columns:220px 1fr;gap:12px;align-items:center;">
            <div>
              <div style="font-weight:700;color:var(--amber);margin-bottom:6px;">Voice: ${selVoice.name} (5 Models)</div>
              <select id="drum-model-select" style="width:100%;margin-bottom:6px;">
                ${selVoice.models.map((mName, mi) => `<option value="${mi}" ${selVoice.modelIndex === mi ? 'selected' : ''}>Model ${mi + 1}: ${mName}</option>`).join('')}
              </select>
              <button class="btn-cyan" id="btn-hit-selected-drum" style="width:100%;">▶ Trigger ${selVoice.name}</button>
            </div>
            <div class="grid-2">
              <div class="param-row"><label>K1 Pitch</label><input type="range" min="0" max="100" value="${selVoice.pitch}" data-dp="pitch"/><span class="param-val">${selVoice.pitch}</span></div>
              <div class="param-row"><label>K2 Decay</label><input type="range" min="5" max="100" value="${selVoice.decay}" data-dp="decay"/><span class="param-val">${selVoice.decay}</span></div>
              <div class="param-row"><label>K3 Tone/FM</label><input type="range" min="0" max="100" value="${selVoice.tone}" data-dp="tone"/><span class="param-val">${selVoice.tone}</span></div>
              <div class="param-row"><label>K4 Drive</label><input type="range" min="0" max="100" value="${selVoice.drive}" data-dp="drive"/><span class="param-val">${selVoice.drive}</span></div>
            </div>
          </div>
        </div>

        <!-- 8x64 X0X Drum Sequencer + Song Mode -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🎛 8×64 X0X Drum Sequencer &amp; Song Mode</h3>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span>Pattern:</span>
              ${['A', 'B', 'C', 'D'].map((pid) => `<button class="btn-sm ${d.activePatternId === pid ? 'btn-cyan' : ''}" data-pat-btn="${pid}">${pid}</button>`).join('')}
              <select id="x0x-len-select" title="Pattern Step Length (up to 64)">
                ${[16, 32, 48, 64].map((len) => `<option value="${len}" ${pat.length === len ? 'selected' : ''}>${len} Steps</option>`).join('')}
              </select>
              <span>Page:</span>
              ${[0, 1, 2, 3].map((pg) => `<button class="btn-sm ${this.x0xPage === pg ? 'btn-amber' : ''}" data-x0x-page="${pg}" ${pg * 16 >= pat.length ? 'disabled' : ''}>${pg * 16 + 1}–${(pg + 1) * 16}</button>`).join('')}
              <label class="checkbox-inline"><input type="checkbox" id="chk-song-mode" ${d.songMode ? 'checked' : ''}/> Song Mode</label>
              <input type="text" id="song-chain-input" value="${d.songChain.join(',')}" style="width:82px;" title="Pattern Chain e.g. A,A,B,C" />
            </div>
          </div>

          <div class="x0x-grid" id="x0x-grid-rows"></div>

          <!-- Per-Step Parameter Lock / Probability / Accent Inspector -->
          <div style="margin-top:10px;background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px 10px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <strong style="color:var(--cyan);font-size:11px;">Step P-Lock Inspector (${d.voices[inspTrack.voiceId].name} • Step ${this.selectedStepInspector.stepIdx + 1}):</strong>
            <label class="checkbox-inline"><input type="checkbox" id="insp-accent" ${inspStep.accent ? 'checked' : ''}/> Accent</label>
            <label class="checkbox-inline">Prob <input type="range" id="insp-prob" min="10" max="100" step="5" value="${inspStep.prob}" style="width:85px;"/> <span id="insp-prob-val">${inspStep.prob}%</span></label>
            <label class="checkbox-inline">Pitch Lock <input type="range" id="insp-pitch" min="-12" max="12" value="${inspStep.pLockPitch}" style="width:85px;"/> <span id="insp-pitch-val">${inspStep.pLockPitch}st</span></label>
            <label class="checkbox-inline">Decay Lock <input type="range" id="insp-decay" min="-30" max="40" value="${inspStep.pLockDecay}" style="width:85px;"/> <span id="insp-decay-val">${inspStep.pLockDecay}</span></label>
          </div>
        </div>

        <!-- 8-Lane Motion Sequencer & Gain-Staging Mixer -->
        <div class="grid-2">
          <div class="card">
            <div class="card-header"><h3 class="card-title">📈 8-Lane Motion Sequencer</h3><span class="hw-kbd">SEQ</span></div>
            <div id="motion-lanes-container"></div>
          </div>
          <div class="card">
            <div class="card-header"><h3 class="card-title">🎚 Gain-Staging Mixer (FM-1: Tap GLO 1x)</h3><span class="hw-kbd">GLOBAL</span></div>
            <div id="groovebox-mixer-slot"></div>
          </div>
        </div>
      </div>
    `;

    // Bind Drum Pads
    root.querySelectorAll('[data-drum-pad]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const vid = Number(btn.dataset.drumPad);
        this.selectedDrumVoice = vid;
        d.triggerDrum(vid);
        this.renderGroovebox();
      });
    });

    root.querySelector('#btn-hit-selected-drum').addEventListener('click', () => d.triggerDrum(this.selectedDrumVoice));
    root.querySelector('#btn-rand-kit').addEventListener('click', () => {
      d.randomizePattern();
      this.renderGroovebox();
      this.app.toast(`Randomized Pattern ${d.activePatternId}`);
    });
    root.querySelector('#drum-model-select').addEventListener('change', (e) => {
      selVoice.modelIndex = Number(e.target.value);
      d.triggerDrum(this.selectedDrumVoice);
      this.renderGroovebox();
    });
    root.querySelectorAll('[data-dp]').forEach((el) => {
      el.addEventListener('input', () => {
        selVoice[el.dataset.dp] = Number(el.value);
        el.nextElementSibling.textContent = el.value;
      });
    });

    // Pattern / Page / Song controls
    root.querySelectorAll('[data-pat-btn]').forEach((b) => {
      b.addEventListener('click', () => { d.activePatternId = b.dataset.patBtn; this.x0xPage = 0; this.renderGroovebox(); });
    });
    root.querySelector('#x0x-len-select').addEventListener('change', (e) => {
      pat.length = Number(e.target.value);
      if (this.x0xPage * 16 >= pat.length) this.x0xPage = 0;
      this.renderGroovebox();
    });
    root.querySelectorAll('[data-x0x-page]').forEach((b) => {
      b.addEventListener('click', () => { this.x0xPage = Number(b.dataset.x0xPage); this.renderGroovebox(); });
    });
    root.querySelector('#chk-song-mode').addEventListener('change', (e) => { d.songMode = e.target.checked; });
    root.querySelector('#song-chain-input').addEventListener('change', (e) => {
      const chain = e.target.value.toUpperCase().split(',').map((s) => s.trim()).filter((s) => ['A', 'B', 'C', 'D'].includes(s));
      if (chain.length) d.songChain = chain;
    });

    // Build 8x16 page of X0X grid
    const gridEl = root.querySelector('#x0x-grid-rows');
    const offset = this.x0xPage * 16;
    pat.tracks.forEach((track, tIdx) => {
      const v = d.voices[track.voiceId];
      const row = document.createElement('div');
      row.className = 'x0x-row';
      row.innerHTML = `
        <button class="btn-sm" style="text-align:left;padding:4px 6px;font-size:11px;${track.muted ? 'opacity:0.45;' : ''}" data-trig-track="${track.voiceId}">${v.short} ${v.name}</button>
        <button class="btn-sm" style="padding:4px;font-size:10px;${track.muted ? 'border-color:var(--red);color:var(--red);' : ''}" data-mute-track="${tIdx}">${track.muted ? 'MUTE' : 'ON'}</button>
      `;
      row.querySelector('[data-trig-track]').addEventListener('click', () => d.triggerDrum(track.voiceId));
      row.querySelector('[data-mute-track]').addEventListener('click', () => {
        track.muted = !track.muted;
        this.renderGroovebox();
      });

      for (let s = 0; s < 16; s++) {
        const absStep = offset + s;
        const st = track.steps[absStep];
        const btn = document.createElement('button');
        btn.className = `x0x-step${s % 4 === 0 ? ' beat-start' : ''}${st.on ? ' on' : ''}${st.on && st.accent ? ' accent' : ''}`;
        btn.dataset.x0xStep = String(absStep);
        btn.textContent = st.on ? (st.prob < 100 ? `${st.prob}%` : st.accent ? '!' : '●') : String(absStep + 1);
        btn.addEventListener('click', () => {
          st.on = !st.on;
          this.selectedStepInspector = { trackIdx: tIdx, stepIdx: absStep };
          this.renderGroovebox();
        });
        row.appendChild(btn);
      }
      gridEl.appendChild(row);
    });

    // Bind Step Inspector
    root.querySelector('#insp-accent').addEventListener('change', (e) => { inspStep.accent = e.target.checked; this.renderGroovebox(); });
    root.querySelector('#insp-prob').addEventListener('input', (e) => { inspStep.prob = Number(e.target.value); root.querySelector('#insp-prob-val').textContent = `${inspStep.prob}%`; });
    root.querySelector('#insp-pitch').addEventListener('input', (e) => { inspStep.pLockPitch = Number(e.target.value); root.querySelector('#insp-pitch-val').textContent = `${inspStep.pLockPitch}st`; });
    root.querySelector('#insp-decay').addEventListener('input', (e) => { inspStep.pLockDecay = Number(e.target.value); root.querySelector('#insp-decay-val').textContent = `${inspStep.pLockDecay}`; });

    // Motion Lanes
    const motionEl = root.querySelector('#motion-lanes-container');
    motionEl.innerHTML = pat.motionLanes
      .map(
        (lane, li) => `
      <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:7px 9px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <label class="checkbox-inline" style="font-weight:700;color:${lane.enabled ? 'var(--cyan)' : 'var(--text-1)'};">
          <input type="checkbox" data-motion-en="${li}" ${lane.enabled ? 'checked' : ''}/> ${lane.name}
        </label>
        <div style="display:flex;gap:3px;align-items:flex-end;height:22px;">
          ${lane.values
            .map((v) => {
              const h = lane.target === 'note' ? (v > 0 ? 18 : 3) : Math.max(3, Math.round((v + 1) * 10));
              return `<span style="width:7px;height:${h}px;background:${lane.enabled ? 'var(--cyan)' : 'var(--border-hi)'};border-radius:2px;display:inline-block;"></span>`;
            })
            .join('')}
        </div>
        <button class="btn-sm" data-motion-rand="${li}" style="font-size:10px;padding:2px 6px;">Random</button>
      </div>`
      )
      .join('');

    motionEl.querySelectorAll('[data-motion-en]').forEach((chk) => {
      chk.addEventListener('change', () => {
        pat.motionLanes[Number(chk.dataset.motionEn)].enabled = chk.checked;
        this.renderGroovebox();
      });
    });
    motionEl.querySelectorAll('[data-motion-rand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lane = pat.motionLanes[Number(btn.dataset.motionRand)];
        if (lane.target === 'note') {
          const scale = [48, 51, 53, 55, 58, 60, 0, 0];
          lane.values = lane.values.map(() => scale[Math.floor(Math.random() * scale.length)]);
        } else {
          lane.values = lane.values.map(() => Number((Math.random() * 1.4 - 0.5).toFixed(2)));
        }
        lane.enabled = true;
        this.renderGroovebox();
      });
    });

    // Mixer
    this._renderMixerSection(root.querySelector('#groovebox-mixer-slot'));
  }

  _renderMixerSection(container) {
    const m = this.app.audio.patch.mixer;
    container.innerHTML = `
      <div class="param-row"><label>K1: SYN Bus</label><input id="mix-syn" type="range" min="0" max="100" value="${Math.round(m.syn * 100)}"/><span class="param-val">${Math.round(m.syn * 100)}%</span></div>
      <div class="param-row"><label>K2: SUB Bus</label><input id="mix-sub" type="range" min="0" max="100" value="${Math.round(m.sub * 100)}"/><span class="param-val">${Math.round(m.sub * 100)}%</span></div>
      <div class="param-row"><label>K3: 303 BASS</label><input id="mix-303" type="range" min="0" max="100" value="${Math.round(m.bass303 * 100)}"/><span class="param-val">${Math.round(m.bass303 * 100)}%</span></div>
      <div class="param-row"><label>K4: DRUMS</label><input id="mix-drums" type="range" min="0" max="100" value="${Math.round(m.drums * 100)}"/><span class="param-val">${Math.round(m.drums * 100)}%</span></div>
      <div class="param-row"><label>Master Out</label><input id="mix-master" type="range" min="0" max="100" value="${Math.round(m.master * 100)}"/><span class="param-val">${Math.round(m.master * 100)}%</span></div>
      <div style="font-size:11px;color:var(--text-2);margin-top:6px;">
        <b>Gain-Staging Tip:</b> Keep Drums at ~85%, 303 Bass at ~70–75%, Sub at ~60%, and Synth at ~75% so PUMP sidechain + Compressor/EQ stay punchy without clipping the FM-1 headphone DAC.
      </div>
    `;
    const wire = (id, key) => {
      const el = container.querySelector(id);
      el.addEventListener('input', () => {
        m[key] = Number(el.value) / 100;
        el.nextElementSibling.textContent = `${el.value}%`;
        this.app.audio.updateMixer();
        this.app.hardware.updateOled();
      });
    };
    wire('#mix-syn', 'syn');
    wire('#mix-sub', 'sub');
    wire('#mix-303', 'bass303');
    wire('#mix-drums', 'drums');
    wire('#mix-master', 'master');
  }

  _renderEcosystemLab(host) {
    host.innerHTML = `
      <div class="card-header">
        <h3 class="card-title">🌐 Ecosystem, Preset Import/Export &amp; MIDI CC Lab</h3>
        <span class="tag-cyan">USB-C • USB Host • BLE MIDI • MPE</span>
      </div>
      <div class="grid-2">
        <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:10px;">
          <strong style="color:var(--cyan);display:block;margin-bottom:6px;">SHRUB Web Editor, VST3 &amp; Serum 1 .fxp Workflow</strong>
          <ol style="margin:0;padding-left:18px;font-size:11.5px;color:var(--text-1);display:flex;flex-direction:column;gap:5px;">
            <li>Connect FM-1 over USB-C and open the <b>SHRUB Web Editor</b> (Chrome/Edge) or DAW <b>VST3</b> plugin.</li>
            <li>Drag-and-drop compatible <b>Serum 1 (.fxp)</b> presets — SHRUB maps OSC A/B, Filter, LFO 1–4, Mod Matrix, and FX automatically.</li>
            <li>Custom wavetables should be <b>2048 samples per frame (.wav)</b>; trim frame counts if needed to fit flash memory.</li>
            <li>For <b>USB Host mode</b>, connect a <i>powered</i> USB-C OTG hub to plug external class-compliant MIDI keyboards directly into the FM-1.</li>
            <li>On <b>iPad Mini</b>: open this studio over Wi-Fi in Safari (Web Audio Sim) or in a Web MIDI-enabled browser (e.g., WebMIDI Browser) for USB-C / Bluetooth MIDI!</li>
          </ol>
          <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn-cyan" id="btn-export-patch">⬇ Export Studio Patch (.json)</button>
            <button class="btn-sm" id="btn-test-cc74">Send Test CC74 (Cutoff)</button>
            <button class="btn-sm" id="btn-test-cc71">Send Test CC71 (Res)</button>
          </div>
        </div>

        <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:10px;">
          <strong style="color:var(--amber);display:block;margin-bottom:6px;">SHRUB Standard MIDI CC &amp; MPE Reference</strong>
          <table class="mod-table">
            <thead><tr><th>CC / Msg</th><th>SHRUB Target</th><th>Notes</th></tr></thead>
            <tbody>
              <tr><td>CC 1</td><td>Mod Wheel</td><td>Assignable in 16-Slot Mod Matrix</td></tr>
              <tr><td>CC 74</td><td>Filter Cutoff / MPE Slide</td><td>Per-note Y-axis in MPE mode</td></tr>
              <tr><td>CC 71</td><td>Filter Resonance</td><td>Shared stereo filter Q</td></tr>
              <tr><td>CC 73 / 72</td><td>ENV 1 Attack / Release</td><td>Live performance shaping</td></tr>
              <tr><td>CC 91 / 93</td><td>Reverb / Chorus Mix</td><td>7-slot FX wet depth</td></tr>
              <tr><td>0xF8 / FA / FC</td><td>MIDI Clock (24 PPQN)</td><td>Syncs Arp, 303, Motion &amp; X0X</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    host.querySelector('#btn-export-patch').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(this.app.audio.patch, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.app.audio.patch.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.app.toast('Exported SHRUB Studio patch JSON');
    });

    host.querySelector('#btn-test-cc74').addEventListener('click', () => {
      this.app.midi.sendCC(74, 96);
      this.app.updateMidiMonitor(`${MidiManager.formatCCName(74)} = 96`, null);
      this.app.toast('Sent CC74 (Cutoff = 96) to MIDI Output');
    });

    host.querySelector('#btn-test-cc71').addEventListener('click', () => {
      this.app.midi.sendCC(71, 80);
      this.app.updateMidiMonitor(`${MidiManager.formatCCName(71)} = 80`, null);
      this.app.toast('Sent CC71 (Resonance = 80) to MIDI Output');
    });
  }
}
