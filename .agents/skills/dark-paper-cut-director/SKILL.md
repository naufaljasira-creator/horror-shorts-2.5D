---
name: dark-paper-cut-director
description: Production playbook for Dark Paper Cut 2.5D Horror YouTube Shorts in this repository (90-180s, per-sentence unique shots, consistent ghost rigs, deep CSS 3D parallax, custom narration.wav sync, and cloud-render optimization).
---

# Dark Paper Cut 2.5D Horror Director Playbook

Follow these strict production standards when creating Episode 03 and all future episodes in `d:\Horror-Shorts-2.5D`:

## 1. Performance & Hardware Constraints (Windows 10, 8 GB RAM, No dGPU)
- **NEVER** run local 1080p MP4 renders (`npx remotion render`). Always push to GitHub and use `.github/workflows/render.yml` (`--concurrency=4`, `timeout-minutes: 120`).
- Local rendering is permitted ONLY for single-frame `<Still>` PNG thumbnail covers (`npx remotion still`) and lightweight Remotion Studio previews (`npx remotion studio`).
- **NO** Three.js / WebGL and **NO** CSS `backdrop-filter: blur(...)`.
- **NO double-nested `drop-shadow`:** Keep `PaperCutStage` `<AbsoluteFill>` wrappers free of `filter: drop-shadow(...)`. Apply `SHADOWS.paperCut` strictly on key foreground/character SVG `<g>` silhouettes—NEVER on full-screen translucent fog or clouds—so cloud renders stay fast (~10-15 min for 1080p).

## 2. Deep 2.5D Diorama Staging
- Always use `PaperCutStage` (`perspective: 950px`, `preserve-3d`, Z-planes `-240px -> -130px -> -20px -> +65px`, parallax `Sky 0.08x -> BG 0.28x -> Mid 0.62x -> FG 1.35x`).
- Populate **at least 3 depth planes (`bg`, `mid`, `fg`)** on hero shots. Always include a dark near-camera `fg` framing element (e.g., swaying straps, pillars, tree branches, frosted glass bezel, floating blood writing) so foreground elements sweep faster across the lens than the subject.
- Vary camera grammar across consecutive shots: alternate `slow-zoom-in`, `macro-drift`, `handheld-run`, `whip-pan-left/right`, `dutch-left/right`, `slow-zoom-out`, and `climax-shake`.

## 3. Per-Sentence Unique Visual Shots (Zero Repeated Scenes)
- Target duration: **90–180 seconds** (1.5–3 minutes).
- Begin with a **2-second (60-frame) `ColdOpenHook`** teaser + shock sound sting.
- **Cut to a visually distinct shot on EVERY sentence boundary** (~15–26 unique shots per episode). Never reuse the exact same background layout twice in an episode.
- Keep `HorrorProgressBar` across the entire video, `ClueBadge` for Riddle Horror clues (#1, #2, #3), and `TheoryPollOverlay` (A/B/C comment engagement) on the closing CTA shot.

## 4. Detailed, Smooth, Consistent Character Design
- Build **1 canonical character rig component per episode** (like `RedCoatGhostCharacter.tsx`) supporting all required poses (`front-close`, `back-ots`, `side-profile`, `reflection-distant`, `macro-detail`, etc.).
- Use smooth cubic/quadratic Bezier curves (`C`/`Q`)—never blocky rectangles/ovals. Include layered details: sunken shadowed eye sockets, pinpoint pupils, sculpted cheekbones, sinister parted teeth, flowing animated hair strands (`noise2D`), clothing lapels/folds, and eerie micro-motion (subtle breathing + unnatural head tilt).

## 5. Custom `narration.wav` Sync & Sound Design
- Store raw creator audio in `public/audio/episodes/epXX/custom/narration.wav` (ignored by `.gitignore`).
- Directly listen to `narration.wav` via `read_file` AND extract FFmpeg `silencedetect` timestamps to map every spoken sentence accurately.
- Slice `narration.wav` into just **2 clean parts** around the climax **0.5s (15-frame) Dead Silence** point (`narration_part1.mp3` + 15-frame dead silence + `narration_part2.mp3`), broadcast-normalized (`loudnorm=I=-16:TP=-1.5:LRA=11`, preserving natural human voice).
- Lock every shot `<Sequence from={...} durationInFrames={...}>` and every 3–4 word `KineticSubtitle` chunk (`startSec`/`endSec`) to the master audio timeline for zero drift.
- Pair each shot with tailored SFX matching its visual action, plus `bgm_horror.mp3` at low volume (`0.13`) that automatically drops to `0` during the 15-frame dead silence.

## 6. High-CTR `<Still>` Thumbnail Cover
- Always register an `EpXXThumbnail` `<Still>` (`1080x1920`) in `src/Root.tsx` using symmetrical poster framing (`left: 60, right: 60`), unobstructed crimson focal typography, and a curiosity-gap teaser line. Visually verify the rendered PNG via `read_file`.
