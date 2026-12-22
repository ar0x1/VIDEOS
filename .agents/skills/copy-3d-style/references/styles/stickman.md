# Rick's Clips: 2D stickmen in 3D sets (vertical)

Channel: youtube.com/@RicksClips3000
Reference videos: youtube.com/shorts/NpRAk-5VKlo, youtube.com/shorts/7dGWuCeZ8Ic, youtube.com/shorts/VS1Z_Q-Klt8
Quality level: 2 (free images + code). Tested score: 8/10 (code only: 6).

## Best recipe (tested)
- Images: the empty set from 3-4 angles (wide, close at prop height, high angle) plus a lights-off version made in code from the lit one. Ask for "no people, no characters" and empty floor where they'll stand.
- Characters: drawn by code on a 2D canvas every frame (head, bean body, stick limbs with shoulder/elbow/hip/knee angles, swappable faces and emotes), composited onto the image with a blurred contact shadow and a blue tint in the dark. About 0.25 of frame height at sofa depth, 0.4 in the foreground.
- Props the characters touch are cut out of the image with a polygon mask so they can be lifted and carried.
- Captions one word at a time; cut every 1-3 s; one slow move per shot.

## Image prompt style line
Stylised 3D animation render with detailed realistic textures and soft cinematic lighting like a high-end Blender short film, warm practical lights with cool blue shadows, slightly wide lens, empty floor space in the foreground, vertical 9:16, no people, no characters, no text.

## 1. The look in one line
Flat 2D cartoon characters (white round heads, bean bodies, stick limbs) standing inside detailed, softly lit, slightly painterly 3D sets. The contrast between the flat character and the rich 3D world is the whole style.

## 2. Characters (always 2D, never shaded like 3D)
- **Head**: big, slightly tall white oval, about 40% of the character's height. Thick black outline (about 3% of the head width). No ears, no nose.
- **Face**: two small black dot eyes, thick short brows that carry the emotion, a single-line mouth (smirk, flat line, open "O", teeth grin). Emotes: a blue sweat drop on the forehead, "!" or "Z z z".
- **Hair/hat**: one simple shape on top (a brown tuft, a bun with a pin, a cap, a beanie). Accessories identify people: sunglasses, a moustache, a guard cap.
- **Body**: a bean/pear-shaped torso in one bold colour (yellow shirt, orange jumpsuit, blue robe), black outline, a small detail (name tag, flag patch, two buttons, a belt).
- **Limbs**: thin black sticks (about 2% of the height), no hands or feet, just rounded stick ends. Elbows and knees bend; poses are clear and readable (hands on hips, pointing, tiptoe, arms up).
- They are lit like stickers: flat colour, only darkened or tinted when the whole scene goes dark or coloured. A soft contact shadow on the floor sells that they stand in the set.

## 3. Sets and lighting (always 3D)
- Real 3D rooms and places built for each line of the story: checker tile floors, porcelain, brass vault doors, stone castles, cutaway cross-sections of the ground. Materials have texture (wood grain, tiles, carpet patterns, worn paint), not flat colour.
- Lighting is cinematic and motivated: a window or a door as the key light, warm practicals (lamps, torches, string lights), cool blue fill or moonlight, visible light beams and bloom on bright points, soft shadows. Night scenes go deep blue with one warm or white source.
- Colour: rich but soft, slightly hazy, mid-contrast. Warm/cool split in almost every frame.

## 4. Camera and shot direction
- Vertical 9:16. A cut every 1–6 s (median about 2.5 s); a new angle on almost every clause of the script.
- Wide lens, low or eye-level angle, the character in the lower-middle third, the set filling the frame above them.
- Every shot has one slow move: a gentle push in, a slow truck sideways, a small orbit or a pull back for a reveal. Nothing static, nothing fast.
- Close-ups for reactions (head fills the upper half), wides for geography, cutaways/cross-sections to explain.
- Frame 0 is a composed shot with the hero already in it (it is the thumbnail).

## 5. Script (how it grows from one idea)
- Third person, past tense, present-tense twist allowed. About 2.5–3 words per second.
- Line 1 is the premise with a surprise in it ("He dug a tunnel under his cell, but it didn't lead to freedom").
- Then a chain of "but / so / then" beats, each one a new picture, escalating.
- A reversal near the end that re-explains everything ("You see, …"), landing on a final image that is a joke or a twist.

## 6. Captions
- One to two words at a time, centred, at about 70% of the frame height.
- Heavy white sans (Montserrat ExtraBold-like), thick black outline plus a soft drop shadow. About 7.5% of the frame width tall (about 80 px at 1080 wide).
- The word changes exactly when it is spoken. Punctuation stays on the word.

## 7. Sound
- A clear, slightly fast female TTS narrator, dry, loud (about -17 dBFS average).
- A quiet music bed under it (about 15 dB below the voice); playful or tense depending on the story.
- Many short SFX: dings and pops on key words and on each cut, plus literal foley (footsteps, switches, splashes), about one every 1.5–2 s.

## 8. What we copy vs what we never copy
Copy: the flat-character-in-3D-world idea, proportions, emotes, lighting style, shot rhythm, caption style, script structure.
Never copy: Rick's actual characters, names, outfits with his name tags, logos or any footage.

## Rules from testing
- White heads + bloom blow out: bloom threshold about 0.97, character white at about 0.93.
- Define limb angles per side (positive = outward), then check one snapshot: the first pass had arms bending backwards.
- When the lights go out, dim the environment map too and add a moonlight pool on the subject, or the room stays lit / the action becomes unreadable.
- Frame vertical shots wider than feels natural; the hero was cut off at the edge in the first pass.
- Rick-level sets come from free Flow stills of the empty room (wide, close, high angle, lights off); our characters stay code-drawn and animated, composited with a blurred contact shadow and a blue tint in the dark.
- Anything a character touches (the slice) is cut out of the still with a polygon mask so it can be lifted.
- Keep the characters' scale consistent with the furniture: about 0.25 of frame height at sofa depth, 0.4 in the foreground.
