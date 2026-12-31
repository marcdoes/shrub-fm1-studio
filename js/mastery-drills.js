/**
 * Genre Mastery Tracks (Synthwave, Ambient, Funk & Acid),
 * Real-Time MIDI Note + Timing Grader, Build-This-Patch Verifier, & localStorage Progress Tracker.
 */

import { midiToName } from './audio-engine.js';
import { CURRICULUM_MODULES, PATCH_CHALLENGES } from './curriculum-data.js';

const STORAGE_KEY = 'shrub_fm1_studio_progress_v1';

export class ProgressStore {
  constructor() {
    this.data = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      checks: {},
      genres: {},
      challenges: {},
      drillBest: {},
    };
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (_) {}
  }

  isCheckDone(id) { return Boolean(this.data.checks[id]); }
  setCheckDone(id, val) { this.data.checks[id] = Boolean(val); this._save(); }

  isGenreDone(id) { return Boolean(this.data.genres[id]); }
  setGenreDone(id, val) { this.data.genres[id] = Boolean(val); this._save(); }

  isChallengeDone(id) { return Boolean(this.data.challenges[id]); }
  setChallengeDone(id, val) { this.data.challenges[id] = Boolean(val); this._save(); }

  recordDrillScore(id, scorePct) {
    const prev = this.data.drillBest[id] || 0;
    if (scorePct > prev) {
      this.data.drillBest[id] = Math.round(scorePct);
      this._save();
    }
  }

  getDrillBest(id) { return this.data.drillBest[id] || 0; }

  getSummary() {
    const totalChecks = CURRICULUM_MODULES.reduce((acc, m) => acc + m.checklist.length, 0);
    const doneChecks = Object.values(this.data.checks).filter(Boolean).length;
    const totalGenres = GENRE_TRACKS.length;
    const doneGenres = Object.values(this.data.genres).filter(Boolean).length;
    const totalChallenges = PATCH_CHALLENGES.length;
    const doneChallenges = Object.values(this.data.challenges).filter(Boolean).length;
    const totalAll = totalChecks + totalGenres + totalChallenges;
    const doneAll = doneChecks + doneGenres + doneChallenges;
    return {
      totalChecks, doneChecks,
      totalGenres, doneGenres,
      totalChallenges, doneChallenges,
      overallPct: totalAll ? Math.round((doneAll / totalAll) * 100) : 0,
    };
  }

  reset() {
    this.data = { checks: {}, genres: {}, challenges: {}, drillBest: {} };
    this._save();
  }
}

