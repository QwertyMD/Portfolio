import * as THREE from "three";
import { grab, hurry, queue, smallOf } from "./net";
import { sharpen } from "./warm";

const decode = (blob) => createImageBitmap(blob, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
const cache = new Map();

// Returns the texture straight away. `tex.ready` settles once it has a picture,
// if only the small copy; `tex.sharp` once it has the full one. With `hold` the
// full one is not fetched until someone calls `want`.
// A world that throws a texture away only lets go of it: the next world may ask
// for the same one, and `sweep` clears up whatever nobody claimed.
export function photo(path, { srgb = true, repeat = false, clampY = true, mip = true, aniso = 8, hold = false } = {}) {
  const key = [path, srgb, repeat, clampY, mip, aniso].join();
  const held = cache.get(key);
  if (held) {
    held.unclaimed = false;
    if (!hold) held.improve();
    return held;
  }
  const make = () => {
    const t = new THREE.Texture();
    t.flipY = false;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.wrapT = repeat && !clampY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.generateMipmaps = mip;
    t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    t.anisotropy = aniso;
    return t;
  };
  const tex = make();
  tex.path = path;
  const free = tex.dispose.bind(tex);
  tex.dispose = () => (tex.unclaimed = true);
  tex.free = () => {
    tex.gone = true;
    cache.delete(key);
    free();
    tex.image?.close?.();
  };
  const first = smallOf(path);
  tex.ready = grab(first)
    .then(decode)
    .then((bitmap) => {
      tex.image = bitmap;
      tex.needsUpdate = true;
      return tex;
    })
    .catch((e) => {
      console.warn("Could not load", first, e);
      return tex;
    });
  let improving = first === path ? tex.ready : null;
  tex.improve = () => {
    improving ??= queue(path, () => tex.unclaimed)
      .then(async (blob) => {
        // Let go of before its turn came; it can be asked for again.
        if (!blob) return (improving = null);
        await tex.ready;
        const bitmap = await decode(blob);
        if (tex.gone) return bitmap.close();
        await sharpen(tex, bitmap, make);
        tex.improved = true;
      })
      .catch((e) => console.warn("Could not load", path, e));
    return improving;
  };
  if (!hold) tex.improve();
  Object.defineProperty(tex, "sharp", { get: () => improving ?? tex.ready });
  cache.set(key, tex);
  return tex;
}

// Fetch the full pictures of these, ahead of all others.
export function want(textures) {
  for (const t of textures) t.improve?.();
  hurry(textures.map((t) => t.path));
}

export function sweep() {
  for (const tex of [...cache.values()]) if (tex.unclaimed) void tex.ready.then(() => tex.unclaimed && tex.free());
}

// Raw pixels, top row first. Decoded and scaled off the main thread.
export async function pixels(path, width) {
  const blob = await grab(path);
  const options = { premultiplyAlpha: "none", colorSpaceConversion: "none" };
  if (width) Object.assign(options, { resizeWidth: width, resizeQuality: "medium" });
  const bitmap = await createImageBitmap(blob, options);
  const { width: w, height: h } = bitmap;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.drawImage(bitmap, 0, 0);
  bitmap.close();
  return g.getImageData(0, 0, w, h);
}

// Wait for the small copies: the world can open once these are in.
export const settle = (list, ms = 20000) => Promise.race([Promise.all(list.map((t) => t.ready ?? t)), new Promise((r) => setTimeout(r, ms))]);

// Full pictures that are nearly here are worth a moment more, so that they do
// not change before the visitor's eyes.
export const linger = (list, ms = 700) => Promise.race([Promise.all(list.map((t) => t.sharp)), new Promise((r) => setTimeout(r, ms))]);
