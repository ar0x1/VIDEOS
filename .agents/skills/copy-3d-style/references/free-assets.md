# Free assets and their licences

Credit every asset in `styles/<name>/CREDITS.md` and in the video description when the licence asks for it.

| What | Where | Licence | Notes |
|---|---|---|---|
| Voice | `npx hyperframes tts` (Kokoro-82M, runs on your computer) | Apache 2.0 model | Needs `pip install kokoro-onnx soundfile`; first run downloads the model (about 340 MB) |
| Sound effects | `scripts/openverse.py search "<sound>"` (Openverse, mostly Freesound) | CC0 or CC BY only | The script refuses other licences and writes the credit line |
| Sound effects, offline | HyperFrames bundled library (whoosh, pop, click, chime, riser, impact...) | See its CREDITS.md | Used automatically when Openverse is offline |
| Music | `scripts/openverse.py search "<mood>" --music` (mostly Jamendo) | CC BY | Credit the artist |
| HDRIs, textures, 3D props | polyhaven.com | CC0 | No rigged humans there |
| Maps | Natural Earth (naturalearthdata.com) | Public domain | Use the GeoJSON land or countries files |
| Archive photos | Wikimedia Commons, Library of Congress, NASA | Check each file | Public domain or CC BY only; skip ShareAlike and NonCommercial; credit on screen |
| Images and clips you generate | Google Flow (flow.google.com) or your agent's image tool | Your own generations | Images were free (0 credits) when tested; clips use credits |
