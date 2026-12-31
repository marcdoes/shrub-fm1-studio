# SHRUB FM-1 Mastery Studio

A browser-based interactive learning studio, Web Audio simulator, and Web MIDI companion tailored specifically for mastering the **SHRUB firmware on the M-VAVE FM-1 (27-key)** — works on desktop and **iPad Mini** (including offline PWA mode).

## Features
- **M-VAVE FM-1 Hardware Faceplate & Multi-Touch 27-Key Keyboard:** Live OLED display, `K1–K4` encoders, `HOME / EDIT / ENV / LFO / SEL / SEQ / FX / GLOBAL`, `SEQ + HOME (Drums)`, `SEQ + GLO (303)`, `OCT− / OCT+`, and Web MIDI auto-detection.
- **Complete SHRUB Web Audio Engine:** Dual Wavetable Oscillators (`OSC A/B`), Unison (1–8) & **DRAFT** 16-voice polyphony, classic + **22 REMAP** warp modes, Sub Osc, **6 Noise colors (incl. RADIO)**, monophonic **303 Acid Bassline**, Shared Stereo Filter (`MG / Acid / SVF / Comb / Formant`), `ENV 1–3`, `LFO 1–4` (with custom **DRAW**), `Chaos 1–2`, 16-slot Mod Matrix, 7-slot reorderable FX Rack, and BPM-synced **PUMP** sidechain.
- **Groovebox & Sequencer:** 12-Voice Drum Synth (5 models × 4 knobs each), 8×64 X0X Sequencer (Accent, Probability, P-Locks, Mutes), 8-Lane Motion Sequencer, Song Mode, and Gain-Staging Mixer.
- **8-Module Curriculum, Genre Tracks & Drills:** Step-by-step interactive labs with FM-1 hardware checklists, Synthwave / Ambient / Funk & Acid full-arrangement labs, Real-Time MIDI Timing Grader, Patch Challenge verifier, and `localStorage` progress tracking.

## Deploy Free to GitHub Pages (Use Anywhere + Offline on iPad Mini)

```bash
cd /Users/marcsilverman/.gemini/antigravity/scratch/shrub-fm1-studio
git init
git add .
git commit -m "Initial SHRUB FM-1 Mastery Studio"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Then in GitHub:
1. Open your repository → **Settings → Pages**.
2. Under **Build and deployment**, set **Source: Deploy from a branch**, **Branch: `main` / `/ (root)`**, and click **Save**.
3. Open `https://<your-username>.github.io/<repo-name>/` on your **iPad Mini** → tap **Share → Add to Home Screen**.
4. Once opened once, the offline Service Worker caches every file so the studio launches full-screen and works **100% offline**.

## Run Locally (Mac + iPad Mini over Wi-Fi)

```bash
python3 serve.py
```
Open `http://127.0.0.1:8765` on your Mac or the printed `iPad LAN` URL on your iPad Mini.
