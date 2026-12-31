/**
 * Complete 8-Module SHRUB Firmware Curriculum + Starter Presets + Challenge Cards
 */

export const CURRICULUM_MODULES = [
  {
    id: 'm1',
    num: '01',
    title: 'Dual Wavetable Oscillators & Warp Modes',
    subtitle: 'OSC A & B, WT POS, Unison 1–8, DRAFT & 22 REMAP Warps',
    hwButtons: ['EDIT', 'HOME'],
    hwKnobs: [1, 2, 3],
    summary:
      'SHRUB brings Steve Duda’s dual wavetable architecture to the M-VAVE FM-1. Master scanning Wavetable Position (WT POS), balancing Unison (up to 8 voices) against DRAFT 16-voice polyphony, and sculpting harmonics with Sync, Bend, PWM, FM from B, and all 22 REMAP warp curves.',
    keyConcepts: [
      {
        title: 'OSC A & OSC B Wavetable Scanning',
        body: 'Press <span class="hw-kbd">EDIT</span> and use the black keys to toggle between OSC A and OSC B. Turning <span class="hw-kbd">K1</span> sweeps <b>WT POS</b> smoothly across harmonic frames.',
      },
      {
        title: 'Unison (1–8 Voices) vs. DRAFT Polyphony',
        body: 'Each unison voice multiplies voice cost. With 8-voice unison, a 2-note interval already uses 16 voices and steals older notes. Enable <b>DRAFT</b> mode in <span class="hw-kbd">GLOBAL</span> to preserve up to 16-voice polyphony while auditioning big chords.',
      },
      {
        title: 'Classic Warps + 22 REMAP Algorithms',
        body: 'Turn <span class="hw-kbd">K2</span> (Warp) to drive Sync, Bend+/−, PWM, FM/AM/RM from OSC B, or any of SHRUB’s <b>22 REMAP</b> waveshaper transfer curves. Press <span class="hw-kbd">HOME</span> anytime to reset active warp variations.',
      },
    ],
    checklist: [
      { id: 'm1-1', text: 'Press <span class="hw-kbd">EDIT</span> → select OSC A and sweep <span class="hw-kbd">K1</span> (WT POS) from 0% to 100% while holding a chord.' },
      { id: 'm1-2', text: 'Raise Unison to <b>6–8 voices</b> and Detune to <b>30%</b>, then play a 4-note chord to hear voice stealing — toggle <b>DRAFT</b> mode to hear full polyphony return.' },
      { id: 'm1-3', text: 'Enable OSC B, set OSC A Warp to <b>FM (from B)</b>, and push <span class="hw-kbd">K2</span> to 45% for metallic FM textures.' },
      { id: 'm1-4', text: 'Audition at least 3 of SHRUB’s <b>22 REMAP</b> modes (try REMAP 02 Hard Fold and REMAP 07 Bit Quantize).' },
    ],
    labPreset: 'm1_warp_demo',
  },
  {
    id: 'm2',
    num: '02',
    title: 'Sub Oscillator, 6 Noise Colors & 303 Acid Engine',
    subtitle: 'Sub Bus, RADIO Noise Texture & Monophonic 303 Bassline',
    hwButtons: ['EDIT', 'SEQ+GLO'],
    hwKnobs: [1, 2, 3, 4],
    summary:
      'Anchor your low end with the dedicated Sub Oscillator, add character with SHRUB’s 6 Noise colors (including gritty RADIO interference), and unleash the built-in monophonic 303 Acid Bassline synth driven from the sub-oscillator engine.',
    keyConcepts: [
      {
        title: 'Dedicated Sub Oscillator',
        body: 'Routes cleanly to the <b>SUB</b> mixer bus (<span class="hw-kbd">GLO</span> → <span class="hw-kbd">K2</span>) so a pure −1 octave sine or triangle reinforces detuned unison leads without muddying the main wavetables.',
      },
      {
        title: '6 Noise Colors (Including RADIO)',
        body: 'Choose White, Pink, Brown, Vinyl crackle, Tape Hiss, or <b>RADIO</b> (shortwave heterodyne & static flutter) to inject organic grit or ambient lo-fi air.',
      },
      {
        title: 'Monophonic 303 Bassline Engine',
        body: 'Hold <span class="hw-kbd">SEQ</span> + <span class="hw-kbd">GLO</span> (or <span class="hw-kbd">SEQ</span> + turn <span class="hw-kbd">K2</span>) to open the dedicated 303 Acid lane. Program 16th-note <b>Slides</b> (portamento glide) and <b>Accents</b> (resonance + filter snap boost).',
      },
    ],
    checklist: [
      { id: 'm2-1', text: 'Enable Sub Oscillator at <b>−1 Oct Sine</b> and balance it against OSC A on the <span class="hw-kbd">GLOBAL</span> mixer (<span class="hw-kbd">K2</span>).' },
      { id: 'm2-2', text: 'Switch Noise color to <b>RADIO</b> and sweep Noise Tone while holding a sustained pad note.' },
      { id: 'm2-3', text: 'Hold <span class="hw-kbd">SEQ</span> + <span class="hw-kbd">GLO</span> on your FM-1 to enter the 303 Acid lane and press Play.' },
      { id: 'm2-4', text: 'Add <b>Accent</b> on steps 1 & 7 and <b>Slide</b> on steps 3 & 11, then sweep 303 Cutoff & Resonance.' },
    ],
    labPreset: 'm2_acid_303',
  },
  {
    id: 'm3',
    num: '03',
    title: 'Shared Stereo Filter & Filter Types',
    subtitle: 'MG Ladder, Acid Ladder, SVF, Comb & Formant Vowel Shaping',
    hwButtons: ['EDIT', 'ENV'],
    hwKnobs: [2, 3],
    summary:
      'SHRUB routes all synth voices through a single expressive Shared Stereo Filter. Understand how polyphonic chords interact inside a shared filter and compare all 5 major filter families: MG Ladder, Acid Ladder, State-Variable (SVF), Comb, and Formant.',
    keyConcepts: [
      {
        title: 'Why a Shared Stereo Filter Matters',
        body: 'Because OSC A, OSC B, and Noise sum before the filter, pushing <b>Filter Drive</b> glues chords together with warm analog saturation — and a single <b>ENV 2</b> sweep shapes the entire harmony cohesively.',
      },
      {
        title: 'Filter Personalities Compared',
        body: '<b>MG Ladder</b> (24dB fat warm rolloff), <b>Acid Ladder</b> (18dB squelchy self-oscillating bite), <b>SVF</b> (clean LP/BP/HP), <b>Comb</b> (metallic resonant delay), and <b>Formant</b> (talking vowel peaks).',
      },
      {
        title: 'Keytracking & Drive',
        body: 'Raise <b>Keytrack</b> (35–100%) so high notes on the 27-key layout stay bright while bass notes stay controlled.',
      },
    ],
    checklist: [
      { id: 'm3-1', text: 'A/B compare <b>MG Ladder</b> vs. <b>Acid Ladder</b> at high Resonance (8–14) with Filter Drive at 40%.' },
      { id: 'm3-2', text: 'Switch to <b>Comb</b> filter and sweep Cutoff slowly to hear plucked metallic resonances.' },
      { id: 'm3-3', text: 'Switch to <b>Formant</b> filter and sweep Cutoff across the vocal vowel range (A–E–I–O–U).' },
      { id: 'm3-4', text: 'Set <b>Keytracking</b> to 75% and play from C3 to D5 to verify even brightness across all 27 keys.' },
    ],
    labPreset: 'm3_filter_lab',
  },
  {
    id: 'm4',
    num: '04',
    title: 'Deep Modulation & 16-Slot Mod Matrix',
    subtitle: 'ENV 1–3, LFO 1–4 (with DRAW), Chaos 1–2 & 16-Slot Routing',
    hwButtons: ['ENV', 'LFO'],
    hwKnobs: [1, 2, 3, 4],
    summary:
      'Bring static patches to life with SHRUB’s full modulation ecosystem: 3 Envelopes, 4 drawable LFOs, 2 organic Chaos attractors, and a 16-slot Modulation Matrix targeting WT Pos, Warp, Filter Cutoff, Pitch, and FX Mix.',
    keyConcepts: [
      {
        title: 'ENV 1–3 Architecture',
        body: 'Press <span class="hw-kbd">ENV</span> to shape <b>ENV 1</b> (Amplitude), <b>ENV 2</b> (Filter), and <b>ENV 3</b> (General Mod — ideal for pitch sweeps or delayed vibrato).',
      },
      {
        title: 'LFO 1–4 & Custom DRAW Sub-Page',
        body: 'Press <span class="hw-kbd">LFO</span> to select Sine, Triangle, Saw, Square, S&H, or enter the <b>DRAW</b> sub-page to plot custom 16-step rhythmic shapes.',
      },
      {
        title: 'Chaos 1 & 2 + 16-Slot Mod Matrix',
        body: 'Unlike repeating LFOs, <b>CHAOS 1 & 2</b> generate non-repeating Lorenz-style organic drift. Route them in the 16-slot Matrix to WT Pos and Filter Cutoff for living pads.',
      },
    ],
    checklist: [
      { id: 'm4-1', text: 'Assign <b>ENV 2 → Filter Cutoff (+60%)</b> in Slot 1 and dial a snappy 220ms Decay on <span class="hw-kbd">ENV</span>.' },
      { id: 'm4-2', text: 'Switch <b>LFO 1</b> to <b>Custom DRAW</b>, sketch a rhythmic ramp below, and route <b>LFO 1 → OSC A WT Pos</b>.' },
      { id: 'm4-3', text: 'Route <b>CHAOS 1 → Filter Cutoff (+25%)</b> and <b>CHAOS 2 → OSC A Warp (+30%)</b> for evolving movement.' },
      { id: 'm4-4', text: 'Route <b>LFO 2 (5Hz) → Master Pitch (+4%)</b> for classic expressive synth vibrato.' },
    ],
    labPreset: 'm4_mod_matrix',
  },
  {
    id: 'm5',
    num: '05',
    title: 'The 7-Slot FX Rack & PUMP Sidechain',
    subtitle: 'Signal-Chain Ordering (SEL + Encoder) & Instant Rhythmic Ducking',
    hwButtons: ['FX', 'SEL'],
    hwKnobs: [1, 2, 3, 4],
    summary:
      'SHRUB packs a full 7-slot reorderable Serum FX rack (Distortion/Tube, Chorus, Phaser, Flanger, Delay, Reverb, Compressor/EQ) plus a dedicated PUMP sidechain module for instant 4-on-the-floor ducking without needing an external kick trigger.',
    keyConcepts: [
      {
        title: 'Signal-Chain Order Changes Everything',
        body: 'On the <span class="hw-kbd">FX</span> page, hold <span class="hw-kbd">SEL</span> + turn the encoder to move slots. Putting <b>Distortion BEFORE Reverb</b> creates clean spacious grit; putting <b>Distortion AFTER Reverb</b> turns the tail into massive shoegaze noise.',
      },
      {
        title: '7 Studio-Grade Modules',
        body: 'Use Distortion/Tube for harmonic punch, Chorus/Phaser/Flanger for stereo width, Delay + Reverb for space, and Compressor/EQ last to glue the output.',
      },
      {
        title: 'PUMP Sidechain Module',
        body: 'Enable <b>PUMP</b> synced to <b>1/4</b> or <b>1/8</b> notes to duck your synth, sub, and 303 automatically while keeping your 12-voice drums punching cleanly on top.',
      },
    ],
    checklist: [
      { id: 'm5-1', text: 'Press <span class="hw-kbd">FX</span> and enable <b>Chorus + Delay + Reverb</b> for a wide stereo soundstage.' },
      { id: 'm5-2', text: 'Move <b>Distortion</b> BEFORE Reverb, play a chord, then move it AFTER Reverb to hear the dramatic difference.' },
      { id: 'm5-3', text: 'Press Play on the drum clock and enable <b>PUMP</b> at <b>65% Depth, 1/4 Rate</b> while holding a long pad chord.' },
      { id: 'm5-4', text: 'Keep <b>Compressor / EQ</b> in Slot 7 as your final mastering stage.' },
    ],
    labPreset: 'm5_fx_pump',
  },
  {
    id: 'm6',
    num: '06',
    title: 'Performance Tools: SEL, Arpeggiator & Global',
    subtitle: '27-Key Scale Lock, One-Finger Chords, Serum 2 Arp & Poly/Mono/Legato',
    hwButtons: ['SEL', 'GLOBAL', 'OCT-', 'OCT+'],
    hwKnobs: [1, 2, 3, 4],
    summary:
      'Turn the FM-1’s compact 27-key silicone keyboard into a musical powerhouse. Lock keys to any scale, trigger rich chords with one finger, run the Serum 2–derived algorithmic arpeggiator, and switch voicing modes on the fly.',
    keyConcepts: [
      {
        title: 'SEL Scale Lock & One-Finger Chords',
        body: 'Press <span class="hw-kbd">SEL</span> to lock all 27 keys to a root & scale (e.g., C Minor or D Mixolydian) — wrong notes vanish. Pair with <b>Chord Mode</b> (Sus2, Min7, Triad) to play full progressions with one hand.',
      },
      {
        title: 'Algorithmic Arpeggiator',
        body: 'Hold any key or chord with <b>Arp Mode</b> set to Up, Down, Up-Down, Random, <b>Euclidean</b>, or <b>Chord Pulse</b> (requires Master Transport Play).',
      },
      {
        title: 'Global Voicing & Glide',
        body: 'Switch between <b>Poly</b>, <b>Mono</b> (retriggers envelope), and <b>Legato</b> (smooth glide without retrigger). Quick shortcut: hold <span class="hw-kbd">SEQ</span> + <span class="hw-kbd">ENV</span> to toggle Mono/Poly!',
      },
    ],
    checklist: [
      { id: 'm6-1', text: 'Set <b>SEL Scale</b> to <b>C Minor</b> and watch the cyan scale markers light up across the 27-key keyboard.' },
      { id: 'm6-2', text: 'Enable <b>One-Finger Chord: Min7</b> and tap single keys to play instant jazz/synthwave harmonies.' },
      { id: 'm6-3', text: 'Press Play, switch <b>Arp Mode</b> to <b>Euclidean</b> (1/16, 2 Octaves), and hold 2 keys.' },
      { id: 'm6-4', text: 'Switch Voicing to <b>Legato</b> with <b>80ms Glide</b> and play overlapping lead notes.' },
    ],
    labPreset: 'm6_arp_perf',
  },
  {
    id: 'm7',
    num: '07',
    title: 'Sequencing & Groove Production',
    subtitle: '8-Lane Motion Seq, 12-Voice Drum Synth, 8×64 X0X & Song Mode',
    hwButtons: ['SEQ', 'SEQ+HOME', 'GLOBAL'],
    hwKnobs: [1, 2, 3, 4],
    summary:
      'Transform the FM-1 into a complete standalone groovebox: automate synth parameters across 8 Motion Sequencer lanes, sculpt all 12 Drum Synth voices (5 models × 4 knobs each), program 64-step patterns with probability & parameter locks, chain patterns in Song Mode, and gain-stage your mix.',
    keyConcepts: [
      {
        title: '12-Voice Drum Synth (SEQ + HOME)',
        body: 'Hold <span class="hw-kbd">SEQ</span> + <span class="hw-kbd">HOME</span> to enter Drum Mode. Black keys select voices (2 Kicks, 2 FM/AM Snares, Clap, Toms, Closed/Open Hats, Cowbell, FM Metal, Rimshot); white keys toggle steps 1–16; <span class="hw-kbd">SEL</span> + encoder randomizes!',
      },
      {
        title: '8×64 X0X Sequencer, P-Locks & Song Mode',
        body: 'Extend patterns up to <b>64 steps</b> (4 pages of 16), add per-step <b>Probability</b>, <b>Accents</b>, and <b>Pitch/Decay Parameter Locks</b>, mute lanes (<span class="hw-kbd">SEQ</span>+<span class="hw-kbd">FX</span>), and chain Patterns A–D in <b>Song Mode</b>.',
      },
      {
        title: '8-Lane Motion Sequencer & Gain Staging',
        body: 'Automate Filter Cutoff, WT Pos, Warp, and FX Mix per step. Tap <span class="hw-kbd">GLO</span> 1x to balance <b>SYN / SUB / 303 / DRUMS</b> — keep Drums around 85%, 303 around 70%, and Synth around 75% to leave clean headroom.',
      },
    ],
    checklist: [
      { id: 'm7-1', text: 'Hold <span class="hw-kbd">SEQ</span> + <span class="hw-kbd">HOME</span> and audition all 12 Drum Synth voices while switching their 5 Models.' },
      { id: 'm7-2', text: 'Switch pattern length to <b>32 or 64 steps</b> and add a 50% Probability fill on step 15/31.' },
      { id: 'm7-3', text: 'Enable the <b>Filter Cutoff</b> and <b>WT Pos</b> Motion Lanes and press Play to hear automated sweeps.' },
      { id: 'm7-4', text: 'Enable <b>Song Mode</b> (chain A → A → B → A) and balance SYN/SUB/303/DRUMS via <span class="hw-kbd">GLOBAL</span>.' },
    ],
    labPreset: 'm7_groovebox',
  },
  {
    id: 'm8',
    num: '08',
    title: 'Ecosystem, Presets & Connectivity',
    subtitle: 'Web Editor / VST3, Serum .fxp & Wavetables, USB Host, BLE MIDI & MPE',
    hwButtons: ['GLOBAL'],
    hwKnobs: [1, 2, 3, 4],
    summary:
      'Connect your SHRUB FM-1 to the wider studio ecosystem: edit patches visually in the SHRUB Web Editor or VST3 companion, import classic Serum 1 .fxp presets & custom 2048-sample wavetables, plug external controllers via USB Host mode, and transmit Bluetooth MIDI or MPE/CC telemetry.',
    keyConcepts: [
      {
        title: 'SHRUB Web Editor, VST3 & Serum 1 .fxp Import',
        body: 'Connect the FM-1 over USB-C to load the SHRUB Web Editor (Chrome/Edge) or DAW VST3 companion. Drop compatible <b>Serum 1 (.fxp)</b> presets and <b>2048-sample .wav</b> wavetables directly into slots 1–128.',
      },
      {
        title: 'USB Host Mode (External Controllers)',
        body: 'With a <b>powered USB OTG hub</b>, the FM-1 acts as a USB MIDI Host — plug in a full-size 49/61-key class-compliant MIDI keyboard or pad controller to play SHRUB beyond 27 keys.',
      },
      {
        title: 'Bluetooth MIDI & MPE / CC Output',
        body: 'Enable <b>BLE MIDI</b> in <span class="hw-kbd">GLOBAL</span> to pair wirelessly with macOS Audio MIDI Setup or iPad Mini (via WebMIDI Browser or AUM/GarageBand). Enable <b>MPE</b> for per-note pitch bend & slide, or map CC74 (Cutoff) / CC71 (Res) to DAW automation.',
      },
    ],
    checklist: [
      { id: 'm8-1', text: 'Click <b>Connect Web MIDI</b> in the top bar (desktop Chrome/Edge) or pair BLE MIDI in macOS/iPadOS settings.' },
      { id: 'm8-2', text: 'Test sending live <b>CC74 (Cutoff)</b> and <b>CC71 (Resonance)</b> messages from the Connectivity Lab below.' },
      { id: 'm8-3', text: 'Export your current Studio Patch JSON (and review the Serum 1 .fxp & 2048-sample wavetable conversion guide).' },
      { id: 'm8-4', text: 'Test <b>MIDI Clock Out</b> (24 PPQN) or <b>Clock In</b> sync between this studio and your FM-1.' },
    ],
    labPreset: 'm1_warp_demo',
  },
];

