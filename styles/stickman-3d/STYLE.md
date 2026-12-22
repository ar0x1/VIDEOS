# STYLE.md — ar0x (Stickman in 3D Sets, AROX adaptation)

> Status: **Draft v1.2 — frame-verified. AROX v2 DETAILED character selected by user 2026-12-22 (`assets/characters/arox-v2-detailed.png`, option 2). Gate 3 visual approved.**
> Based on the skill's tested guide (`.agents/skills/copy-3d-style/references/styles/stickman.md`,
> author's tested score 8/10) + **measured study of the 3 actual reference videos** (below).
> Rule: copy the *style* only. AROX, side characters, sets and stories are our own.

## 1. Reference videos — verified from files in this repo

User uploaded the 3 guide videos at repo root (commit `a97fd54`). All 480×854, 30 fps, vertical:

| ID | Title | Duration | Views (22 Dec 2026) | Script pace (transcript) |
|---|---|---|---|---|
| `NpRAk-5VKlo` | Why Astronauts Can't Flush in Space | 61.3 s | 1.28 M | ~185 words ≈ 3.0 w/s |
| `7dGWuCeZ8Ic` | The Prisoner Who Tunneled Into a Bank | 55.4 s | 1.37 M | ~175 words ≈ 3.2 w/s |
| `VS1Z_Q-Klt8` | The Ancient Jar That Warned an Empire | 64.9 s | 37.1 M | ~205 words ≈ 3.2 w/s |

Local study artifacts (git-ignored, reference only — never published):
`frames/<id>-sheet.jpg` contact sheets (1 frame / 2 s) + `frames/<id>-<sec>.jpg` samples.

## 2. What the frames confirm (visual measurements)

- **Characters = exactly the guide spec:** big white oval head (~40% of height), dot/arc eyes,
  brows + single-line mouth carry emotion, hair/hat = identity (guard caps, hair tufts),
  bean torso in one bold colour with a tiny detail (name tag, buttons), thin black stick
  arms/legs with elbow/knee bends, rounded ends, no fingers/feet detail.
  Sampled frame: foreground character ≈ 40% of frame height.
- **Sets:** detailed 3D rooms/places with real textures (checker tiles, brass vault door,
  stone, rocket ship panels), warm practicals + cool blue fill, windows/screens as light
  sources, slight haze. Night scenes go deep blue with one warm/key source + rim light.
- **Camera:** in the 2-second contact sheets almost every sample is a **new angle/composition**
  → effective rhythm ≈ **1 new shot every 1.5–2.5 s**, mixing hard cuts with continuous
  push/orbit moves. (FFmpeg scene-detector undercounts these — threshold 0.3 gave only
  7/1/1 cuts because transitions are animated moves, not hard scene changes. Trust the sheets.)
- **Captions:** **1 word at a time** (occasionally 2), centred horizontally at **~71% of frame
  height** (sampled: "toilet" at 480×854), heavy white sans, thick black outline + soft shadow,
  letter height ≈ 6–7% of frame width. Punctuation stays on the word.
- **Frame 0** is a composed hero shot (character + problem prop visible) = thumbnail frame.

## 3. Script structure (from transcripts — all 3 videos)

1. **Line 1 = premise + surprise.** "He dug a tunnel under his cell, yet it didn't lead out
   to freedom…" No intro — the contradiction is the hook.
2. **Escalation:** "but / so / then" beats, each beat = one new picture/angle.
3. **Reversal:** a "You see, …" turn re-explains everything (flush = rocket kick;
   guards *gave* him the shovel; jar = earthquake alarm).
4. **Final line = payoff image** reframing the opening.
5. Third person, past tense; one narrator at ~3 words/sec.

**ar0x adaptation:** same skeleton, everyday comedy instead of science facts.
Line 1: premise + impossible situation → worse tries escalate → "You see…" reversal →
deadpan payoff. AROX is *inside* the story as the MC it happens to.

## 4. Brand MC — AROX v2 Character Bible (in-video version)

