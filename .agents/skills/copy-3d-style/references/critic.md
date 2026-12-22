# Strict critic pass

Snapshot one frame per shot (more for fast shots) and check each item. Fix, snapshot again, then render.

## Picture
- [ ] Nothing passes through anything else (limbs through tables, characters through walls, thighs into seats, text over faces).
- [ ] Hands and faces that should act actually move. If a still can't move them, frame them out, hide them behind the body, or use a level-3 clip.
- [ ] Limbs bend the right way (check rotation signs once; it's the most common character bug).
- [ ] Characters face the camera or the thing they look at, not the wall.
- [ ] Nothing important is cut off by the vertical frame (heads, floating words, held props).
- [ ] No blown-out whites or bloom halos; dark scenes are dark but the action is still readable (add a rim or moon light).
- [ ] Overlays (particles, text, arms) sit on the right spot in the image, also while the camera moves.
- [ ] No flat-colour frames: one colour everywhere usually means a script error, not a design.

## Text and sound
- [ ] Captions change exactly with the words, in the style's font, size and position, inside the safe area.
- [ ] Every number and fact on screen and in the voice is true.
- [ ] Voice fits the length; music sits under it; every cut or action that needs a sound has one.
- [ ] Loudness about -14 LUFS.

## Style
- [ ] Put a frame of ours next to a reference frame: palette, light, character design, camera distance, caption look. List every difference and fix the biggest two.
- [ ] Nothing from the channel itself appears (characters, logos, names, footage).