export const STUDIO_PRESETS = {
  init: {
    name: '01: INIT SERUM SAW',
    patch: {
      oscA: { enabled: true, wavetable: 'Analog Saw/Sq', wtPos: 25, unison: 4, detune: 22, octave: 0, level: 0.78, warpMode: 'Off', warpAmt: 0 },
      oscB: { enabled: false, wavetable: 'Basic Shapes', wtPos: 50, unison: 1, detune: 10, octave: 0, level: 0.45, warpMode: 'Off', warpAmt: 0 },
      sub: { enabled: true, shape: 'sine', octave: -1, level: 0.35 },
      noise: { enabled: false, color: 'White', level: 0.12, tone: 60 },
      filter: { type: 'MG Ladder', cutoff: 3400, res: 2.2, drive: 18, keytrack: 35, envAmt: 2600 },
      envelopes: [
        { name: 'ENV 1 (Amp)', attack: 0.01, decay: 0.35, sustain: 0.72, release: 0.32 },
        { name: 'ENV 2 (Filter)', attack: 0.008, decay: 0.28, sustain: 0.25, release: 0.25 },
        { name: 'ENV 3 (Mod)', attack: 0.05, decay: 0.6, sustain: 0.4, release: 0.5 },
      ],
      pump: { enabled: false, depth: 0.6, rate: '1/4', curve: 0.6 },
    },
  },
  m1_warp_demo: {
    name: '02: FM + REMAP WAVETABLE',
    patch: {
      oscA: { enabled: true, wavetable: 'Digital Spectral', wtPos: 48, unison: 6, detune: 28, octave: 0, level: 0.78, warpMode: 'REMAP 02: Hard Fold', warpAmt: 42 },
      oscB: { enabled: true, wavetable: 'FM Metallic', wtPos: 35, unison: 2, detune: 12, octave: 1, level: 0.42, warpMode: 'Sync', warpAmt: 30 },
      sub: { enabled: true, shape: 'sine', octave: -1, level: 0.4 },
      noise: { enabled: false, color: 'Tape Hiss', level: 0.1, tone: 55 },
      filter: { type: 'MG Ladder', cutoff: 4200, res: 3.4, drive: 25, keytrack: 45, envAmt: 2800 },
    },
  },
  m2_acid_303: {
    name: '03: 303 ACID + RADIO SUB',
    patch: {
      oscA: { enabled: true, wavetable: 'Acid Pulse', wtPos: 30, unison: 2, detune: 14, octave: 0, level: 0.55, warpMode: 'PWM', warpAmt: 35 },
      oscB: { enabled: false, wavetable: 'Basic Shapes', wtPos: 50, unison: 1, detune: 0, octave: 0, level: 0.3, warpMode: 'Off', warpAmt: 0 },
      sub: { enabled: true, shape: 'square', octave: -1, level: 0.55 },
      noise: { enabled: true, color: 'RADIO', level: 0.22, tone: 48 },
      acid303: { enabled: true, wave: 'sawtooth', cutoff: 460, res: 15.5, envMod: 82, decay: 0.22, accent: 0.85, slideTime: 0.065, level: 0.78 },
      filter: { type: 'Acid Ladder', cutoff: 1450, res: 7.5, drive: 42, keytrack: 40, envAmt: 3400 },
    },
  },
  m3_filter_lab: {
    name: '04: SHARED FILTER SHOWCASE',
    patch: {
      oscA: { enabled: true, wavetable: 'Analog Saw/Sq', wtPos: 15, unison: 5, detune: 26, octave: 0, level: 0.82, warpMode: 'Off', warpAmt: 0 },
      oscB: { enabled: true, wavetable: 'Formant Choir', wtPos: 60, unison: 2, detune: 16, octave: 0, level: 0.45, warpMode: 'Off', warpAmt: 0 },
      sub: { enabled: true, shape: 'sine', octave: -1, level: 0.3 },
      filter: { type: 'Formant', cutoff: 1850, res: 6.5, drive: 30, keytrack: 65, envAmt: 1800 },
    },
  },
  m4_mod_matrix: {
    name: '05: CHAOS & DRAW LFO LAB',
    patch: {
      oscA: { enabled: true, wavetable: 'Glass Bells', wtPos: 40, unison: 4, detune: 20, octave: 0, level: 0.75, warpMode: 'REMAP 01: Soft Fold', warpAmt: 28 },
      oscB: { enabled: true, wavetable: 'Formant Choir', wtPos: 55, unison: 2, detune: 18, octave: 1, level: 0.42, warpMode: 'Off', warpAmt: 0 },
      filter: { type: 'SVF LP', cutoff: 2200, res: 4.5, drive: 14, keytrack: 40, envAmt: 2100 },
      modMatrix: [
        { slot: 1, source: 'ENV 2', dest: 'Filter Cutoff', amount: 55, bipolar: false },
        { slot: 2, source: 'LFO 1', dest: 'OSC A WT Pos', amount: 48, bipolar: true },
        { slot: 3, source: 'CHAOS 1', dest: 'Filter Cutoff', amount: 35, bipolar: true },
        { slot: 4, source: 'CHAOS 2', dest: 'OSC A Warp', amount: 38, bipolar: true },
        ...Array.from({ length: 12 }, (_, i) => ({ slot: i + 5, source: 'Off', dest: 'Off', amount: 0, bipolar: true })),
      ],
    },
  },
  m5_fx_pump: {
    name: '06: NEON PUMP SIDECHAIN PAD',
    patch: {
      oscA: { enabled: true, wavetable: 'Analog Saw/Sq', wtPos: 12, unison: 7, detune: 34, octave: 0, level: 0.8, warpMode: 'Off', warpAmt: 0 },
      oscB: { enabled: true, wavetable: 'Analog Saw/Sq', wtPos: 85, unison: 3, detune: 20, octave: -1, level: 0.45, warpMode: 'Off', warpAmt: 0 },
      filter: { type: 'MG Ladder', cutoff: 2400, res: 2.8, drive: 22, keytrack: 50, envAmt: 2600 },
      envelopes: [
        { name: 'ENV 1 (Amp)', attack: 0.04, decay: 0.5, sustain: 0.88, release: 0.85 },
        { name: 'ENV 2 (Filter)', attack: 0.02, decay: 0.45, sustain: 0.4, release: 0.6 },
        { name: 'ENV 3 (Mod)', attack: 0.1, decay: 0.8, sustain: 0.5, release: 0.8 },
      ],
      pump: { enabled: true, depth: 0.72, rate: '1/4', curve: 0.65 },
    },
  },
  m6_arp_perf: {
    name: '07: SEL CHORD & EUCLID ARP',
    patch: {
      oscA: { enabled: true, wavetable: 'Glass Bells', wtPos: 35, unison: 3, detune: 16, octave: 0, level: 0.78, warpMode: 'Sync', warpAmt: 22 },
      filter: { type: 'SVF LP', cutoff: 3800, res: 3.0, drive: 12, keytrack: 55, envAmt: 3200 },
      envelopes: [
        { name: 'ENV 1 (Amp)', attack: 0.005, decay: 0.22, sustain: 0.18, release: 0.24 },
        { name: 'ENV 2 (Filter)', attack: 0.005, decay: 0.18, sustain: 0.12, release: 0.2 },
        { name: 'ENV 3 (Mod)', attack: 0.02, decay: 0.3, sustain: 0.2, release: 0.3 },
      ],
      performance: {
        scale: 'Minor',
        root: 0,
        chordMode: 'Min7',
        arpMode: 'Up',
        arpRate: '1/16',
        arpOctaves: 2,
        voicingMode: 'Poly',
        draftMode: false,
        glide: 0.03,
      },
    },
  },
  m7_groovebox: {
    name: '08: FULL GROOVEBOX KIT',
    patch: {
      oscA: { enabled: true, wavetable: 'Reese Growl', wtPos: 45, unison: 4, detune: 24, octave: 0, level: 0.72, warpMode: 'REMAP 04: Tube Warmth', warpAmt: 35 },
      filter: { type: 'MG Ladder', cutoff: 2600, res: 3.5, drive: 26, keytrack: 40, envAmt: 2400 },
      pump: { enabled: true, depth: 0.55, rate: '1/4', curve: 0.6 },
    },
  },
  genre_synthwave: {
    name: '09: SYNTHWAVE 1984 SAW',
    patch: {
      oscA: { enabled: true, wavetable: 'Analog Saw/Sq', wtPos: 8, unison: 7, detune: 32, octave: 0, level: 0.82, warpMode: 'Off', warpAmt: 0 },
      oscB: { enabled: true, wavetable: 'Analog Saw/Sq', wtPos: 80, unison: 2, detune: 18, octave: -1, level: 0.45, warpMode: 'PWM', warpAmt: 25 },
      sub: { enabled: true, shape: 'sawtooth', octave: -1, level: 0.42 },
      noise: { enabled: false, color: 'Tape Hiss', level: 0.08, tone: 50 },
      filter: { type: 'MG Ladder', cutoff: 2100, res: 3.2, drive: 28, keytrack: 45, envAmt: 3100 },
      envelopes: [
        { name: 'ENV 1 (Amp)', attack: 0.015, decay: 0.45, sustain: 0.82, release: 0.65 },
        { name: 'ENV 2 (Filter)', attack: 0.01, decay: 0.38, sustain: 0.32, release: 0.5 },
        { name: 'ENV 3 (Mod)', attack: 0.05, decay: 0.6, sustain: 0.4, release: 0.5 },
      ],
      pump: { enabled: true, depth: 0.68, rate: '1/4', curve: 0.6 },
      performance: { scale: 'Minor', root: 9, chordMode: 'Off', arpMode: 'Off', arpRate: '1/16', arpOctaves: 1, voicingMode: 'Poly', draftMode: true, glide: 0.03 },
    },
  },
  genre_ambient: {
    name: '10: AMBIENT RADIO DRIFT',
    patch: {
      oscA: { enabled: true, wavetable: 'Formant Choir', wtPos: 35, unison: 4, detune: 26, octave: 0, level: 0.7, warpMode: 'REMAP 01: Soft Fold', warpAmt: 24 },
      oscB: { enabled: true, wavetable: 'Glass Bells', wtPos: 62, unison: 3, detune: 22, octave: 1, level: 0.52, warpMode: 'Bend+', warpAmt: 28 },
      sub: { enabled: true, shape: 'sine', octave: -1, level: 0.32 },
      noise: { enabled: true, color: 'RADIO', level: 0.24, tone: 42 },
      filter: { type: 'SVF LP', cutoff: 1450, res: 3.6, drive: 10, keytrack: 60, envAmt: 1400 },
      envelopes: [
        { name: 'ENV 1 (Amp)', attack: 0.85, decay: 1.4, sustain: 0.85, release: 2.6 },
        { name: 'ENV 2 (Filter)', attack: 1.1, decay: 1.5, sustain: 0.55, release: 2.2 },
        { name: 'ENV 3 (Mod)', attack: 0.6, decay: 1.2, sustain: 0.5, release: 1.8 },
      ],
      modMatrix: [
        { slot: 1, source: 'LFO 1', dest: 'OSC A WT Pos', amount: 52, bipolar: true },
        { slot: 2, source: 'CHAOS 1', dest: 'Filter Cutoff', amount: 34, bipolar: true },
        { slot: 3, source: 'CHAOS 2', dest: 'OSC A Warp', amount: 36, bipolar: true },
        { slot: 4, source: 'LFO 3', dest: 'FX Mix', amount: 28, bipolar: true },
        ...Array.from({ length: 12 }, (_, i) => ({ slot: i + 5, source: 'Off', dest: 'Off', amount: 0, bipolar: true })),
      ],
      pump: { enabled: false, depth: 0.2, rate: '1/4', curve: 0.5 },
      performance: { scale: 'Lydian', root: 5, chordMode: 'Sus2', arpMode: 'Off', arpRate: '1/8', arpOctaves: 1, voicingMode: 'Poly', draftMode: true, glide: 0.12 },
    },
  },
  genre_funk: {
    name: '11: FUNK & ACID CLAV',
    patch: {
      oscA: { enabled: true, wavetable: 'Acid Pulse', wtPos: 45, unison: 2, detune: 12, octave: 0, level: 0.82, warpMode: 'PWM', warpAmt: 52 },
      oscB: { enabled: true, wavetable: 'Analog Saw/Sq', wtPos: 75, unison: 1, detune: 6, octave: 0, level: 0.35, warpMode: 'Off', warpAmt: 0 },
      sub: { enabled: true, shape: 'triangle', octave: -1, level: 0.35 },
      noise: { enabled: false, color: 'Vinyl', level: 0.12, tone: 60 },
      acid303: { enabled: true, wave: 'sawtooth', cutoff: 420, res: 16, envMod: 88, decay: 0.19, accent: 0.9, slideTime: 0.055, level: 0.82 },
      filter: { type: 'Acid Ladder', cutoff: 980, res: 8.5, drive: 44, keytrack: 55, envAmt: 4600 },
      envelopes: [
        { name: 'ENV 1 (Amp)', attack: 0.004, decay: 0.18, sustain: 0.35, release: 0.12 },
        { name: 'ENV 2 (Filter)', attack: 0.004, decay: 0.14, sustain: 0.08, release: 0.1 },
        { name: 'ENV 3 (Mod)', attack: 0.01, decay: 0.25, sustain: 0.2, release: 0.15 },
      ],
      pump: { enabled: false, depth: 0.3, rate: '1/4', curve: 0.5 },
      performance: { scale: 'Mixolydian', root: 2, chordMode: 'Off', arpMode: 'Off', arpRate: '1/16', arpOctaves: 1, voicingMode: 'Mono', draftMode: false, glide: 0.035 },
    },
  },
};

