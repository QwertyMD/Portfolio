import * as THREE from "three";

const url = (path) => `${import.meta.env.BASE_URL}${path}`;
const loader = new THREE.ImageBitmapLoader();
loader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });

const cache = new Map();

// Returns the texture straight away; `tex.ready` settles once it has a picture.
// Decoding happens off the main thread. A world that throws a texture away only
// lets go of it: the next world may ask for the same one, and `sweep` clears up
// whatever nobody claimed.
export function photo(path, { srgb = true, repeat = false, clampY = true, mip = true, aniso = 8 } = {}) {
  const key = [path, srgb, repeat, clampY, mip, aniso].join();
  const held = cache.get(key);
  if (held) {
    held.unclaimed = false;
    return held;
  }
  const tex = new THREE.Texture();
  tex.flipY = false;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat && !clampY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = mip;
  tex.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  tex.anisotropy = aniso;
  const free = tex.dispose.bind(tex);
  tex.dispose = () => (tex.unclaimed = true);
  tex.free = () => {
    cache.delete(key);
    free();
    tex.image?.close?.();
  };
  tex.ready = loader
    .loadAsync(url(path))
    .then((bitmap) => {
      tex.image = bitmap;
      tex.needsUpdate = true;
      return tex;
    })
    .catch((e) => {
      console.warn("Could not load", path, e);
      cache.delete(key);
      return tex;
    });
  cache.set(key, tex);
  return tex;
}

export function sweep() {
  for (const tex of [...cache.values()]) if (tex.unclaimed) void tex.ready.then(() => tex.unclaimed && tex.free());
}

// Raw pixels, top row first. Decoded and scaled off the main thread.
export async function pixels(path, width) {
  const blob = await (await fetch(url(path))).blob();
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

export const asset = url;

// Wait for what the first picture needs, but never hold the visitor hostage.
export const settle = (list, ms = 9000) => Promise.race([Promise.all(list.map((t) => t.ready ?? t)), new Promise((r) => setTimeout(r, ms))]);

// Fetch files a world will want, so that they are already here when it opens.
export function prefetch(paths) {
  if (navigator.connection?.saveData) return;
  for (const p of paths) {
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = p.endsWith(".glb") ? "fetch" : "image";
    link.href = url(p);
    link.onload = link.onerror = () => link.remove();
    document.head.append(link);
  }
}
