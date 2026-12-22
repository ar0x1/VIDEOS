# Zack D. Films: photoreal 3D (vertical)

Channel: youtube.com/@zackdfilms
Reference videos: youtube.com/shorts/XlN1Ms4T6NU, youtube.com/shorts/ZQnJl6rQs50, youtube.com/shorts/X4HlBBPM6l0
Quality level: 3 (images + 2-3 clips). Tested score: 7.5/10 with images (code only: 4); clips untested.

## Best recipe (tested)
- Make the person once as a reference (photoreal CG character) and pass it with every image of them.
- One image per moment; mechanisms (a cutaway, an organ, a machine) as a separate image for each state, same framing, on the teal studio wall.
- Code: Zack's continuous camera, faked with a zoom-blur push into the next image and dissolves between states; particles, arrows and cyan rings placed on measured image coordinates; small white captions.
- Clips (level 3): 2-3 short clips where the person reacts or the mechanism moves.
- There is no free, clearly licensed rigged photoreal human: don't promise one. Poly Haven (CC0) is still right for textures and HDRIs in any 3D parts.

## Image prompt style line
Photorealistic 3D CGI render like a high-end animated explainer short: realistic skin, fabric and materials, soft diffused studio lighting, gentle depth of field, slightly wide lens, clean calm composition, a smooth teal-cyan studio wall where there is a background, vertical 9:16, no text, no letters.

## 1. The look in one line
Photoreal 3D people and objects (rendered like a soft, clean CG film) acting out a short "what really happens" story in one flowing camera move, often against a signature teal wall.

## 2. Picture
- Realistic rigged humans (skin with subsurface scattering, real hair, clothes with folds), realistic props (clay, matchsticks, guns, ceiling tiles), soft studio-like lighting, gentle depth of field, mild bloom.
- A teal/cyan background wall (#3fb3c4 family) in most interiors; warm wood and neutral greys elsewhere.
- Explaining effects: cyan glowing rings/trails that follow a moving object (bullet path), white thought bubbles, red outlines on the key object, small measurement overlays ("6 in").

## 3. Camera
- Almost no hard cuts: one continuous move that glides, whips or pushes through objects from beat to beat (the bullet video: 3 cuts in 31 s, the clay video: 0).
- Wide lens, close to the subject, often following an object in flight; slow push-ins on faces for reactions.

## 4. Story and voice
- Calm, slightly serious male narrator, about 2.6–2.8 words per second.
- Concrete step-by-step description of what physically happens ("it flew under a safety barrier, barely cleared a dirt wall, and punched straight through a building"), then a reveal ("You see, …").

## 5. Captions
- Two to four words at a time, white medium-bold sans with a soft dark outline/shadow, lower middle.

## 6. Sound
- Soft ambient music bed, realistic foley for every action (clicks, thuds, swallows), restrained.

## 7. Assets we may use (free and allowed)
- Poly Haven (CC0): HDRIs, PBR textures, props.
- The three.js example head scan "Infinite" by Lee Perry-Smith (CC BY 3.0, credit required).
- There is no free, clearly licensed, photoreal rigged full-body human on Poly Haven; Mixamo/three.js Xbot-style characters have licence limits. This is the main gap for this style in code.

## Rules from testing
- Without a rigged photoreal human, the person is the weakest part. Keep people small in frame or show only heads/hands, and give the time to objects and cutaways that code can do well.
- Turn the HDRI and exposure down: a white cabin plus a studio HDRI blows out.
- Photoreal stills from Flow (a character made once and reused) replace the primitive person; the CG cutaway is generated in each state (flat, bulging, tube open) and dissolved between.
- Code adds the Zack moves: a zoom-blur fly-through into the ear, particles on measured image coordinates, cyan rings.