export const PATCH_CHALLENGES = [
  {
    id: 'ch-reese',
    title: 'Build a Detuned Synthwave Saw Pad',
    difficulty: 'Beginner',
    goal: 'Configure OSC A for wide detuned saws, MG Ladder filter, PUMP sidechain, and Chorus.',
    checks: [
      { label: 'OSC A Unison ≥ 5 voices', test: (p) => p.oscA.unison >= 5 },
      { label: 'OSC A Detune ≥ 25%', test: (p) => p.oscA.detune >= 25 },
      { label: 'Filter Type = MG Ladder', test: (p) => p.filter.type === 'MG Ladder' },
      { label: 'Chorus FX Enabled', test: (p) => Boolean(p.fxRack.find((f) => f.id === 'chorus')?.enabled) },
      { label: 'PUMP Sidechain Enabled (Depth ≥ 40%)', test: (p) => p.pump.enabled && p.pump.depth >= 0.4 },
    ],
  },
  {
    id: 'ch-acid',
    title: 'Dial a Squelchy 303 + Acid Ladder Lead',
    difficulty: 'Intermediate',
    goal: 'Combine the Acid Ladder filter with a resonant 303 bassline and high filter drive.',
    checks: [
      { label: 'Filter Type = Acid Ladder', test: (p) => p.filter.type === 'Acid Ladder' },
      { label: 'Filter Resonance ≥ 7.0', test: (p) => p.filter.res >= 7 },
      { label: 'Filter Drive ≥ 35%', test: (p) => p.filter.drive >= 35 },
      { label: '303 Engine Enabled & Res ≥ 12', test: (p) => p.acid303.enabled && p.acid303.res >= 12 },
      { label: 'Voicing Mode = Mono or Legato', test: (p) => p.performance.voicingMode !== 'Poly' },
    ],
  },
  {
    id: 'ch-ambient',
    title: 'Craft an Evolving Ambient RADIO Texture',
    difficulty: 'Advanced',
    goal: 'Modulate WT Pos or Cutoff with CHAOS, enable RADIO noise, long release, and Reverb.',
    checks: [
      { label: 'Noise Enabled & Color = RADIO', test: (p) => p.noise.enabled && p.noise.color === 'RADIO' },
      { label: 'ENV 1 Release ≥ 1.5s', test: (p) => p.envelopes[0].release >= 1.5 },
      { label: 'At least 1 Mod Matrix slot uses CHAOS 1 or CHAOS 2', test: (p) => p.modMatrix.some((r) => (r.source === 'CHAOS 1' || r.source === 'CHAOS 2') && r.dest !== 'Off' && Math.abs(r.amount) >= 15) },
      { label: 'Reverb Enabled (Mix ≥ 35%)', test: (p) => { const rv = p.fxRack.find((f) => f.id === 'reverb'); return Boolean(rv && rv.enabled && rv.mix >= 0.35); } },
      { label: 'DRAFT Mode Enabled (16-voice chords)', test: (p) => p.performance.draftMode },
    ],
  },
  {
    id: 'ch-remap',
    title: 'Sculpt a REMAP Warped Metallic Lead',
    difficulty: 'Intermediate',
    goal: 'Use one of SHRUB’s 22 REMAP warp modes + Comb or Formant filter + Delay.',
    checks: [
      { label: 'OSC A Warp Mode is any REMAP 01–22', test: (p) => p.oscA.warpMode.startsWith('REMAP') },
      { label: 'OSC A Warp Amount ≥ 35%', test: (p) => p.oscA.warpAmt >= 35 },
      { label: 'Filter Type = Comb or Formant', test: (p) => p.filter.type === 'Comb' || p.filter.type === 'Formant' },
      { label: 'Delay FX Enabled', test: (p) => Boolean(p.fxRack.find((f) => f.id === 'delay')?.enabled) },
    ],
  },
];
