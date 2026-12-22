# The quality ladder

Tested on seven styles (Dec 2026). Scores are against the original channels, 10 = indistinguishable.

| Style | Code only | With the recipe below |
|---|---|---|
| Rick's Clips stickman | 6 | 8 (level 2) |
| Vox documentary | 7 | 8 (level 1 + real archive) |
| Pixel 3D explainer | 6 | 7.5 (level 2) |
| In this town | 7 | 7.5 (level 1, polished) |
| Zack D. Films photoreal | 4 | 7.5 (level 2; level 3 untested) |
| Fern 3D documentary | 5 | 7 (level 2; level 3 untested) |
| Zelva Studio 2D | 3 | 7 (level 2; level 3 untested) |

The gap that stays at level 2 is acting: a still can't move a face or hands. Level 3 adds 2-3 short clips for exactly those moments.

## Level 1: code only
Use for motion graphics, maps, charts, typography, paper/collage looks and simple 3D worlds with blocky or flat characters.
- 3D: Three.js through `scripts/kit.js`. ACES tone mapping, soft shadows, low bloom (threshold about 0.95; white surfaces blow out otherwise).
- Characters that must act are drawn by code (2D canvas cards or simple 3D bodies) so every limb and face can be animated.
- Vertical frames are narrow (horizontal field of view is about 56% of the vertical one): keep the camera further back than feels natural.

## Level 2: free images + code
Use when the style's value is rich art: detailed sets, pixel art, illustration, realism.
- **Sets with acting characters** (stickman): ask for the set empty ("no people, no characters"), from 3-4 angles, with empty floor where characters will stand. Draw the characters in code on top with a blurred contact shadow; tint them in dark scenes. Cut props they touch out of the image with a polygon mask so the prop can be lifted.
- **Illustrated or realistic stories** (Zelva, Fern, Zack D.): one image per shot. Make each recurring character once as a reference sheet and pass it with every image. For small acting beats, make a pair (a: tear on the cheek, b: tear lower and head lowered) and dissolve between them in code.
- **States of a mechanism** (ear cutaway: normal, bulging, open): same framing in every prompt, generate each state, dissolve between them.
- **Darkness or night versions** can be made in code from the lit image (brightness, desaturate, blue multiply, a side light): same framing, guaranteed.
- Always ask for empty areas where code will draw: paper for text, floor for characters, sky for words.
- Animate with `scripts/stills.js`: slow push-ins, a zoom-blur push to fly into the next shot, beams, dust, flicker, shake + flash on impacts, a closing vignette. Overlays use `view().map(u, v)` so they stay on the picture while the camera moves.

### Image prompt template
`[Subject and action], [shot size and angle], [place, era, props], [light]. [The style suffix from the style guide]. Vertical 9:16 (or 16:9), [where to leave empty space], no text, no letters.`
Never name the channel you're copying in a prompt; describe the look.

### Pacing
Image services rate-limit bursts. Make about 5-6 images per style per sitting. If a service says "unusual activity" or similar: stop, wait, and try once later. Never work around it.

## Level 3: + 2-3 short clips (optional, uses credits)
- Only where acting is the point: a face reacting, hands working, a creature moving.
- Start each clip from its still, one simple action, 4 seconds, camera still or one slow move.
- In Google Flow a 4-second clip on the cheapest video model is about 7 credits, and free accounts get a daily allowance. Tell the user the total before asking them to make any.
- In the page, place the clip as a muted `<video class="clip">` over its still and cut or dissolve to it.

## Every level
- Voice under about 40 words for 15 s (50-55 for fast styles). Spell out numbers.
- Real archive (documentaries): public-domain photos from Wikimedia Commons, the Library of Congress or NASA; check the licence field, skip ShareAlike and NonCommercial, credit on screen.
- A strict critic pass (`critic.md`) before every render, one fix round after it.