export const GENRE_TRACKS = [
  {
    id: 'synthwave',
    title: 'Synthwave: Outrun 1984',
    tag: '112 BPM • A Minor • PUMP + Gated Snare',
    preset: 'genre_synthwave',
    bpm: 112,
    theoryTitle: 'i – VI – III – VII Progression & Rolling 8th-Note Octave Bass',
    theoryDesc:
      'Classic Synthwave uses natural minor triads with smooth voice-leading inversions on your 27 keys: keep common tones close (Am → F/A → C/G → G) while the 303/Sub drives a rolling 8th-note octave bassline under PUMP 1/4 sidechain ducking.',
    chords: [
      { label: 'i (Am)', notes: [57, 60, 64] },
      { label: 'VI (F/A inv)', notes: [57, 60, 65] },
      { label: 'III (C/G inv)', notes: [55, 60, 64] },
      { label: 'VII (G)', notes: [55, 59, 62] },
    ],
    shrubRecipe: [
      'OSC A: 7-voice detuned Analog Saw (32% detune) + DRAFT mode ON for smooth 3-note chords.',
      'FX Rack: Chorus (45%) + Plate Reverb (40%) + Compressor/EQ.',
      'PUMP Sidechain: Enabled at 68% Depth, 1/4 Note rate.',
      'Drums (SEQ+HOME): 4-on-the-floor Kick 1 (steps 1, 5, 9, 13) + FM Snare Model 1 (80s Gated) on steps 5 & 13.',
      '303 Lane (SEQ+GLO): Rolling 8th-note A1 / A2 octave pulse (steps 1, 3, 5, 7, 9, 11, 13, 15).',
    ],
    configureSequencer(drums, audio) {
      drums.setBpm(112);
      const pat = drums.getActivePattern();
      pat.length = 16;
      pat.tracks.forEach((t) => t.steps.forEach((s) => { s.on = false; s.accent = false; s.prob = 100; }));
      // 4-on-the-floor Kick + Gated 80s Snare + 8th Hats
      drums.voices[2].modelIndex = 0; // 80s Gated Snare
      drums.voices[2].decay = 62;
      [0, 4, 8, 12].forEach((i) => { pat.tracks[0].steps[i].on = true; pat.tracks[0].steps[i].accent = true; });
      [4, 12].forEach((i) => { pat.tracks[1].steps[i].on = true; pat.tracks[1].steps[i].accent = true; });
      [0, 2, 4, 6, 8, 10, 12, 14].forEach((i) => { pat.tracks[3].steps[i].on = true; });
      pat.tracks[5].steps[14].on = true;
      pat.tracks[5].steps[15].on = true;
      // Rolling 8th-note A minor octave bass on 303
      const octBass = [33, 0, 45, 0, 33, 0, 45, 0, 41, 0, 53, 0, 43, 0, 55, 0];
      pat.acid303 = octBass.map((n, i) => ({ on: n > 0, note: n || 33, accent: i % 4 === 0, slide: false }));
      audio.patch.acid303.enabled = true;
      audio.patch.acid303.cutoff = 620;
      audio.patch.acid303.res = 6;
      const chorus = audio.patch.fxRack.find((f) => f.id === 'chorus');
      const rev = audio.patch.fxRack.find((f) => f.id === 'reverb');
      if (chorus) { chorus.enabled = true; chorus.mix = 0.45; }
      if (rev) { rev.enabled = true; rev.mix = 0.42; }
      audio.updateFxParams();
    },
  },
  {
    id: 'ambient',
    title: 'Ambient: Shortwave Horizon',
    tag: '76 BPM • F Lydian • RADIO + Chaos + Sparse Prob Drums',
    preset: 'genre_ambient',
    bpm: 76,
    theoryTitle: 'Sus2 / Sus4 Chords & Open 5ths (Ambiguous Floating Harmony)',
    theoryDesc:
      'Replace standard major/minor 3rds with 2nds (sus2), 4ths (sus4), and open 5ths so chords float effortlessly without pulling harshly to a cadence. Pair with F Lydian’s raised 4th (B natural) for cinema-grade shimmer.',
    chords: [
      { label: 'Fsus2', notes: [53, 55, 60] },
      { label: 'C5 (Open 5th)', notes: [48, 55, 60] },
      { label: 'Gsus4', notes: [55, 60, 62] },
      { label: 'Fmaj7#11', notes: [53, 60, 64, 71] },
    ],
    shrubRecipe: [
      'OSC A (Formant Choir) + OSC B (Glass Bells, +1 Oct) with DRAFT mode ON.',
      'Noise Generator: RADIO color at 24% level for drifting shortwave texture.',
      'Mod Matrix: LFO 1 → WT Pos, CHAOS 1 → Filter Cutoff, CHAOS 2 → OSC A Warp.',
      'ENV 1: Slow Attack (850ms) and Long Release (2.6s) through lush Delay + Reverb.',
      'Drums: Sparse probabilistic hits (40–65% probability) on FM Metal Perc, Rimshot, and soft Open Hat.',
    ],
    configureSequencer(drums, audio) {
      drums.setBpm(76);
      const pat = drums.getActivePattern();
      pat.length = 32;
      pat.tracks.forEach((t) => t.steps.forEach((s) => { s.on = false; s.accent = false; s.prob = 100; }));
      // Probabilistic sparse ambient textures
      [0, 14, 22].forEach((i) => { pat.tracks[0].steps[i].on = true; pat.tracks[0].steps[i].prob = 55; });
      [3, 11, 19, 27].forEach((i) => { pat.tracks[6].steps[i].on = true; pat.tracks[6].steps[i].prob = 50; pat.tracks[6].steps[i].pLockPitch = (i % 5) - 2; });
      [6, 17, 29].forEach((i) => { pat.tracks[7].steps[i].on = true; pat.tracks[7].steps[i].prob = 60; });
      [8, 24].forEach((i) => { pat.tracks[4].steps[i].on = true; pat.tracks[4].steps[i].prob = 45; });
      audio.patch.acid303.enabled = false;
      const dly = audio.patch.fxRack.find((f) => f.id === 'delay');
      const rev = audio.patch.fxRack.find((f) => f.id === 'reverb');
      if (dly) { dly.enabled = true; dly.mix = 0.45; dly.param2 = 0.58; }
      if (rev) { rev.enabled = true; rev.mix = 0.62; }
      audio.updateFxParams();
    },
  },
  {
    id: 'funk',
    title: 'Funk & Acid: Pocket 303',
    tag: '106 BPM • D Mixolydian / Min Pent • 303 + Syncopated Breakbeat',
    preset: 'genre_funk',
    bpm: 106,
    theoryTitle: 'Minor Pentatonic + Mixolydian + Chromatic Passing Tones ("The One")',
    theoryDesc:
      'Funk lives on 16th-note syncopation anchored hard onto Beat 1 ("The One"). Combine D Minor Pentatonic (D–F–G–A–C) with the Mixolydian major 3rd (F#) via chromatic passing tones (F → F# → G) and snappy Acid Ladder filter plucks.',
    chords: [
      { label: 'D9 (Funk Stab)', notes: [50, 54, 57, 60, 64] },
      { label: 'G7 (IV7)', notes: [55, 59, 62, 65] },
      { label: 'Chromatic Walk (F-F#-G)', notes: [53, 54, 55] },
      { label: 'D Min Pent Riff', notes: [50, 53, 55, 57, 60] },
    ],
    shrubRecipe: [
      'OSC A: Acid Pulse with PWM Warp (52%) + Mono Voicing + fast 35ms Glide.',
      'Filter: Acid Ladder (Res 8.5, Drive 44%) with ultra-snappy ENV 2 Decay (140ms).',
      '303 Acid Lane (SEQ+GLO): Syncopated D Mixolydian acid bass with Slides (steps 4, 10, 15) & Accents (steps 1, 7, 11).',
      'Drums: Funk breakbeat — Kick on 1, "e" of 2, and "a" of 3; crisp snare on 2 & 4 with ghost hits on 16ths.',
    ],
    configureSequencer(drums, audio) {
      drums.setBpm(106);
      const pat = drums.getActivePattern();
      pat.length = 16;
      pat.tracks.forEach((t) => t.steps.forEach((s) => { s.on = false; s.accent = false; s.prob = 100; }));
      // Funk breakbeat
      drums.voices[2].modelIndex = 1; // Crisp FM Snare
      drums.voices[2].decay = 35;
      [0, 6, 10, 15].forEach((i) => { pat.tracks[0].steps[i].on = true; pat.tracks[0].steps[i].accent = i === 0 || i === 10; });
      [4, 12].forEach((i) => { pat.tracks[1].steps[i].on = true; pat.tracks[1].steps[i].accent = true; });
      [7, 9].forEach((i) => { pat.tracks[7].steps[i].on = true; pat.tracks[7].steps[i].prob = 85; }); // Rim ghost
      [0, 2, 3, 4, 6, 8, 10, 12, 14].forEach((i) => { pat.tracks[3].steps[i].on = true; });
      pat.tracks[4].steps[14].on = true; // Open hat pickup
      // D Mixolydian syncopated 303 acid groove
      const funk303 = [
        { on: true, note: 38, accent: true, slide: false },  // D2 (The One!)
        { on: false, note: 38, accent: false, slide: false },
        { on: true, note: 38, accent: false, slide: false },
        { on: true, note: 41, accent: false, slide: true },  // F2 slide
        { on: true, note: 42, accent: false, slide: false }, // F#2 chromatic!
        { on: false, note: 43, accent: false, slide: false },
        { on: true, note: 43, accent: true, slide: false },  // G2 accent
        { on: false, note: 45, accent: false, slide: false },
        { on: true, note: 38, accent: false, slide: false },
        { on: true, note: 48, accent: false, slide: true },  // C3 slide
        { on: true, note: 50, accent: true, slide: false },  // D3 octave pop
        { on: false, note: 45, accent: false, slide: false },
        { on: true, note: 45, accent: false, slide: false }, // A2
        { on: false, note: 43, accent: false, slide: false },
        { on: true, note: 43, accent: false, slide: true },  // G2 slide
        { on: true, note: 41, accent: false, slide: false }, // F2 pickup
      ];
      pat.acid303 = funk303;
      audio.patch.acid303.enabled = true;
      audio.patch.acid303.cutoff = 420;
      audio.patch.acid303.res = 16;
    },
  },
];

