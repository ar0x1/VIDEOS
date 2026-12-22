# Credits — Video 1

Everything in this video was made in code for this project. No third-party footage, images, music, or fonts are used.

- **Animation:** fully code-drawn motion graphics — `build/anim.mjs` generates an SVG frame per video frame (characters, set, props, captions are all vector shapes animated as a function of time), rendered with `@resvg/resvg-js` and encoded with FFmpeg (libx264/AAC). No still images, no stock media.
- **Character:** AROX (detailed v2 design, `assets/characters/arox-v2-detailed.png`) redrawn as code shapes so the same character can move every frame. Three stickman friends per `storyboard.md`.
- **Voice:** platform text-to-speech voice `voice-09` (young male, cheerful/energetic), generated per line and merged into `audio/voice-full.wav`. Word timings in `audio/words.json`.
- **Music & SFX:** synthesized in code (`build/makesfx.py`) — gentle plucked chord bed + shot-cut pops, orb chime, whoosh, steam hiss. No samples.
- **Font:** DejaVu Sans (system font) for captions.
- **Audio finish:** two-pass FFmpeg loudnorm to −14 LUFS integrated.
