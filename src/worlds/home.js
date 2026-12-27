import * as THREE from "three";
import { PROJECTS, WORLDS } from "@/content";
import { linger, settle, want } from "@/engine/assets";
import { FULLSCREEN_VERT, NOISE } from "@/engine/glsl";
import { damp, easeInOut, lerp, smooth } from "@/engine/math";
import { FIRST, PLANETS, STONE, grab, later } from "@/engine/net";
import { TONE, disposeScene, smoothing } from "@/engine/post";
import { breathe, warm } from "@/engine/warm";
import { Strings, makeKite } from "./dashain/kite";
import { makeLand } from "./dashain/land";
import { makeEarth, makeHeavens } from "./planet";

// The opening screen: both worlds side by side, live, with one name across
// them. Nepal from orbit on one half, Nepal from a terrace on the other. The
// letters are light on the Space side and heavy on the Dashain side, and change
// as the border passes over them.

const R = 100;
const RAD = Math.PI / 180;
const at = (lat, lon, r, out = new THREE.Vector3()) => {
  const p = (lon + 180) * RAD;
  const c = Math.cos(lat * RAD);
  return out.set(-Math.cos(p) * c, Math.sin(lat * RAD), Math.sin(p) * c).multiplyScalar(r);
};
const ITAHARI = [26.66, 87.27];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export async function createWorld({ renderer, input, hud, reduced, emit, from, size }) {
  const [land] = await Promise.all([
    makeLand(),
    document.fonts.load('250 200px "Mona Wide"', "Aaryan Dhakal").catch(() => null),
    document.fonts.load('740 200px "Mona Wide"', "Aaryan Dhakal").catch(() => null),
  ]);
  await breathe();
  const name = makeName();
  await breathe();

  // Space
  const space = new THREE.Scene();
  const orbit = new THREE.PerspectiveCamera(42, 1, 0.05, 2000);
  const heavens = makeHeavens();
  heavens.uniforms.uK.value = 0.6;
  heavens.uniforms.uTurn.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.1, 0.5, 0.2)));
  const earth = makeEarth({ radius: R, close: true, segments: 160 });
  space.add(heavens.mesh, earth.group, name.light);
  const lat = 15.5;
  const lon = 84.2;
  const up = at(lat, lon, 1);
  const north = at(lat + 90, lon, 1);
  const east = V().crossVectors(north, up);
  const sun = V().addScaledVector(east, 0.86).addScaledVector(up, 0.42).addScaledVector(north, 0.18).normalize();

  // Dashain
  land.scene.add(name.heavy);
  const near = new THREE.Scene();
  const eye = new THREE.PerspectiveCamera(45, 1, 0.5, 200);
  eye.position.set(0, 6.5, 14);
  const flown = [];
  for (const [i, [id, home, phase]] of [
    ["this-site", V(3.4, 10.4, -4), 0.7],
    ["password-manager", V(-1.2, 9.3, -12), 2.9],
    ["music-player", V(9.6, 12.4, -17), 5.1],
  ].entries()) {
    await breathe();
    const kite = makeKite(id, i + 3);
    near.add(kite.group);
    flown.push({ ...kite, home, phase });
  }
  const strings = new Strings(flown.length + 1);
  near.add(strings.mesh);

  // The most visible first.
  const [globeMap, clouds, lights, himalaya] = earth.maps;
  const [skyMap, ground] = land.ready;
  want([heavens.map, himalaya, ground, clouds, globeMap, skyMap, lights]);
  await settle([heavens.map, ...earth.maps, ...land.ready]);

  // Each half is drawn on its own, only where it shows, then the two are joined.
  const make = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: smoothing.samples });
  const plates = [make(), make()];
  const uniforms = {
    uA: { value: plates[0].texture },
    uB: { value: plates[1].texture },
    uSplit: { value: 0.5 },
    uSlant: { value: 0 },
    uPortrait: { value: 0 },
    uRush: { value: 0 },
    uLight: { value: new THREE.Vector2(1, 1) },
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
  };
  const joined = new THREE.Scene();
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform sampler2D uA, uB; uniform float uSplit, uSlant, uPortrait, uRush, uTime; uniform vec2 uLight, uRes;
        ${NOISE}${TONE}
        vec3 half_(bool b, vec2 uv){
          vec3 c = b ? texture2D(uB, uv).rgb : texture2D(uA, uv).rgb; if(uRush < .003) return c;
          float mid = b ? (uSplit + 1.)*.5 : uSplit*.5; vec2 d = uv - mix(vec2(mid, .5), vec2(.5, 1. - mid), uPortrait);
          float w = 1., j = hash21(gl_FragCoord.xy);
          for(int i=0;i<9;i++){ float k = (float(i)+j)/9., g = 1. - k*.6; vec2 q = uv - d*k*uRush*.3; c += (b ? texture2D(uB, q).rgb : texture2D(uA, q).rgb)*g; w += g; }
          return c/w; }
        void main(){
          float along = mix(vUv.x, 1. - vUv.y, uPortrait), across = mix(vUv.y, vUv.x, uPortrait);
          float px = mix(uRes.x, uRes.y, uPortrait);
          float edge = (along - uSplit + (.5 - across)*uSlant)*px;
          float k = clamp(edge + .5, 0., 1.);
          vec3 c = vec3(0.);
          if(k < 1.) c += half_(false, vUv)*uLight.x*(1. - k);
          if(k > 0.) c += half_(true, vUv)*uLight.y*k*(1. - .5*exp(-edge/(px*.012)));
          c = toSrgb(aces(c*.82));
          // Room for the words at the foot of each half
          float foot = mix(vUv.y, (along < uSplit ? uSplit - along : 1. - along)*1.25, uPortrait);
          c *= mix(.42, 1., smoothstep(.0, .30, foot));
          c *= 1. - .2*smoothstep(.12, .0, 1. - vUv.y);
          c += (hash21(gl_FragCoord.xy + fract(uTime)*91.7) - .5)/160.;
          gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  sheet.frustumCulled = false;
  joined.add(sheet);
  const flat = new THREE.Camera();

  // The halves are links, so they work from the keyboard and for screen readers.
  let hover = -1;
  const doors = WORLDS.map((w, i) => {
    const a = document.createElement("a");
    a.href = `#/${w.id}`;
    a.className = "door";
    a.innerHTML = `<span class="door-name">${w.name}</span><span class="door-verb">${w.verb}</span>`;
    a.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && (hover = i));
    a.addEventListener("pointerleave", () => hover === i && (hover = -1));
    a.addEventListener("focus", () => a.matches(":focus-visible") && (hover = i));
    a.addEventListener("blur", () => hover === i && (hover = -1));
    hud.append(a);
    return a;
  });
  const pin = document.createElement("p");
  pin.className = "pin";
  pin.textContent = "Itahari, Nepal";
  hud.append(pin);
  const pinAt = at(...ITAHARI, R * 1.0005);

  let split = reduced || !from ? 0.5 : from === "space" ? 1 : 0;
  let going = -1; // the half being opened
  let go = 0;
  let began = 0;
  let sway = 0;
  let nod = 0;
  let born = 0;
  let gone = false;
  const look = V();
  const v = V();
  const a = V();
  const b = V();

  // Put the middle of a camera's picture at (x, y) on screen, counted from the top left.
  const frame = (camera, s, x, y) => {
    camera.aspect = s.aspect;
    camera.setViewOffset(s.w, s.h, (0.5 - x) * s.w, (0.5 - y) * s.h, s.w, s.h);
  };

  function pose(s) {
    const open = [going === 0 ? go : 0, going === 1 ? go : 0];
    const midA = split / 2;
    const midB = (split + 1) / 2;

    // Orbit: level with the horizon, which the lens then places.
    const alt = 10 + open[0] ** 2 * 60;
    at(lat, lon + sway, R + alt, orbit.position);
    v.copy(orbit.position).normalize();
    orbit.up.copy(v);
    const below = Math.acos(R / (R + alt)) / RAD - open[0] * 40 - nod * 0.8;
    at(lat + 90, lon + sway, 1, look);
    look.multiplyScalar(Math.cos(below * RAD)).addScaledVector(v, -Math.sin(below * RAD)).add(orbit.position);
    orbit.lookAt(look);
    orbit.fov = (s.portrait ? 62 : 42) + open[0] * 26;
    if (s.portrait) frame(orbit, s, 0.5, split * 0.74);
    else frame(orbit, s, midA, 0.6);
    orbit.updateMatrixWorld();

    // Terrace: turned towards Annapurna South until there is room for the rest.
    const wide = smooth(0.5, 0, split);
    const far = land.camera;
    far.fov = eye.fov = (s.portrait ? 72 : 45) - open[1] * 7;
    far.position.set(sway * 6, nod * 5, 0);
    far.rotation.y = lerp(s.portrait ? 0.24 : 0.27, 0, wide);
    const level = s.portrait ? lerp(split, 1, 0.78) : lerp(0.82, 0.67, open[1]);
    for (const c of [far, eye]) {
      frame(c, s, s.portrait ? 0.5 : midB, level);
      c.updateMatrixWorld();
    }
  }

  function layout(s) {
    doors.forEach((el, i) => {
      const lo = i ? split : 0;
      const w = i ? 1 - split : split;
      el.style.cssText = s.portrait ? `left:0;right:0;top:${lo * 100}%;height:${w * 100}%` : `top:0;bottom:0;left:${lo * 100}%;width:${w * 100}%`;
    });
  }

  const draw = (plate, lo, hi, s, passes) => {
    const m = 0.5 * uniforms.uSlant.value + 0.004;
    const x0 = Math.max(0, lo - (lo > 0 ? m : 0));
    const x1 = Math.min(1, hi + (hi < 1 ? m : 0));
    if (x1 - x0 <= m * 1.01) return;
    plate.scissorTest = true;
    if (s.portrait) plate.scissor.set(0, Math.floor((1 - x1) * s.ph), s.pw, Math.ceil((x1 - x0) * s.ph));
    else plate.scissor.set(Math.floor(x0 * s.pw), 0, Math.ceil((x1 - x0) * s.pw), s.ph);
    renderer.setRenderTarget(plate);
    renderer.clear();
    renderer.autoClear = false;
    for (const [scene, camera] of passes) {
      renderer.clearDepth();
      renderer.render(scene, camera);
    }
    renderer.autoClear = true;
  };

  const resize = (s) => {
    for (const p of plates) p.setSize(s.pw, s.ph);
    uniforms.uRes.value.set(s.pw, s.ph);
    uniforms.uPortrait.value = s.portrait ? 1 : 0;
    uniforms.uSlant.value = s.portrait ? 0 : 0.05;
    name.place(s);
    pose(s);
    layout(s);
  };
  resize(size());
  await warm(
    renderer,
    [
      { scene: space, camera: orbit, target: plates[0] },
      { scene: land.scene, camera: land.camera, target: plates[1] },
      { scene: near, camera: eye, target: plates[1] },
      { scene: joined, camera: flat, target: null },
    ],
  );
  await linger([heavens.map, ...earth.maps, ...land.ready]);
  // What either door leads to, once this screen has had its share of the line.
  const idle = setTimeout(() => {
    void import("./space");
    void import("./dashain");
    // The small copies are light, so they go ahead of this screen's own full
    // pictures: either door then opens at once.
    if (!navigator.connection?.saveData) for (const path of [...FIRST.space, ...FIRST.dashain, ...PLANETS]) if (!path.endsWith(".glb")) grab(path).catch(() => {});
    later(["space/cassini.glb", ...["m101", "m51", "n1300"].map((n) => `space/${n}.avif`)]);
    if (input.touch) return;
    later([...["jupiter", "mars", "moon"].map((n) => `space/${n}.avif`), ...STONE.map((n) => `dashain/${n}.avif`), ...["mercury", "europa"].map((n) => `space/${n}.avif`)]);
    later(PROJECTS.map((p) => `projects/${p.id}.webp`));
  }, 100);

  return {
    update(dt, t) {
      const s = size();
      const still = reduced ? 0 : t;
      born += dt;
      if (going < 0) {
        split = damp(split, hover < 0 ? 0.5 : s.portrait ? (hover ? 0.44 : 0.56) : hover ? 0.36 : 0.64, reduced ? 30 : 4.2, dt);
        sway = damp(sway, reduced ? 0 : Math.sin(t * 0.05) * 0.9 + input.x * 0.4, 1.4, dt);
        nod = damp(nod, reduced ? 0 : input.y, 1.8, dt);
      }
      const l = uniforms.uLight.value;
      l.x = damp(l.x, going < 0 && hover === 1 ? 0.6 : 1, 6, dt);
      l.y = damp(l.y, going < 0 && hover === 0 ? 0.6 : 1, 6, dt);
      uniforms.uSplit.value = split;
      uniforms.uTime.value = t;
      pose(s);
      layout(s);
      earth.update(still, sun, orbit, 0);
      land.update(still);

      flown.forEach((k, i) => {
        const p = k.phase;
        const g = k.group;
        g.position.set(k.home.x + Math.sin(still * 0.5 + p) * 0.6, k.home.y + Math.sin(still * 0.8 + p) * 0.45, k.home.z);
        g.rotation.set(0.1, Math.sin(still * 0.7 + p) * 0.22, Math.sin(still * 0.9 + p) * 0.24 + Math.sin(still * 2.3 + p) * 0.06);
        k.uniforms.uTime.value = still;
        a.set(k.home.x * 0.8 + 1.5, -9, k.home.z - 4);
        b.set(0, 0.1, 0.05).applyEuler(g.rotation).add(g.position);
        strings.set(i, a, b, 0.8, eye.position, (1.15 * Math.tan((eye.fov * RAD) / 2)) / s.h);
      });
      strings.commit();

      name.show(reduced ? 1 : smooth(0.2, 1.6, born) * (1 - smooth(0, 0.45, go)));
      v.copy(pinAt).project(orbit);
      const x = (v.x + 1) / 2;
      const y = (1 - v.y) / 2;
      pin.style.transform = `translate(${(x * s.w).toFixed(1)}px, ${(y * s.h).toFixed(1)}px)`;
      pin.toggleAttribute("data-flip", s.portrait ? x > 0.6 : x > split - 130 / s.w);
      pin.style.opacity = going >= 0 || (s.portrait ? y > split - 0.13 : x > split - 0.03) || x > 0.97 ? 0 : "";
    },
    ease() {
      if (!smoothing.lower()) return false;
      for (const p of plates) {
        p.samples = smoothing.samples;
        p.dispose();
      }
      return true;
    },
    render() {
      const s = size();
      draw(plates[0], 0, split, s, [[space, orbit]]);
      draw(plates[1], split, 1, s, [[land.scene, land.camera], [near, eye]]);
      renderer.setRenderTarget(null);
      renderer.render(joined, flat);
    },
    resize,
    // Open one half to the whole screen and set off into it.
    expand(id) {
      going = id === "space" ? 0 : 1;
      hud.classList.add("is-leaving");
      emit({ type: "sound", name: going ? "whoosh" : "warp" });
      const start = split;
      const end = going ? -0.04 : 1.04;
      const ms = reduced ? 1 : 900;
      began = performance.now();
      return new Promise((resolve) => {
        const step = () => {
          if (gone) return resolve();
          const k = (performance.now() - began) / ms;
          split = lerp(start, end, easeInOut(Math.min(1, k * 1.15)));
          go = reduced ? 0 : Math.min(1.3, k * k);
          uniforms.uRush.value = reduced ? 0 : Math.min(1, go) * (going ? 0.55 : 1);
          // The cover may start to close while the door is still opening.
          if (k >= 0.6) resolve();
          // Keep moving while the cover closes.
          if (k < 2.2) requestAnimationFrame(step);
        };
        step();
      });
    },
    dispose() {
      gone = true;
      clearTimeout(idle);
      hud.classList.remove("is-leaving");
      for (const s of [space, near, land.scene, joined]) disposeScene(s);
      plates.forEach((p) => p.dispose());
    },
  };
}

