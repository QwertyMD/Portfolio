import * as THREE from "three";
import { rng } from "./math";

// Noise worked out once per visit and then looked up, because clouds and hills
// ask for it many times per pixel. Red is one octave over 64 cells, green five
// octaves over 32.
export const SAMPLED = /* glsl */ `
  uniform sampler2D uNoise;
  float vnoise(vec2 p){ return texture2D(uNoise, p/64.).r; }
  float fbm(vec2 p){ return texture2D(uNoise, p/32.).g; }`;

let baked = null;

export function bakedNoise() {
  if (baked) return baked;
  const n = 512;
  const r = rng(9);
  const grid = Float32Array.from({ length: n * n }, () => r());
  const value = (x, y, cells) => {
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const u = (x - i) ** 2 * (3 - 2 * (x - i));
    const v = (y - j) ** 2 * (3 - 2 * (y - j));
    const at = (a, b) => grid[((j + b) % cells) * n + ((i + a) % cells)];
    return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
  };
  const data = new Uint16Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const o = (y * n + x) * 4;
      data[o] = THREE.DataUtils.toHalfFloat(value((x / n) * 64, (y / n) * 64, 64));
      let sum = 0;
      for (let k = 0, c = 32, a = 0.5; k < 5; k++, c *= 2, a /= 2) sum += a * value((x / n) * c, (y / n) * c, c);
      data[o + 1] = THREE.DataUtils.toHalfFloat(sum);
    }
  }
  baked = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.HalfFloatType);
  baked.wrapS = baked.wrapT = THREE.RepeatWrapping;
  baked.magFilter = THREE.LinearFilter;
  baked.minFilter = THREE.LinearMipmapLinearFilter;
  baked.generateMipmaps = true;
  baked.needsUpdate = true;
  // Shared by every world, so no world may throw it away.
  baked.dispose = () => {};
  return baked;
}
