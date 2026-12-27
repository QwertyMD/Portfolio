# Portfolio

[aaryandhakal.com.np](https://aaryandhakal.com.np)

Ten projects, shown in two places. The opening screen is split between them, half and half, and either half opens to the full screen:

| World | How you move |
| --- | --- |
| Space | Pick a galaxy, then fly Cassini between planets, one per project |
| Dashain | Fly a paper kite over Ghandruk and cut the strings of the others |

`#/list` shows every project on one page, and is what browsers without WebGL 2 get.

## Running it

```sh
npm install
npm run dev
npm run build
npm run deploy   # builds and pushes dist to gh-pages
```

## Where things are

- `src/content.js`: name, links, projects, picture descriptions and credits. All text about Aaryan is here.
- `src/engine/`: canvas, loop, input, sound, loading, post-processing, world changes.
- `src/worlds/`: `home.js`, `space/` and `dashain/`. Each exports `createWorld(ctx)`, which returns `update`, `render`, `resize`, `goTo` and `dispose`. `planet.js` draws every planet, Earth included.
- `src/ui/`, `src/styles/`: the React layer on top.
- `public/projects/`: one 1600x1000 picture per project, and a 48x30 copy in `tiny/` for the coloured background of the list.

### Adding a project

Add it to `PROJECTS` and `PICTURES` in `src/content.js` with a new `id`. Put its picture in `public/projects/` and a small copy (192×120, already blurred and at half brightness, as it only colours the room) in `public/projects/tiny/`. Then give the `id` a planet in `space/bodies.js` and a kite in `dashain/kite.js`.

### Keys

`1` and `2` change world, `Q` and `E` step through projects, `L` opens the list, `Esc` goes back.

### The mountains

`public/dashain/height.webp` holds elevation around the viewpoint in rings: 600 directions by 396 distances (`dashain/rings.js`), stored as `(metres + 500) * 7` in red and green. Blue marks points that can be seen. `ground.avif` is Sentinel-2 colour with the morning sun already worked in.

## Credits

- Planet maps: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0
- Milky Way: [ESO/S. Brunier](https://www.eso.org/public/images/eso0932a/), CC BY 4.0
- Galaxies M101, M51 and NGC 1300: [NASA, ESA and Hubble](https://esahubble.org/images/), CC BY 4.0
- Earth imagery and the Cassini model: NASA
- Annapurna: contains modified Copernicus Sentinel data 2020; elevation from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (SRTM and others)
- Sky, stone and wood: [Poly Haven](https://polyhaven.com/), CC0
- Photographs for the two private projects: StockSnap and rawpixel, CC0
- Mona Sans and Anek Devanagari: SIL Open Font License

Every `.avif` in `public/space/` and `public/dashain/` has a small copy under `small/`. A world opens with the small ones, then `engine/net.js` fetches the full ones in order of need. To replace a picture:

```sh
avifenc -q 60 picture.png public/space/name.avif
magick picture.png -resize 1024x small.png && avifenc -q 45 small.png public/space/small/name.avif
```
