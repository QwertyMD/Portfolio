import * as THREE from "three";
import { photo, pixels } from "@/engine/assets";
import { smallOf } from "@/engine/net";
import { NOISE } from "@/engine/glsl";
import { rng } from "@/engine/math";
import { breathe } from "@/engine/warm";

// Specks that hang around the camera and smear into lines with speed.
export function makeStreaks(count = 1100, box = 90) {
  const r = rng(5);
  const pos = new Float32Array(count * 6);
  const end = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const p = [r() * box, r() * box, r() * box];
    pos.set([...p, ...p], i * 6);
    end[i * 2 + 1] = 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aEnd", new THREE.BufferAttribute(end, 1));
  const uniforms = { uCam: { value: new THREE.Vector3() }, uVel: { value: new THREE.Vector3() }, uGain: { value: 0.4 }, uTint: { value: new THREE.Color("#cfe0ff") } };
  const lines = new THREE.LineSegments(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: `attribute float aEnd; uniform vec3 uCam, uVel; varying float vA;
        void main(){ float b = ${box.toFixed(1)}; vec3 p = mod(position - uCam, b) - b*.5; float d = length(p)/(b*.5);
          vA = smoothstep(1.,.55,d)*smoothstep(.03,.12,d)*(1.-aEnd*.85); p += uCam - uVel*aEnd;
          gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying float vA; uniform float uGain; uniform vec3 uTint; void main(){ gl_FragColor = vec4(uTint*vA*uGain, 1.); }`,
    }),
  );
  lines.frustumCulled = false;
  return { lines, uniforms };
}

// Hubble's own pictures, given depth: the photograph lies flat as a faint disc
// and tens of thousands of stars, coloured from it, float above and below.
const PLATES = {
  titan: { file: "m101", black: 0.1, core: [0.49, 0.5], bulge: 0.13, fade: [0.72, 1], gain: 1 },
  nova: { file: "m51", black: 0.11, core: [0.39, 0.52], bulge: 0.11, fade: [0.72, 1], gain: 1.05 },
  spark: { file: "n1300", black: 0.09, core: [0.485, 0.54], bulge: 0.12, fade: [0.7, 1], gain: 1.25 },
};

export async function makeGalaxy(id, seed, count) {
  const plate = PLATES[id];
  const path = `space/${plate.file}.avif`;
  const map = photo(path);
  const px = await pixels(smallOf(path), 420);
  const { width: w, height: h, data } = px;
  const size = 36;
  const tall = (size * h) / w;
  const r = rng(seed);
  const group = new THREE.Group();
  const uniforms = { uMap: { value: map }, uPx: { value: 900 }, uHot: { value: 0 }, uNear: { value: 0 }, uBlack: { value: plate.black }, uGain: { value: plate.gain } };

  const mask = (u, v) => {
    const d = Math.hypot((u - 0.5) * 2, (v - 0.5) * 2);
    return 1 - Math.min(1, Math.max(0, (d - plate.fade[0]) / (plate.fade[1] - plate.fade[0])));
  };
  const pos = [];
  const col = [];
  const dot = [];
  for (let tries = 0; pos.length < count * 3 && tries < count * 40; tries++) {
    if (tries % 4000 === 0) await breathe();
    const u = r();
    const v = r();
    const k = (Math.floor(v * h) * w + Math.floor(u * w)) * 4;
    const rgb = [data[k] / 255, data[k + 1] / 255, data[k + 2] / 255];
    const l = Math.max(0, (rgb[0] + rgb[1] + rgb[2]) / 3 - plate.black) * mask(u, v);
    if (r() > l * 1.7) continue;
    const c = Math.hypot((u - plate.core[0]) * size, (v - plate.core[1]) * tall);
    const thick = 0.35 + 2.6 * Math.exp(-((c / (size * plate.bulge)) ** 2));
    const g = (r() + r() + r() - 1.5) / 1.5;
    pos.push((u - 0.5) * size, g * thick, (v - 0.5) * tall);
    const m = Math.max(...rgb) || 1;
    const s = r() ** 6;
    // Push the colour a little: a star is more itself than a pixel of many.
    rgb.forEach((q) => col.push((q / m) ** 2.6 * (0.1 + l * 0.5 + s * 0.9)));
    dot.push(0.05 + s * 0.2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute("aSize", new THREE.Float32BufferAttribute(dot, 1));
  const points = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: `attribute float aSize; varying vec3 vC; uniform float uPx, uHot, uNear;
        void main(){ vec4 m = modelViewMatrix*vec4(position,1.); float s = aSize*uPx/-m.z; gl_PointSize = clamp(s, 1., 26.);
          vC = color*(1.+uHot*.45+uNear*.6)*min(1., s*s + .25)*smoothstep(.2, 2.5, -m.z); gl_Position = projectionMatrix*m; }`,
      fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord-.5)*2.; gl_FragColor = vec4(vC*exp(-d*d*3.2)*1.15, 1.); }`,
    }),
  );
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(size, tall).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform float uHot, uNear, uBlack, uGain; ${NOISE}
        void main(){ vec3 c = texture2D(uMap, vUv).rgb; float b = uBlack*uBlack; c = max(c - b, 0.)/(1.-b);
          float d = length((vUv-.5)*2.); c *= 1. - smoothstep(${plate.fade[0].toFixed(2)}, ${plate.fade[1].toFixed(2)}, d);
          gl_FragColor = vec4(pow(c, vec3(1.08))*(.95+uHot*.45)*uGain*(1.-uNear*.75), 1.); }`,
    }),
  );
  disc.position.y = -0.01;
  points.position.x = disc.position.x = -(plate.core[0] - 0.5) * size;
  points.position.z = disc.position.z = -(plate.core[1] - 0.5) * tall;
  group.add(disc, points);
  return { group, uniforms, map };
}
