---
name: copy-3d-style
description: Copies the look of a channel's viral 3D or animated Shorts (or long-form documentaries) from 2-5 reference videos and makes a new video in that style about the user's own idea, at the highest quality free tools allow. Ships with tested style guides for seven styles (Rick's Clips stickman, In This Town stories, pixel 3D explainers, Vox documentaries, Fern 3D documentaries, Zelva Studio 2D stories, Zack D. Films photoreal 3D) and works for any other channel. Writes STYLE.md, picks a quality level, builds the video with HyperFrames (Three.js or 2D canvas, plus free images and clips when the style needs them), a free local voice and free sounds, runs a strict critic pass, then renders. Use when the user pastes video links and asks to copy, replicate or "make one like this".
---

# Copy a 3D style

Input: 2-5 video links of one style, a one-line description of the style, and an idea.
Output, in `styles/<name>/`: `STYLE.md`, 6-10 reference frames, a 15-20 s demo MP4, `compare.jpg`, then the full video.

## Ground rules
- Copy the **style** only: never a channel's characters, logos, names, footage, exact layouts or reference frames in the output. Invent your own characters.
- Free only: no paid API keys or credits unless the user says so. Free images and the user's free daily video credits are allowed, but always say what a step costs before it runs.
- Ask before installing anything. If YouTube rate-limits or shows a bot check: wait, retry once, then ask the user to download the videos. Never get around it.
- Check every fact in the script. Credit every asset in `styles/<name>/CREDITS.md`.
- Be honest about the result: score it 1-10 against the references and say what is off.

## 1. Setup (once)
Needs Node 22+, FFmpeg, yt-dlp, Python 3.10-3.14 and the HyperFrames skills/CLI (`npx hyperframes`). The free voice is `npx hyperframes tts` (Kokoro, runs locally): it needs `pip install kokoro-onnx soundfile` in a Python 3.10-3.14 environment; point `HYPERFRAMES_PYTHON` at that python. Render with `--browser-gpu`.

## 2. Start from a tested style guide when there is one
If the links or the description match one of these, read that guide first and keep its quality recipe:

| Style | Guide | Quality level |
|---|---|---|
| Rick's Clips: 2D stickmen in 3D sets | `references/styles/stickman.md` | 2 |
| "In this town..." blocky stories | `references/styles/in-this-town.md` | 1 |
| Engineered Within: pixel 3D explainers | `references/styles/pixel-explainer.md` | 2 |
| Vox: documentary explainer (16:9) | `references/styles/documentary.md` | 1 + real archive |
| Fern: long-form 3D documentary (16:9) | `references/styles/fern-doc.md` | 3 |
| Zelva Studio: cinematic 2D stories | `references/styles/zelva.md` | 3 |
| Zack D. Films: photoreal 3D | `references/styles/photoreal-3d.md` | 3 |

Any other channel: study it from scratch (step 3) and pick the level from `references/quality-ladder.md`.

## 3. Study the references (always, even with a guide)
- Download small: Shorts `yt-dlp -S "res:480,ext" --merge-output-format mp4 -o "styles/<name>/src/%(id)s.%(ext)s" <url>`; long videos add `--download-sections "*0-240"` and use `res:360`.
- Contact sheet: `ffmpeg -i v.mp4 -vf "fps=1/2,scale=180:-1,tile=10x3" -frames:v 1 sheet.jpg` (one frame every 4-5 s for long videos). Look at it.
- Cuts: `ffmpeg -i v.mp4 -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep -c pts_time`. Words per second: transcribe (`npx hyperframes transcribe` or `scripts/words.py`).
- Note: palette, light, how characters are built and act, camera moves, shot length, captions (look, size, position), narrator pace, music and its tempo, sound effects, script structure (hook, escalation, twist). Is there a narrator at all?
- Save 6-10 frames that show the style to `styles/<name>/frames/` (local reference only). Write `styles/<name>/STYLE.md`: start from the tested guide if there is one and add what these references show.

## 4. Pick the quality level and say it
- **Level 1, code only:** motion graphics, maps, charts, text, simple 3D characters and worlds.
- **Level 2, + free images:** rich sets, pixel-art scenes, illustrated or realistic art become images; code animates them and draws the characters, text and effects on top.
- **Level 3, + 2-3 short clips:** level 2 plus short generated clips only where a person or creature must visibly act.
Details and prompt templates: `references/quality-ladder.md`. Tell the user the level and the cost before you start (levels 1-2: free; level 3: a few of their free daily video credits).

## 5. Write the script to the clock
About 40 words for a 15 s demo with a calm narrator, 50-55 for fast styles. Generate the voice (`npx hyperframes tts --text-file script.txt -v <voice> -s <speed>`), check its length, cut words until it fits. Spell years and numbers out ("nineteen fifty-four"). No voice if the style has none. Word timings for captions: transcribe the voice file.

## 6. Get the images (levels 2-3)
- One image per shot or per set angle, plus a reference sheet for every recurring character made first.
- If you have an image-generation tool, use it with the style's prompt suffix from its guide.
- If you don't: write `styles/<name>/images/PROMPTS.md` (one numbered prompt per image, characters first, the style suffix in every prompt, empty areas where code will draw), then ask the user to make them for free in Google Flow (flow.google.com, image mode) and save them as `image-01.jpg`, `image-02.jpg`... in that folder. Wait for them.
- Pace it: about 5-6 images per style per sitting; image services rate-limit bursts.

## 7. Build the video (one HyperFrames page)
- Root `data-duration` = voice + tail. Every frame is a pure function of time in an `hf-seek` listener: no clock, no `Math.random`, seeded noise only.
- Level 1 3D: Three.js with `scripts/kit.js` (renderer and bloom, camera moves, shots, procedural textures, captions). Needs an import map for `three` on the page.
- Levels 2-3: a 2D canvas with `scripts/stills.js`: `view()` pushes and pans a still and maps image coordinates to the frame, so overlays (characters, particles, text) stay glued to the picture; plus glow, beams, dust, grain, flash, vignette, captions. Measure overlay positions on the image first (crop + `drawgrid`).
- Audio as `<audio class="clip">` tags with ids: voice, a music bed about 15 dB under it, sound effects on cuts and actions. Free sounds: `scripts/openverse.py` (CC0/CC BY, credits written for you) and HyperFrames' bundled effects. Cut on the beat for music-led styles (`npx hyperframes beats music.mp3`).

## 8. Clips (level 3 only, ask first)
Pick the 2-3 moments where someone must act. Write `styles/<name>/images/CLIPS.md`: for each, the still to start from and one short action ("he swallows and smiles, slight head turn, 4 seconds, camera still"). Tell the user the cost (in Google Flow a 4-second clip on the cheapest video model is about 7 credits) and let them make it. Place each clip as a muted `<video class="clip">` over its still and cut to it.

## 9. Critic pass, render, compare
- Snapshot one frame per shot (`npx hyperframes snapshot --at ...`, `scripts/grid.sh`) and go through `references/critic.md`. Fix everything before rendering.
- Render: `npx hyperframes render --quality looks --browser-gpu -o demo.mp4`, then loudness `ffmpeg -i demo.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac out.mp4`.
- Compare: `scripts/compare.py compare.jpg --refs frames/a.jpg frames/b.jpg frames/c.jpg --ours out.mp4@2 out.mp4@7 out.mp4@12`. Score honestly, do one fix round, and save every lesson as a rule at the bottom of STYLE.md.

## 10. The full video
Use STYLE.md and its rules as the brief: same build, longer script, the same critic pass per scene.