const TIMING_DRILLS = [
  {
    id: 'drill-funk-one',
    name: 'Funk: Locking onto "The One" (D Min Pent)',
    bpm: 100,
    allowedPitchClasses: [2, 5, 7, 9, 0], // D F G A C
    targetSteps: [0, 6, 10, 14], // Beat 1 + syncopated 16ths
    hint: 'Hit D, F, G, A, or C right on Step 1 (The One) and syncopated 16ths (Steps 7, 11, 15).',
  },
  {
    id: 'drill-synthwave',
    name: 'Synthwave: A Minor Triad & Octave Timing',
    bpm: 112,
    allowedPitchClasses: [9, 11, 0, 2, 4, 5, 7], // A Minor
    targetSteps: [0, 4, 8, 12],
    hint: 'Play A Minor notes cleanly on every quarter beat (Steps 1, 5, 9, 13) alongside the 4-on-the-floor kick.',
  },
  {
    id: 'drill-ambient',
    name: 'Ambient: F Lydian Open 5ths & Sus2',
    bpm: 76,
    allowedPitchClasses: [5, 7, 9, 11, 0, 2, 4], // F Lydian
    targetSteps: [0, 8],
    hint: 'Play spacious F Lydian intervals (F–C, F–G–C) on Beats 1 and 3.',
  },
];

