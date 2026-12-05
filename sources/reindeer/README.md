# Comet the reindeer: source

`make-reindeer.mjs` builds `reindeer.glb` from Three.js shapes: no outside art, so the pack is CC0.

```sh
# in a folder whose node_modules has three (a checkout of Perch works)
node make-reindeer.mjs reindeer.glb
```

Then put `reindeer.glb` next to `pet.json` (unzip `packs/reindeer/reindeer.zip` to get it) and zip the two files with `zip -X`.

What's in the model:

- Eight clips: Idle (a look round, an ear flick, a tail flick and a head toss that rings the bell), Walk, Run, Sit, Sleep, Hang (being carried), Fall and Prance (Perch's `happy`).
- `glow_nose`: a gentle emissive red. Perch releases after 0.1.4 brighten it, with a soft halo, at night or in dark mode.
- `perch_hat`: where wardrobe hats sit, between the antlers (Perch releases after 0.1.4).

`pet.json` sets `"voice": "jingle"`, so a tap rings sleigh bells in Perch releases after 0.1.4. Older versions ignore the new parts and Comet is simply quiet and hatless.
