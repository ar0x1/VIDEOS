# First Video Plan — ar0x (Stickman in 3D Sets, Brand MC = AROX)

> Status: **Phase 3 DONE. Gate 3 visual PASSED — detailed AROX v2 selected (`assets/characters/arox-v2-detailed.png`). Next: Phase 4 script.**
> Skill: `.agents/skills/copy-3d-style/` → guide `references/styles/stickman.md`
> Note: earlier draft files lived on a merged branch uncommitted and were lost in the
> branch reset; this file + STYLE.md + CHANNEL-SETUP.md are restored on this branch
> and committed so they persist. Logo/banner image assets must be regenerated from
> `assets/characters/arox-original.png` (see CHANNEL-SETUP.md).

## Locked decisions

- Channel name: **ar0x** · Style: stickman-in-3D-sets, Level 2 (free images + code)
- Brand rule: **same MC (AROX) in every video** — logo version + simplified v2 actor (STYLE.md §4)
- Niche: universal everyday comedy, simple English voice/captions, global audience
- First video: “Winter night — one blanket, four friends” (shared apartment, night interior)
- References: 3 Rick's Clips Shorts (guide defaults) — files now in repo root

## Phases

- [x] **Phase 1 — Decisions locked** (niche, language, first video, references, MC rule)
- [x] **Channel assets pack** — name/about/keywords ready in CHANNEL-SETUP.md;
      logo+banner to be regenerated from the preserved AROX original before channel creation
- [x] **Phase 2 — Tools verified** (Node 22, HyperFrames 0.10.61 via npx, FFmpeg,
      yt-dlp, Pillow in test venv)
- [x] **Phase 3 — Reference study** — transcripts analysed; contact sheets + 24 frames
      extracted and visually verified (see STYLE.md §1–§3); local-only under `frames/` (git-ignored)
- [x] **Gate 3 — AROX v2 detailed look selected by user** (option 2; detailed robe/rings/orb kept — see STYLE.md §4)
- [x] **Phase 4 — Script & storyboard DRAFT** (`script.txt` 116 words ≈36–39 s + `storyboard.md` 10 shots; no facts to check) — **Gate 4 PASSED** (user confirmed: nothing Indian, global audience; audit found zero Indian-specific terms)
- [x] **Phase 5 — Voice DONE**: user-selected male voice (see test). Full narration generated line-by-line (`audio/voice-full-01..08.wav` → `audio/voice-full.wav`, **41.7 s** incl. 0.12 s line gaps; script trimmed 116→112 words). Word timings: `audio/words.json` (proportional estimate per line segment — refine with transcribe at build time if available).
- [x] **Phase 6 — Motion-graphics engine** (user correction: true code animation, no still images. SVG-per-frame + resvg + FFmpeg in `build/anim.mjs`; night apartment set + detailed AROX + 3 friends all drawn/animated in code)
- [x] **Phase 7 — Full video built** (43.5 s, 10 shots; demo skipped — snapshot QA of every shot passed first, so rendered full directly)
- [x] **Phase 8 — Visual QA pass** (all 10 shots reviewed as snapshot frames; fixes: blanket visibility, orb layering, shrug pose, caption zone, star centering) → loudnorm −14 LUFS, 1080×1920@30
- [x] **Phase 9 — Publish pack** (`PUBLISH.md`: title/options, description, tags, thumbnail frame, upload steps; `CREDITS.md`)
- [ ] **Phase 10 — Post, measure 24–48 h retention/shares, iterate; episodes 2–10 reuse AROX + sets**

## Cost & rules

- Level 2 = free (local tools, free images/voice/sounds). Level 3 clips excluded from video 1.
- Ask before installs/downloads beyond the verified venv; never bypass YouTube bot checks;
  copy style only — never channel characters/footage/logos.
