# Engineered Within: pixel 3D "how does it work" explainers (vertical)

Channel: youtube.com/@EngineeredWithin1
Reference videos: youtube.com/shorts/3xoC_6DCePQ, youtube.com/shorts/vwdqP2WA7QI, youtube.com/shorts/XgBsw_r1nY8
Quality level: 2 (free images + code). Tested score: 7.5/10 (code only: 6).

## Best recipe (tested)
- Images: pixel-art versions of every detailed scene (the object in its setting, the x-ray cutaway), drawn with `imageSmoothingEnabled = false` so pixels stay crisp.
- Animated parts (waves, sparks, particles) are drawn on a quarter-resolution canvas and scaled up with nearest-neighbour, so they share the pixel grid. Mechanisms that must move can be Three.js rendered at 270x480 with toon materials, outlines and Bayer dithering.
- HUD (speed tag, bar meter, counter) and barber-stripe title cards drawn at half resolution and doubled.
- Cuts and card pops on the beat (`npx hyperframes beats`). No voiceover: the originals use music and cards only.

## Image prompt style line
Detailed pixel art of a 3D scene, like a lovingly made retro game, chunky visible pixels, limited warm palette of yellows, oranges and reds against navy shadows, crisp dark outlines, ordered dithering, empty space in the top third, vertical 9:16, no text, no letters, no labels.

## 1. The look in one line
A "how does it work" teardown of one everyday machine, rendered as 3D but shown as pixel art, with a retro game HUD and title cards that pop on the beat of an upbeat track.

## 2. Pixel rendering
- 3D models with toon shading (2–3 tones), dark outlines, then shown at about a quarter of the resolution and scaled up with hard pixels. Light ordered dithering in gradients.
- Warm, saturated palette: yellows, oranges, reds on dark navy. Sunset gradients (purple → orange) for outdoor scenes.
- Cutaways: the outer shell turns transparent/blue (x-ray), inner parts in full colour; exploded views slide parts apart along one axis; numbered parts (1, 2, 3).
- Particles: sparks, embers, water droplets as single bright pixels.

## 3. HUD (always on top, pixel font)
- Top-left: a speed tag that says how time is scaled: "REAL SPEED" (yellow), "8x SLOWER" / "256x SLOW" (blue), "x2 FASTER!" (red).
- A bar meter next to it, and a gauge or counter on the right (e.g. "MOTOR RPM 15360" with green LCD digits, a dial speedometer).
- A tiny channel handle under the counter (ours: none of theirs).

## 4. Title cards
- Cream card with black outline, red/blue/white barber-pole stripes on both ends, a bold slab-serif title in black ("WHAT MOVES IT?") and a smaller red line under it ("A SMALL MOTOR INSIDE").
- A red numbered badge on the top-left corner for each step.
- Cards scale-pop in on a beat (slight overshoot), and the big yellow tilted "styled words" ("CHIP", "TOO FAST TO SEE") punch in with a thick outline.

## 5. Timing and sound
- Upbeat stock track, 85–120 BPM, hard cut at the end. Cuts and card pops land on beats (REA measured 25–43% of cuts on a beat in the refs).
- No narrator in the refs: the text cards carry the explanation. Short game SFX (blips, coin/jump sounds) on pops.
- Camera: close and dynamic, slow orbits and push-ins on the part being explained; sometimes one continuous shot.

## 6. Never copy
Their handle, their exact HUD layout pixel for pixel, their models.

## Rules from testing
- The prompt asked for a voice, so testing has one; the original style has none. For this style, say "music and text cards, no voice" in the prompt, or keep the voice short and on the beat.
- Use pixel-art stills for the detailed scenes (kitchen, x-ray) and draw them with nearest-neighbour scaling; draw animated parts (waves) at 1/4 resolution on top so they share the pixel grid.