// The name in two weights on the same spacing, so that a border can cut through
// a letter and leave both parts in place. It hangs behind everything but the sky.
function makeName() {
  const words = ["Aaryan", "Dhakal"];
  const px = 300;
  const font = (weight) => `${weight} ${px}px "Mona Wide"`;
  const probe = document.createElement("canvas").getContext("2d");
  const gap = px * 0.42;
  // One cell per letter, halfway between what the two weights ask for, kerning included.
  const cells = words.map((word) => {
    const advance = (w) => {
      probe.font = font(w);
      return [...word].map((_, i) => probe.measureText(word.slice(0, i + 1)).width - probe.measureText(word.slice(0, i)).width);
    };
    const [thin, thick] = [advance(250), advance(740)];
    return thin.map((x, i) => lerp(x, thick[i], 0.9) - px * 0.012);
  });
  const width = cells.map((c) => c.reduce((p, q) => p + q, 0));
  const side = Math.max(...width) + gap / 2 + 30;
  const W = Math.ceil(side * 2);
  const H = Math.ceil(px * 1.12);
  const spans = [
    [side - gap / 2 - width[0], side - gap / 2],
    [side + gap / 2, side + gap / 2 + width[1]],
  ];

  const sheet = (weight) => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext("2d");
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#fff";
    g.font = font(weight);
    g.textAlign = "center";
    words.forEach((word, w) => {
      let x = spans[w][0];
      [...word].forEach((ch, i) => {
        g.fillText(ch, x + cells[w][i] / 2, px * 0.82);
        x += cells[w][i];
      });
    });
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.NoColorSpace;
    map.anisotropy = 8;
    const uniforms = { uMap: { value: map }, uRect: { value: new THREE.Vector4() }, uCut: { value: new THREE.Vector2(0, 1) }, uK: { value: 0 } };
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `uniform vec4 uRect; uniform vec2 uCut; varying vec2 vUv; void main(){ vUv = vec2(mix(uCut.x, uCut.y, uv.x), uv.y); gl_Position = vec4((uRect.xy + uv*uRect.zw)*2. - 1., .9999995, 1.); }`,
        fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform float uK; void main(){ gl_FragColor = vec4(vec3(2.6), texture2D(uMap, vUv).r*uK); }`,
      }),
    );
    mesh.frustumCulled = false;
    mesh.renderOrder = -5;
    return { mesh, uniforms };
  };
  const both = [sheet(250), sheet(740)];

  return {
    light: both[0].mesh,
    heavy: both[1].mesh,
    show: (k) => both.forEach((o) => (o.uniforms.uK.value = k)),
    // Rectangles in screen fractions, counted from the bottom left.
    place(s) {
      both.forEach(({ uniforms: u }, i) => {
        if (s.portrait) {
          // One word to a half, both the same height.
          const [x0, x1] = spans[i];
          const scale = 0.86 / Math.max(...width);
          const w = (x1 - x0 + 40) * scale;
          const h = (H * scale * s.w) / s.h;
          u.uCut.value.set((x0 - 20) / W, (x1 + 20) / W);
          u.uRect.value.set((1 - w) / 2, (i ? 0.445 : 0.905) - h * 0.82, w, h);
        } else {
          const w = Math.min(0.93, 1760 / s.w);
          const h = (H * w * s.w) / W / s.h;
          u.uCut.value.set(0, 1);
          u.uRect.value.set(0.5 - w / 2, 0.745 - h / 2, w, h);
        }
      });
    },
  };
}
