import * as THREE from "three";
import { PROJECTS, WORLDS } from "@/content";
import { linger, settle, want } from "@/engine/assets";
import { FULLSCREEN_VERT, NOISE } from "@/engine/glsl";
import { damp, lerp, smooth } from "@/engine/math";
import { FIRST, PLANETS, grab, later } from "@/engine/net";
import { TONE, disposeScene, smoothing } from "@/engine/post";
import { breathe, warm } from "@/engine/warm";
import { makeEarth, makeHeavens } from "./planet";

// The opening screen: Nepal from orbit under the Milky Way, with the name
// across the sky and a single door into Space.

const R = 100;
const RAD = Math.PI / 180;
const at = (lat, lon, r, out = new THREE.Vector3()) => {
  const p = (lon + 180) * RAD;
  const c = Math.cos(lat * RAD);
  return out.set(-Math.cos(p) * c, Math.sin(lat * RAD), Math.sin(p) * c).multiplyScalar(r);
};
const ITAHARI = [26.66, 87.27];
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export async function createWorld({ renderer, input, hud, reduced, emit, size }) {
  await document.fonts.load('250 200px "Mona Wide"', "Aaryan Dhakal").catch(() => null);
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
  space.add(heavens.mesh, earth.group, name.mesh);
  const lat = 15.5;
  const lon = 84.2;
  const up = at(lat, lon, 1);
  const north = at(lat + 90, lon, 1);
  const east = V().crossVectors(north, up);
  const sun = V().addScaledVector(east, 0.86).addScaledVector(up, 0.42).addScaledVector(north, 0.18).normalize();

  // The most visible first.
  const [globeMap, clouds, lights, himalaya] = earth.maps;
  want([heavens.map, himalaya, clouds, globeMap, lights]);
  await settle([heavens.map, ...earth.maps]);

  const plate = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: smoothing.samples });
  const uniforms = {
    uA: { value: plate.texture },
    uRush: { value: 0 },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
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
        varying vec2 vUv; uniform sampler2D uA; uniform float uRush, uTime; uniform vec2 uRes;
        ${NOISE}${TONE}
        vec3 rush(vec2 uv){
          vec3 c = texture2D(uA, uv).rgb; if(uRush < .003) return c;
          vec2 d = uv - vec2(.5);
          float w = 1., j = hash21(gl_FragCoord.xy);
          for(int i=0;i<9;i++){ float k = (float(i)+j)/9., g = 1. - k*.6; c += texture2D(uA, uv - d*k*uRush*.3).rgb*g; w += g; }
          return c/w; }
        void main(){
          vec3 c = toSrgb(aces(rush(vUv)*.82));
          // Room for the words at the foot
          c *= mix(.42, 1., smoothstep(.0, .30, vUv.y));
          c *= 1. - .2*smoothstep(.12, .0, 1. - vUv.y);
          c += (hash21(gl_FragCoord.xy + fract(uTime)*91.7) - .5)/160.;
          gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  sheet.frustumCulled = false;
  joined.add(sheet);
  const flat = new THREE.Camera();

  // The whole screen is a link into Space, so it works from keyboard and screen readers.
  const w = WORLDS[0];
  const door = document.createElement("a");
  door.href = `#/${w.id}`;
  door.className = "door";
  door.style.cssText = "inset:0";
  door.innerHTML = `<span class="door-name">${w.name}</span><span class="door-verb">${w.verb}</span>`;
  hud.append(door);

  const pin = document.createElement("p");
  pin.className = "pin";
  pin.textContent = "Itahari, Nepal";
  hud.append(pin);
  const pinAt = at(...ITAHARI, R * 1.0005);

  let going = false;
  let go = 0;
  let began = 0;
  let sway = 0;
  let nod = 0;
  let born = 0;
  let gone = false;
  const look = V();
  const v = V();

  // Put the middle of the camera's picture at (x, y) on screen, counted from the top left.
  const frame = (camera, s, x, y) => {
    camera.aspect = s.aspect;
    camera.setViewOffset(s.w, s.h, (0.5 - x) * s.w, (0.5 - y) * s.h, s.w, s.h);
  };

  function pose(s) {
    const open = going ? go : 0;
    const alt = 10 + open ** 2 * 60;
    at(lat, lon + sway, R + alt, orbit.position);
    v.copy(orbit.position).normalize();
    orbit.up.copy(v);
    const below = Math.acos(R / (R + alt)) / RAD - open * 40 - nod * 0.8;
    at(lat + 90, lon + sway, 1, look);
    look.multiplyScalar(Math.cos(below * RAD)).addScaledVector(v, -Math.sin(below * RAD)).add(orbit.position);
    orbit.lookAt(look);
    orbit.fov = (s.portrait ? 62 : 42) + open * 26;
    frame(orbit, s, 0.5, s.portrait ? 0.58 : 0.6);
    orbit.updateMatrixWorld();
  }

  const resize = (s) => {
    plate.setSize(s.pw, s.ph);
    uniforms.uRes.value.set(s.pw, s.ph);
    name.place(s);
    pose(s);
  };
  resize(size());
  await warm(
    renderer,
    [
      { scene: space, camera: orbit, target: plate },
      { scene: joined, camera: flat, target: null },
    ],
  );
  await linger([heavens.map, ...earth.maps]);

  // What the door leads to, once this screen has had its share of the line.
  const idle = setTimeout(() => {
    void import("./space");
    if (!navigator.connection?.saveData) for (const path of [...FIRST.space, ...PLANETS]) if (!path.endsWith(".glb")) grab(path).catch(() => {});
    later(["space/cassini.glb", ...["m101", "m51", "n1300"].map((n) => `space/${n}.avif`)]);
    if (input.touch) return;
    later(["jupiter", "mars", "moon", "europa"].map((n) => `space/${n}.avif`));
    later(PROJECTS.map((p) => `projects/${p.id}.webp`));
  }, 100);

  return {
    update(dt, t) {
      const s = size();
      born += dt;
      if (!going) {
        sway = damp(sway, reduced ? 0 : Math.sin(t * 0.05) * 0.9 + input.x * 0.4, 1.4, dt);
        nod = damp(nod, reduced ? 0 : input.y, 1.8, dt);
      }
      uniforms.uTime.value = t;
      pose(s);
      earth.update(reduced ? 0 : t, sun, orbit, 0);

      name.show(reduced ? 1 : smooth(0.2, 1.6, born) * (1 - smooth(0, 0.45, go)));
      v.copy(pinAt).project(orbit);
      const x = (v.x + 1) / 2;
      const y = (1 - v.y) / 2;
      pin.style.transform = `translate(${(x * s.w).toFixed(1)}px, ${(y * s.h).toFixed(1)}px)`;
      pin.toggleAttribute("data-flip", x > 0.72);
      pin.style.opacity = going || x < 0.03 || x > 0.97 || y < 0.05 || y > 0.95 ? 0 : "";
    },
    ease() {
      if (!smoothing.lower()) return false;
      plate.samples = smoothing.samples;
      plate.dispose();
      return true;
    },
    render() {
      renderer.setRenderTarget(plate);
      renderer.clear();
      renderer.render(space, orbit);
      renderer.setRenderTarget(null);
      renderer.render(joined, flat);
    },
    resize,
    expand() {
      going = true;
      hud.classList.add("is-leaving");
      emit({ type: "sound", name: "warp" });
      const ms = reduced ? 1 : 900;
      began = performance.now();
      return new Promise((resolve) => {
        const step = () => {
          if (gone) return resolve();
          const k = (performance.now() - began) / ms;
          go = reduced ? 0 : Math.min(1.3, k * k);
          uniforms.uRush.value = reduced ? 0 : Math.min(1, go);
          if (k >= 0.6) resolve();
          if (k < 2.2) requestAnimationFrame(step);
        };
        step();
      });
    },
    dispose() {
      gone = true;
      clearTimeout(idle);
      hud.classList.remove("is-leaving");
      for (const s of [space, joined]) disposeScene(s);
      plate.dispose();
    },
  };
}

// The name rendered onto a single light-weight sheet hanging behind the planet.
function makeName() {
  const words = ["Aaryan", "Dhakal"];
  const px = 300;
  const font = (weight) => `${weight} ${px}px "Mona Wide"`;
  const probe = document.createElement("canvas").getContext("2d");
  const gap = px * 0.42;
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

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  g.fillStyle = "#fff";
  g.font = font(250);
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

  // Stack two words cleanly on portrait screens using two cropped planes sharing the texture.
  const part = () => {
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
  const first = part();
  const second = part();
  const group = new THREE.Group();
  group.add(first.mesh, second.mesh);

  return {
    mesh: group,
    show(k) {
      first.uniforms.uK.value = k;
      second.uniforms.uK.value = k;
    },
    place(s) {
      if (s.portrait) {
        const scale = 0.86 / Math.max(...width);
        [first, second].forEach(({ mesh, uniforms: u }, i) => {
          mesh.visible = true;
          const [x0, x1] = spans[i];
          const w = (x1 - x0 + 40) * scale;
          const h = (H * scale * s.w) / s.h;
          u.uCut.value.set((x0 - 20) / W, (x1 + 20) / W);
          u.uRect.value.set((1 - w) / 2, (i ? 0.69 : 0.83) - h * 0.5, w, h);
        });
      } else {
        first.mesh.visible = true;
        second.mesh.visible = false;
        const w = Math.min(0.93, 1760 / s.w);
        const h = (H * w * s.w) / W / s.h;
        first.uniforms.uCut.value.set(0, 1);
        first.uniforms.uRect.value.set(0.5 - w / 2, 0.745 - h / 2, w, h);
      }
    },
  };
}
