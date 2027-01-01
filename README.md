# Portfolio

[aaryandhakal.com.np](https://aaryandhakal.com.np)

Eight projects by Aaryan Dhakal. The landing page shows a sunrise over Nepal. Select the satellite for a random project, the Moon for this site's project page, or the Itahari marker for contact details.

| Route | View |
| --- | --- |
| `#/` | Home with a live Nepal clock |
| `#/list` | Project index with screenshots and links |
| `#/contact` | Email and social profiles |
| `#/space` | Galaxy map and interactive flight |
| `#/space/ridge` | A direct link to a project in orbit |

Flight uses WebGL 2. Browsers without it can use the landing page, project index and contact page. Sound starts only when enabled.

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
- `src/worlds/space/` contains the flight scene, the spacecraft and the galaxy map. `planet.js` draws the planets.
- `src/ui/` and `src/styles/` contain the interface.
- `public/projects/` contains a 1600×1000 screenshot per project, blurred copies in `tiny/` for the index background and three small previews in `deck/` for home.

### Landing artwork

The landing page uses pre-rendered artwork so it can display immediately without loading Three.js. To regenerate the artwork from the local maps, run the following in the browser console with Vite running.

```js
const art = await (await import("/src/worlds/home.js")).renderBackdrop()
for (const [name, url] of Object.entries(art)) {
  const a = document.createElement("a")
  a.href = url
  a.download = name + ".webp"
  a.click()
}
```

Place both downloads in `public/space/`. The Itahari marker in `src/styles/home.css` uses the projection in `home.js`.

### Adding a project

Add an entry to `PROJECTS` and `PICTURES` in `src/content.js`. Add a screenshot and a darkened, blurred 192×120 copy to the matching directories. Give the project a planet in `space/bodies.js` using the same ID.

### Keys

`1` opens space, `Q` and `E` step through projects in flight, `L` opens the index, `C` opens contact and `Esc` goes back. Use the up and down keys to browse the desktop index.

## Credits

- Planet maps: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0
- Milky Way: [ESO/S. Brunier](https://www.eso.org/public/images/eso0932a/), CC BY 4.0
- Galaxies M101, M51 and NGC 1300: [NASA, ESA and Hubble](https://esahubble.org/images/), CC BY 4.0
- Earth imagery and the Cassini model: NASA
- Annapurna: contains modified Copernicus Sentinel data 2020; elevation from [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (SRTM and others)
- Sky, stone and wood: [Poly Haven](https://polyhaven.com/), CC0
- Photographs for the two private projects: StockSnap and rawpixel, CC0
- Mona Sans: SIL Open Font License

Every `.avif` in `public/space/` has a small copy under `small/`. A world opens with the small ones, then `engine/net.js` fetches the full ones in order of need. To replace a picture:

```sh
avifenc -q 60 picture.png public/space/name.avif
magick picture.png -resize 1024x small.png && avifenc -q 45 small.png public/space/small/name.avif
```