Source art: user original (`assets/characters/arox-original.png`). **Locked in-video design:
the DETAILED AROX selected by the user (`assets/characters/arox-v2-detailed.png`)** — full flowing
robe, rings, orb, chains and layered sleeves kept detailed (user explicitly rejected over-simplifying).
Production implication: a character this detailed is built per-shot (generated images using the v2
art as the standing character reference, Zelva/Zack-style recipe) with code adding camera moves,
glow/particles/captions — not pure code-drawn stick limbs. Small acting beats use image pairs
(same framing, expression/pose change) dissolved in code.

| Element | v2 spec |
|---|---|
| Head | Glossy black sphere head, dark outline, **purple rim-light arc** on one side (separates from dark *and* bright sets); rings extend well beyond the head |
| Face | **Glowing purple 4-point star** centred on face = expression system: calm star / shrunk-split dots (surprised) / tilted star (annoyed) / spinning star (excited) / dim star (sad) + floating emotes (!, ?, sweat drop, Z) |
| Rings | **Two thin planet rings** tilted around head, lavender-purple — slowly rotating in code overlays where possible; ring spread/tilt sells emotion. Signature motion |
| Body | **Detailed layered robe kept:** black/white/purple flowing robe with pointed collar, silver-purple trim, diamond pendant, hanging chains and long ribbon strips (clean readable shapes, as in selected art) |
| Arms | Wide layered sleeves with elegant dark hands. Poses per shot: presenting orb, point, arms-up shrug (signature ending), sleeve-to-forehead |
| Lower body | **Floats, no legs:** pointed flowing robe hem, soft purple glow beneath, contact shadow blob, gentle bobbing = brand movement |
| Prop | Small glowing purple planet orb with mini ring, held/floating by his hand — signature prop, present in most scenes |
| Scale | Foreground hero ≈ 0.45–0.60 of frame height including rings/ribbons; mid-ground ≈ 0.30 |
| Palette | Body `#12141c`, glow `#a855f7`, rim `#d8c4ff`, star white→purple core |

**Hard rules:** (1) AROX in Frame 0 every video, recognisable in <1 s. (2) Same proportions/
colours/rings every episode — only pose, star-expression, ring speed, situation change.
(3) Side humans = normal guide stickmen (white head, bean body, stick limbs); AROX is the
only cosmic character. (4) Signature ending: deadpan shrug to camera, rings slow.
(5) Design changes happen in this bible once, then freeze. (6) Every AROX shot image is generated
with `arox-v2-detailed.png` as reference + the same character prompt block (sphere head, star face,
twin rings, layered black-purple robe, chains/ribbons, floating hem, purple orb) so he stays identical.

## 5. Captions / voice / sound (English, guide defaults)

- Captions as measured in §2, synced word-by-word (word timestamps from voice).
- Voice: clear, slightly fast English TTS narrator ~3 w/s, dry. Music bed ~15 dB under voice.
  SFX pops/dings on key words + literal foley every ~1.5–2 s. Loudness ≈ −14 LUFS.
- Video 1 is a night interior: deep-blue set + one warm lamp + AROX purple glow as 2nd light
  (code darkens the lit set image — same framing guaranteed).

## 6. Copy vs never copy

- **Copy (style only):** flat-character-in-rich-3D-world contrast, proportions, shot rhythm,
  caption style, script skeleton, SFX density.
- **Never copy:** Rick's Clips characters, names, outfits/name-tags, logos, footage, exact
  layouts, reference frames in output, or their story topics.

## 7. Risks noted for our build

- AROX too dark in night scenes → rim arc + glow + shadow blob (already in spec).
- Sleeve-arm bends wrong way → check one snapshot early (guide's #1 bug).
- Rings cropped in vertical close-ups → keep ring tips inside frame at 0.45 scale.
- Demo target: honest ~7+/10 vs references (guide recipe reached 8/10 in author's test).

## Gate

- [x] **Gate 3 visual: PASSED** — user selected the detailed AROX v2 (`arox-v2-detailed.png`, option 2)
      on 2026-12-22 and asked for the detailed treatment "in style".
- [ ] Next: Phase 4 script — "Winter night — one blanket, four friends" (AROX version),
      then per-shot image prompts using the v2 art as standing reference.
