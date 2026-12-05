# Perch pet gallery

Community pets for [Perch](https://github.com/AgentSkillDeck/perch), the desktop pet that sits on your screen.

Also from AgentSkillDeck: [Perch](https://agentskilldeck.github.io/perch/), a free 3D desktop pet for Mac, Windows and Linux.

[![Support me on Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/laxsociety)

To browse them, open Perch, go to **Den › Gallery** and click **Browse pets**. Perch downloads nothing until you click. In kid-safe mode, only pets marked kid-safe are shown.

Every pet here is free. Pet makers are credited by name in Perch.

## What's in this repo

```
index.json                 the list Perch reads
packs/<id>/<id>.zip        the pet pack (pet.json + sprite sheet or .glb)
packs/<id>/preview.png     the picture on the card (.png, .gif, .webp or .jpg)
sources/<id>/              optional: how a pack was made (never downloaded by Perch)
```

Packs are **data only**: pictures, models and a `pet.json`. Perch copies only `.json`, `.png`, `.webp`, `.jpg`, `.glb`, `.gltf` and `.bin` files. Before installing, it checks each download against the `size` and `sha256` in `index.json`. Nothing from a pack is ever run.

## Share your pet

1. Make a pack that imports cleanly with **Import pet…** in Perch. The pack format is in [docs/PET_FORMAT.md](https://github.com/AgentSkillDeck/perch/blob/main/docs/PET_FORMAT.md).
2. Zip it, with `pet.json` at the top of the zip or inside one folder. Keep it under 32 MB; most 2D pets are under 1 MB.
3. Add a preview image: square, up to 2 MB. 256×256 is plenty.
4. Fork this repo and add `packs/<id>/<id>.zip` and `packs/<id>/preview.png`.
5. Add your entry to `index.json`. Get the checksum and size with:

   ```sh
   shasum -a 256 packs/<id>/<id>.zip     # Windows: certutil -hashfile packs\<id>\<id>.zip SHA256
   wc -c < packs/<id>/<id>.zip
   ```

6. Open a pull request. Say where the art came from and confirm you can share it under the licence you name.

A maintainer reviews every pull request by hand. They import the pack, look at every frame, check the licence, and decide whether the pet is `kidSafe`. Please leave `kidSafe` out of your entry; the maintainer adds it.

### Example entry

```json
{
  "id": "pixel-fox",
  "name": "Pixel Fox",
  "author": "Your Name",
  "authorUrl": "https://github.com/your-name",
  "licence": "CC-BY-4.0",
  "description": "A small orange fox who naps a lot.",
  "type": "sprite",
  "preview": "https://raw.githubusercontent.com/AgentSkillDeck/perch-gallery/main/packs/pixel-fox/preview.png",
  "download": "https://raw.githubusercontent.com/AgentSkillDeck/perch-gallery/main/packs/pixel-fox/pixel-fox.zip",
  "sha256": "<64 hex characters from shasum -a 256>",
  "size": 48213
}
```

The full schema and rules: [docs/GALLERY_INDEX.md](https://github.com/AgentSkillDeck/perch/blob/main/docs/GALLERY_INDEX.md).

## Make your own pack

A pack is a small folder: a `pet.json` that tells Perch about your pet, and either a sprite sheet (2D) or a `.glb` model (3D). No code, no installers, just pictures and a bit of JSON.

1. **Start from an example.** For 2D, copy [`examples/my-first-pet`](https://github.com/AgentSkillDeck/perch/tree/main/examples/my-first-pet) and draw over the ghost frames in any pixel editor. For 3D, start from [`examples/gltf-pet`](https://github.com/AgentSkillDeck/perch/tree/main/examples/gltf-pet) and bring a rigged `.glb` with at least an idle and a walk animation.
2. **Give it a name and an `id`.** The `id` is lowercase, like `pixel-fox`, and must not be a built-in pet's.
3. **Try it at home first.** In Perch, open **Den › Pet › Import pet…** and pick your folder. Tap it, throw it, feed it, leave it alone for a bit. Import again whenever you change something.
4. **Add a few nice touches (optional).** Lines in `quips` give it a personality. A `voice` such as `"jingle"` or `"chime"` gives it a sound when tapped. In a 3D model, an empty node named `perch_hat` gives it somewhere to wear a hat, and a material called `glow_something` glows softly at night. The details are in [docs/PET_FORMAT.md](https://github.com/AgentSkillDeck/perch/blob/main/docs/PET_FORMAT.md).
5. **Share it** with the steps above.

[`packs/reindeer`](packs/reindeer) is a worked example: Comet the reindeer is a 3D pack with a glowing nose, a hat spot and a jingle. It was built entirely from code, and [`sources/reindeer/make-reindeer.mjs`](sources/reindeer/make-reindeer.mjs) is the recipe if you'd like to see how. The recipe isn't part of the pack; packs never contain scripts.

## Rules

- Share original art, or art under a licence that allows sharing (CC0, CC-BY, CC-BY-SA, …). Name the licence in `licence`.
- Don't share characters you don't own or have permission to use.
- Nothing adult or hateful. Pets marked `kidSafe` must be fine for young children.
- No scripts or programs in a zip, even though Perch would ignore them.

## Takedowns

If a pet here uses your work without permission, open an issue and it will be removed.

## Licence

Each pet keeps its own licence, given in its `licence` field. The repo's own files (this README, `index.json`) are CC0.
