import * as THREE from "three";

// Getting a world ready without holding up the loading animation. Everything
// that would otherwise land on its first frame is spread over many.

let last = 0;

// Call between pieces of work: gives the page a frame if this one is used up.
export async function breathe(budget = 6) {
  if (performance.now() - last < budget) return;
  await new Promise((r) => requestAnimationFrame(r));
  last = performance.now();
}

// The GPU has a queue of its own. Work handed over faster than it is done piles
// up there, and the animation waits behind it, so stay at most three steps ahead.
const pendingByRenderer = new WeakMap();
async function keepPace(renderer, budget) {
  const pending = pendingByRenderer.get(renderer) ?? [];
  pendingByRenderer.set(renderer, pending);
  const gl = renderer.getContext();
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!fence) return breathe(budget);
  gl.flush();
  pending.push(fence);
  await breathe(budget);
  const giveUp = performance.now() + 500;
  while (pending.length > 2) {
    if (gl.getSyncParameter(pending[0], gl.SYNC_STATUS) === gl.UNSIGNALED && performance.now() < giveUp) await breathe(0);
    else gl.deleteSync(pending.shift());
  }
}

const uploadable = (t) => t?.isTexture && !t.isRenderTargetTexture && !t.isCubeTexture && (t.isDataTexture || t.image?.width > 0);

export function texturesOf(scene) {
  const found = new Set();
  const look = (m) => {
    for (const v of Object.values(m)) if (uploadable(v)) found.add(v);
    if (m.uniforms) for (const u of Object.values(m.uniforms)) if (uploadable(u.value)) found.add(u.value);
  };
  scene.traverse((o) => {
    if (Array.isArray(o.material)) o.material.forEach(look);
    else if (o.material) look(o.material);
  });
  return found;
}

const STRIP = 768 * 1024;

// Set by the stage: where to send pictures that arrive while a world is live.
export const live = { renderer: null, busy: () => true };

// Big pictures go over in strips, a few milliseconds each, instead of all at once.
async function uploadInStrips(renderer, tex) {
  const { width, height } = tex.image;
  const mips = tex.generateMipmaps;
  // Not known to the renderer, so its pixels are read from the picture itself.
  const picture = new THREE.Texture(tex.image);
  const region = new THREE.Box2();
  const at = new THREE.Vector2();
  tex.source.dataReady = false;
  renderer.initTexture(tex);
  tex.source.dataReady = true;
  try {
    for (let y = 0, end; y < height; y = end) {
      // Smaller helpings while the world is moving too.
      end = Math.min(height, y + Math.max(1, Math.floor((live.busy() ? STRIP : STRIP / 3) / width)));
      region.min.set(0, y);
      region.max.set(width, end);
      // Smaller sizes are made once, after the last strip.
      tex.generateMipmaps = mips && end === height;
      renderer.copyTextureToTexture(picture, tex, region, at.set(0, y));
      await keepPace(renderer, 5);
    }
  } finally {
    tex.generateMipmaps = mips;
  }
}

// Trade a small picture for the full one. The full one goes over out of sight,
// then the two change places inside the renderer in one step.
let turn = Promise.resolve();
export function sharpen(tex, bitmap, make) {
  turn = turn.then(async () => {
    const { renderer } = live;
    if (tex.gone || !renderer) return bitmap.close();
    const known = renderer.properties;
    if (uploadable(tex)) renderer.initTexture(tex);
    else {
      // The small copy never came.
      tex.image = bitmap;
      tex.needsUpdate = true;
      return uploadInStrips(renderer, tex);
    }
    const full = make();
    full.image = bitmap;
    full.needsUpdate = true;
    await uploadInStrips(renderer, full);
    if (!tex.gone) {
      const a = known.get(tex);
      const b = known.get(full);
      const old = { ...a };
      const next = { ...b };
      for (const k of Object.keys(a)) delete a[k];
      for (const k of Object.keys(b)) delete b[k];
      Object.assign(a, next);
      Object.assign(b, old);
      [tex.source, full.source] = [full.source, tex.source];
      [tex.version, full.version] = [full.version, tex.version];
    }
    full.dispose();
    full.image?.close?.();
  });
  return turn;
}

const sent = new WeakMap();

export async function upload(renderer, textures) {
  for (const t of textures) {
    if (!uploadable(t) || sent.get(t) === t.version) continue;
    sent.set(t, t.version);
    if (t.image instanceof ImageBitmap && t.image.width * t.image.height > STRIP * 1.5) await uploadInStrips(renderer, t);
    else renderer.initTexture(t);
    await keepPace(renderer, 5);
  }
}

// `jobs` are { scene, camera, target } in drawing order; `quads` are full-screen
// materials as { material, target }.
export async function warm(renderer, jobs, quads = []) {
  // Position and uv only, like the passes themselves: a program depends on it.
  const plane = new THREE.BufferGeometry();
  plane.setAttribute("position", new THREE.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3));
  plane.setAttribute("uv", new THREE.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
  const flat = new THREE.Camera();
  const screens = quads.map(({ material, target }) => {
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(plane, material));
    return { scene, camera: flat, target };
  });
  const under = (target, fn) => {
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(target ?? null);
    const out = fn();
    renderer.setRenderTarget(before);
    return out;
  };

  // The driver compiles these while the animation runs, but handing it a whole
  // scene in one go would hold the animation up too: one new program per frame.
  const compiled = [];
  for (const { scene, camera, target } of [...jobs, ...screens]) {
    const seen = new Set();
    const users = [];
    scene.traverse((o) => {
      if (!o.material || seen.has(o.material)) return;
      seen.add(o.material);
      users.push(o);
    });
    for (const o of users) {
      const before = renderer.info.programs.length;
      compiled.push(under(target, () => renderer.compileAsync(o, camera, scene)));
      await breathe(renderer.info.programs.length > before ? 0 : 6);
    }
  }
  await Promise.race([Promise.all(compiled), new Promise((r) => setTimeout(r, 8000))]);

  for (const { scene } of jobs) await upload(renderer, texturesOf(scene));

  // Draw each thing once by itself: that is when its geometry is sent over.
  for (const { scene, camera, target } of [...jobs, ...screens]) {
    // Nothing may be drawn on the page itself while the animation is on it.
    if (!target || !renderer.extensions.has("KHR_parallel_shader_compile")) continue;
    const things = [];
    scene.traverse((o) => {
      if (o.isMesh || o.isPoints || o.isLine) things.push({ o, mask: o.layers.mask, culled: o.frustumCulled });
    });
    for (const { o } of things) {
      o.layers.mask = 0;
      o.frustumCulled = false;
    }
    try {
      for (const { o, mask } of things) {
        o.layers.mask = mask;
        under(target, () => renderer.render(scene, camera));
        o.layers.mask = 0;
        await keepPace(renderer, 9);
      }
    } finally {
      for (const { o, mask, culled } of things) {
        o.layers.mask = mask;
        o.frustumCulled = culled;
      }
    }
  }
  plane.dispose();
}

// The same for one thing that joins a world already on screen.
export async function warmLate(renderer, thing, camera, scene, post) {
  const before = renderer.getRenderTarget();
  renderer.setRenderTarget(post.composer.renderTarget1);
  const compiled = renderer.compileAsync(thing, camera, scene);
  renderer.setRenderTarget(before);
  await compiled;
  await upload(renderer, texturesOf(thing));
}