export class MasteryAndDrillsUI {
  constructor(app) {
    this.app = app;
    this.activeDrill = TIMING_DRILLS[0];
    this.drillActive = false;
    this.drillStats = { hits: 0, perfect: 0, good: 0, inScale: 0, streak: 0, lastOffsetMs: 0, lastJudgment: 'Ready' };
  }

  renderGenres() {
    const root = document.getElementById('genres-root');
    if (!root) return;

    root.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">🎼 Genre Mastery Tracks — Keys + 303 + Drums + FX Full Arrangements</h2>
            <span class="tag-cyan">Music Theory on 27 Keys + Complete SHRUB Recipes</span>
          </div>
          <p style="margin:0;color:var(--text-1);">
            Load any genre arrangement below to configure the complete SHRUB synth patch, 303 acid bassline, 12-voice drum pattern, and FX chain at once. Click the chord voicings to highlight their exact keys in <span style="color:var(--lime);font-weight:700;">lime</span> on the 27-key FM-1 keyboard and hear them live.
          </p>
        </div>

        <div class="grid-3">
          ${GENRE_TRACKS.map((g) => {
            const done = this.app.progress.isGenreDone(g.id);
            return `
            <div class="card" style="display:flex;flex-direction:column;gap:10px;border-color:${done ? 'rgba(118,255,3,0.5)' : 'var(--border)'};">
              <div>
                <span class="tag-amber">${g.tag}</span>
                <h3 class="card-title" style="margin-top:6px;">${g.title}</h3>
              </div>

              <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:9px;">
                <div style="font-weight:700;color:var(--cyan);font-size:11.5px;margin-bottom:4px;">🎹 27-Key Theory: ${g.theoryTitle}</div>
                <p style="margin:0 0 8px 0;font-size:11.5px;color:var(--text-1);">${g.theoryDesc}</p>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  ${g.chords
                    .map(
                      (ch, ci) => `<button class="btn-sm btn-cyan" data-genre-chord="${g.id}:${ci}">${ch.label}</button>`
                    )
                    .join('')}
                </div>
              </div>

              <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:9px;flex:1;">
                <div style="font-weight:700;color:var(--lime);font-size:11.5px;margin-bottom:5px;">SHRUB Hardware &amp; Patch Recipe</div>
                <ul style="margin:0;padding-left:16px;font-size:11px;color:var(--text-1);display:flex;flex-direction:column;gap:4px;">
                  ${g.shrubRecipe.map((line) => `<li>${line}</li>`).join('')}
                </ul>
              </div>

              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn-primary" style="flex:1;" data-load-genre="${g.id}">▶ Load &amp; Play Arrangement</button>
                <button class="btn-sm ${done ? 'btn-amber' : ''}" data-complete-genre="${g.id}">${done ? '✓ Mastered' : 'Mark Complete'}</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;

    root.querySelectorAll('[data-load-genre]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = GENRE_TRACKS.find((x) => x.id === btn.dataset.loadGenre);
        if (!g) return;
        this.app.loadPreset(g.preset);
        g.configureSequencer(this.app.drums, this.app.audio);
        this.app.setBpm(g.bpm);
        this.app.labsUI.renderAll();
        this.app.hardware.renderKeyboard(g.chords[0].notes);
        if (!this.app.drums.isPlaying) this.app.toggleTransport();
        this.app.toast(`Loaded & playing: ${g.title}`);
      });
    });

    root.querySelectorAll('[data-genre-chord]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [gid, ciStr] = btn.dataset.genreChord.split(':');
        const g = GENRE_TRACKS.find((x) => x.id === gid);
        const chord = g?.chords[Number(ciStr)];
        if (!chord) return;
        this.app.hardware.renderKeyboard(chord.notes);
        this.app.auditionDemoNotes(chord.notes, 900);
        this.app.toast(`${chord.label}: ${chord.notes.map(midiToName).join(' – ')}`);
      });
    });

    root.querySelectorAll('[data-complete-genre]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gid = btn.dataset.completeGenre;
        this.app.progress.setGenreDone(gid, !this.app.progress.isGenreDone(gid));
        this.app.updateGlobalProgress();
        this.renderGenres();
      });
    });
  }

  renderDrills() {
    const root = document.getElementById('drills-root');
    if (!root) return;
    const summary = this.app.progress.getSummary();
    const p = this.app.audio.patch;

    // Auto-verify patch challenges live
    for (const ch of PATCH_CHALLENGES) {
      if (ch.checks.every((c) => c.test(p)) && !this.app.progress.isChallengeDone(ch.id)) {
        this.app.progress.setChallengeDone(ch.id, true);
        this.app.updateGlobalProgress();
        this.app.toast(`🏆 Challenge Mastered: ${ch.title}!`);
      }
    }

    const accPct = this.drillStats.hits
      ? Math.round(((this.drillStats.perfect + this.drillStats.good * 0.7) / this.drillStats.hits) * 100)
      : 0;
    const scalePct = this.drillStats.hits ? Math.round((this.drillStats.inScale / this.drillStats.hits) * 100) : 0;
    const needleLeft = Math.max(4, Math.min(96, 50 + (this.drillStats.lastOffsetMs / 100) * 45));

    root.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <!-- Progress Overview Dashboard -->
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">📊 SHRUB FM-1 Mastery Progress (Saved in localStorage)</h2>
            <button class="btn-sm" id="btn-reset-progress">Reset Progress</button>
          </div>
          <div class="grid-4">
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:10px;">
              <div style="font-size:11px;color:var(--text-2);">Overall Mastery</div>
              <div style="font-size:22px;font-weight:800;color:var(--lime);font-family:var(--font-mono);">${summary.overallPct}%</div>
            </div>
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:10px;">
              <div style="font-size:11px;color:var(--text-2);">FM-1 Hardware Checklists</div>
              <div style="font-size:22px;font-weight:800;color:var(--cyan);font-family:var(--font-mono);">${summary.doneChecks}/${summary.totalChecks}</div>
            </div>
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:10px;">
              <div style="font-size:11px;color:var(--text-2);">Genre Tracks Completed</div>
              <div style="font-size:22px;font-weight:800;color:var(--amber);font-family:var(--font-mono);">${summary.doneGenres}/${summary.totalGenres}</div>
            </div>
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:10px;">
              <div style="font-size:11px;color:var(--text-2);">Patch Challenges Mastered</div>
              <div style="font-size:22px;font-weight:800;color:var(--magenta);font-family:var(--font-mono);">${summary.doneChallenges}/${summary.totalChallenges}</div>
            </div>
          </div>
        </div>

        <!-- Real-Time MIDI Note + Timing Grader -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🎯 Real-Time MIDI Note &amp; Timing Grader (Synced to 12-Voice Drum Clock)</h3>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <select id="drill-select">
                ${TIMING_DRILLS.map((d) => `<option value="${d.id}" ${d.id === this.activeDrill.id ? 'selected' : ''}>${d.name} (Best: ${this.app.progress.getDrillBest(d.id)}%)</option>`).join('')}
              </select>
              <button class="btn-primary" id="btn-toggle-drill">${this.drillActive ? '⏹ Stop Drill' : '▶ Start Timing Drill'}</button>
            </div>
          </div>
          <p style="margin:0 0 10px 0;color:var(--text-1);">${this.activeDrill.hint}</p>

          <div style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--text-2);font-family:var(--font-mono);margin-bottom:3px;">
              <span>◀ EARLY (-100ms)</span>
              <span style="color:var(--lime);">PERFECT POCKET (±30ms)</span>
              <span>LATE (+100ms) ▶</span>
            </div>
            <div class="timing-meter">
              <div class="timing-zone"></div>
              <div class="timing-needle" id="drill-needle" style="left:${needleLeft}%;"></div>
            </div>
          </div>

          <div class="grid-4">
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px;">
              <div style="font-size:10px;color:var(--text-2);">Last Hit</div>
              <div id="drill-last-judge" style="font-size:15px;font-weight:800;color:var(--cyan);font-family:var(--font-mono);">${this.drillStats.lastJudgment}</div>
            </div>
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px;">
              <div style="font-size:10px;color:var(--text-2);">Timing Accuracy</div>
              <div id="drill-acc" style="font-size:15px;font-weight:800;color:var(--lime);font-family:var(--font-mono);">${accPct}% (${this.drillStats.hits} hits)</div>
            </div>
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px;">
              <div style="font-size:10px;color:var(--text-2);">Scale Pitch Accuracy</div>
              <div id="drill-scale-acc" style="font-size:15px;font-weight:800;color:var(--amber);font-family:var(--font-mono);">${scalePct}%</div>
            </div>
            <div style="background:var(--bg-2);border:1px solid var(--border);border-radius:6px;padding:8px;">
              <div style="font-size:10px;color:var(--text-2);">Pocket Streak</div>
              <div id="drill-streak" style="font-size:15px;font-weight:800;color:var(--magenta);font-family:var(--font-mono);">${this.drillStats.streak} 🔥</div>
            </div>
          </div>
        </div>

        <!-- "Build This Patch on SHRUB" Challenge Cards -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🏆 "Build This Patch on SHRUB" Challenge Cards (Live Parameter Verifier)</h3>
            <span class="tag-lime">Dial parameters in Synth &amp; FX Lab or FM-1 Knobs to pass!</span>
          </div>
          <div class="grid-2">
            ${PATCH_CHALLENGES.map((ch) => {
              const results = ch.checks.map((c) => ({ label: c.label, pass: c.test(p) }));
              const allPass = results.every((r) => r.pass);
              const saved = this.app.progress.isChallengeDone(ch.id);
              return `
              <div style="background:var(--bg-2);border:1px solid ${allPass || saved ? 'var(--lime)' : 'var(--border)'};border-radius:6px;padding:10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <strong style="color:var(--text-0);">${ch.title}</strong>
                  <span class="${allPass || saved ? 'tag-lime' : 'tag-amber'}">${allPass || saved ? '✓ MASTERED' : ch.difficulty}</span>
                </div>
                <div style="font-size:11px;color:var(--text-2);margin-bottom:8px;">${ch.goal}</div>
                <div style="display:flex;flex-direction:column;gap:4px;">
                  ${results
                    .map(
                      (r) => `<div style="font-size:11.5px;font-family:var(--font-mono);color:${r.pass ? 'var(--lime)' : 'var(--text-1)'};">${r.pass ? '☑' : '☐'} ${r.label}</div>`
                    )
                    .join('')}
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    root.querySelector('#drill-select').addEventListener('change', (e) => {
      this.activeDrill = TIMING_DRILLS.find((d) => d.id === e.target.value) || TIMING_DRILLS[0];
      this.drillStats = { hits: 0, perfect: 0, good: 0, inScale: 0, streak: 0, lastOffsetMs: 0, lastJudgment: 'Ready' };
      this.renderDrills();
    });

    root.querySelector('#btn-toggle-drill').addEventListener('click', () => {
      this.drillActive = !this.drillActive;
      if (this.drillActive) {
        this.drillStats = { hits: 0, perfect: 0, good: 0, inScale: 0, streak: 0, lastOffsetMs: 0, lastJudgment: 'Listening...' };
        this.app.setBpm(this.activeDrill.bpm);
        if (!this.app.drums.isPlaying) this.app.toggleTransport();
        this.app.toast(`Timing Drill started at ${this.activeDrill.bpm} BPM — play along on the 27 keys or FM-1!`);
      } else {
        if (this.app.drums.isPlaying) this.app.toggleTransport();
      }
      this.renderDrills();
    });

    root.querySelector('#btn-reset-progress').addEventListener('click', () => {
      this.app.progress.reset();
      this.app.updateGlobalProgress();
      this.app.labsUI.renderCurriculum();
      this.renderGenres();
      this.renderDrills();
      this.app.toast('Progress reset');
    });
  }

  /** Called by main.js on every Note-On (Web MIDI, computer keyboard, or iPad touch) */
  gradeIncomingNote(midiNote) {
    if (!this.drillActive || !this.app.drums.isPlaying) return;
    const now = performance.now();
    const stepMs = this.app.drums.stepDurationSec * 1000;
    const sinceLast = now - this.app.drums.lastStepWallTime;
    // Signed offset relative to nearest 16th-note grid tick
    let offsetMs = sinceLast;
    if (offsetMs > stepMs / 2) offsetMs -= stepMs;

    const absMs = Math.abs(offsetMs);
    const inScale = this.activeDrill.allowedPitchClasses.includes(midiNote % 12);

    this.drillStats.hits += 1;
    this.drillStats.lastOffsetMs = Math.max(-100, Math.min(100, offsetMs));
    if (inScale) this.drillStats.inScale += 1;

    let label = '';
    if (absMs <= 30) {
      this.drillStats.perfect += 1;
      this.drillStats.streak += 1;
      label = `PERFECT (${Math.round(offsetMs)}ms)`;
    } else if (absMs <= 65) {
      this.drillStats.good += 1;
      this.drillStats.streak += 1;
      label = `GOOD (${Math.round(offsetMs)}ms)`;
    } else {
      this.drillStats.streak = 0;
      label = `${offsetMs < 0 ? 'EARLY' : 'LATE'} (${Math.round(offsetMs)}ms)`;
    }
    if (!inScale) label += ' • Out of Scale';
    this.drillStats.lastJudgment = `${midiToName(midiNote)} ${label}`;

    const accPct = Math.round(((this.drillStats.perfect + this.drillStats.good * 0.7) / this.drillStats.hits) * 100);
    if (this.drillStats.hits >= 4) {
      this.app.progress.recordDrillScore(this.activeDrill.id, accPct);
    }

    // Fast DOM update without full re-render
    const needle = document.getElementById('drill-needle');
    const judge = document.getElementById('drill-last-judge');
    const accEl = document.getElementById('drill-acc');
    const scaleEl = document.getElementById('drill-scale-acc');
    const streakEl = document.getElementById('drill-streak');
    if (needle) needle.style.left = `${Math.max(4, Math.min(96, 50 + (this.drillStats.lastOffsetMs / 100) * 45))}%`;
    if (judge) judge.textContent = this.drillStats.lastJudgment;
    if (accEl) accEl.textContent = `${accPct}% (${this.drillStats.hits} hits)`;
    if (scaleEl) scaleEl.textContent = `${Math.round((this.drillStats.inScale / this.drillStats.hits) * 100)}%`;
    if (streakEl) streakEl.textContent = `${this.drillStats.streak} 🔥`;
  }
}
