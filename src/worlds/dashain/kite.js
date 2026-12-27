import * as THREE from "three";
import { NOISE } from "@/engine/glsl";
import { rng } from "@/engine/math";
import { SUN } from "./land";

export const SPAN = 3; // corner to corner
const SIZE = 1024;
const H = SIZE / 2;

// Fighter kites are pieced together from a few sheets of dyed tissue. One cut
// per project; the first colour is also the colour of the fin.
const tri = (g, c, ...pts) => {
  g.fillStyle = c;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x * SIZE, y * SIZE) : g.moveTo(x * SIZE, y * SIZE)));
  g.closePath();
  g.fill();
};
const disc = (g, c, x, y, r) => {
  g.fillStyle = c;
  g.beginPath();
  g.arc(x * SIZE, y * SIZE, r * SIZE, 0, 7);
  g.fill();
};
const band = (g, c, y0, y1) => {
  g.fillStyle = c;
  g.fillRect(0, y0 * SIZE, SIZE, (y1 - y0) * SIZE);
};
const CUTS = {
  "stream-site": ["#c8102e", "#f7f3ea", (g, a, b) => (band(g, a, 0, 1), band(g, b, 0.44, 0.56))],
  "traffic-analyzer": ["#0c7a4a", "#f4f0e2", (g, a, b) => (band(g, a, 0, 1), tri(g, b, [0, 0], [0.5, 0.5], [0, 1]), tri(g, b, [1, 0], [0.5, 0.5], [1, 1]))],
  "rental-fleet": ["#4b2a7b", "#f2b61c", (g, a, b) => (band(g, a, 0, 1), disc(g, b, 0.5, 0.42, 0.13))],
  zootopia: ["#e8650a", "#231512", (g, a, b) => (band(g, a, 0, 1), disc(g, b, 0.36, 0.44, 0.075), disc(g, b, 0.64, 0.44, 0.075))],
  devsphere: ["#1746a2", "#f6f3ea", (g, a, b) => (band(g, a, 0, 1), tri(g, b, [0, 0.62], [0.5, 0.12], [1, 0.62], [1, 0.78], [0.5, 0.28], [0, 0.78]))],
  "chat-app": ["#0b8f9c", "#f7f4ec", (g, a, b) => (band(g, b, 0, 1), (g.fillStyle = a), g.fillRect(0, 0, H, SIZE))],
  winboat: ["#1f8fe0", "#f7f4ec", (g, a, b) => (band(g, a, 0, 1), tri(g, b, [0.5, 0.2], [0.8, 0.5], [0.5, 0.8], [0.2, 0.5]), band(g, a, 0.482, 0.518), (g.fillStyle = a), g.fillRect(H - 18, 0, 36, SIZE))],
  "password-manager": ["#f2b705", "#1c1a18", (g, a, b) => (band(g, a, 0, 1), tri(g, b, [0.5, 0.26], [0.74, 0.5], [0.5, 0.74], [0.26, 0.5]), tri(g, a, [0.5, 0.36], [0.64, 0.5], [0.5, 0.64], [0.36, 0.5]))],
  "music-player": ["#d1156b", "#ffd9e6", (g, a, b) => (band(g, a, 0, 1), band(g, b, 0.3, 0.36), band(g, b, 0.42, 0.48), band(g, b, 0.54, 0.6))],
  "this-site": ["#b80f2a", "#14357f", (g, a, b) => (band(g, a, 0, 0.5), band(g, b, 0.5, 1), disc(g, "#f8f5ee", 0.5, 0.5, 0.11))],
  mine: ["#d4142f", "#faf7f0", (g, a, b) => (band(g, b, 0, 1), tri(g, a, [0, 0], [1, 0], [0.5, 0.5]), tri(g, a, [0, 1], [1, 1], [0.5, 0.5]))],
};

// Colour in rgb; thickness in alpha, because doubled paper lets less light through.
function paint(id, seed) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext("2d");
  const [a, b, cut] = CUTS[id];
  cut(g, a, b);
  const r = rng(seed * 77);
  // Long fibres and a little unevenness in the dye
  for (let i = 0; i < 1500; i++) {
    g.strokeStyle = r() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.06)";
    g.lineWidth = r.range(0.6, 1.8);
    const x = r() * SIZE;
    const y = r() * SIZE;
    const w = r.range(20, 90);
    const t = r() * 6.3;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(t) * w * 0.5 + r.range(-14, 14), y + Math.sin(t) * w * 0.5 + r.range(-14, 14), x + Math.cos(t) * w, y + Math.sin(t) * w);
    g.stroke();
  }
  // Glued hem with the string inside it
  g.beginPath();
  g.moveTo(H, 0);
  g.lineTo(SIZE, H);
  g.lineTo(H, SIZE);
  g.lineTo(0, H);
  g.closePath();
  g.strokeStyle = "rgba(20,5,0,.22)";
  g.lineWidth = 42;
  g.stroke();
  g.strokeStyle = "rgba(20,5,0,.4)";
  g.lineWidth = 3;
  g.stroke();
  // Paper patches that hold the spine
  g.fillStyle = "rgba(20,5,0,.16)";
  for (const y of [0.2, 0.5, 0.8]) g.fillRect(H - 34, y * SIZE - 20, 68, 40);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

const sheetGeometry = () => {
  const n = 20;
  const g = new THREE.PlaneGeometry(1, 1, n, n);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i);
    const t = p.getY(i);
    const x = (s - t) / 2;
    const y = (s + t) / 2;
    p.setXYZ(i, x * SPAN, y * SPAN, 0);
    uv.setXY(i, x + 0.5, y + 0.5);
  }
  return g;
};

const BEND = /* glsl */ `
  uniform float uTime, uSeed, uSlack;
  vec3 bend(vec3 p){
    p.z -= p.x*p.x*.17 + max(0., -p.y)*max(0., -p.y)*.05;
    float edge = abs(p.x)*.6 + abs(p.y)*.35;
    // Paper bellies between the sticks and shivers at the edges.
    p.z -= sin(min(1., abs(p.x)*1.1)*3.14)*.05*smoothstep(1.5, .2, abs(p.y));
    p.z += sin(uTime*(8.+uSlack*3.) + p.y*3.4 + uSeed)*(.03 + .10*uSlack)*edge;
    return p; }`;

const VERT = /* glsl */ `
  ${BEND} varying vec2 vUv; varying vec3 vW;
  void main(){ vUv = uv; vec4 w = modelMatrix*vec4(bend(position), 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;

// Tissue: some light bounces off the lit side, the rest glows through to the other.
export const TISSUE = /* glsl */ `
  uniform vec3 uSun; varying vec3 vW;
  vec3 tissue(vec3 c, vec3 n){
    vec3 v = normalize(cameraPosition - vW); if(dot(n, v) < 0.) n = -n;
    float s = dot(n, uSun); float hit = max(s, 0.), through = max(-s, 0.);
    vec3 sky = mix(vec3(.20,.22,.20), vec3(.42,.52,.66), n.y*.5 + .5);
    float pale = dot(c, vec3(.33)); c *= mix(1.12, .66, smoothstep(.25, .9, pale));
    vec3 o = c*(sky*.95 + vec3(1.,.90,.74)*hit*1.35) + pow(c, vec3(1.35))*vec3(1.,.88,.68)*(through*1.45 + .25);
    float gl = pow(max(dot(n, normalize(uSun + v)), 0.), 40.); return o + vec3(1.,.9,.75)*gl*.12; }`;

const FRAG = /* glsl */ `
  uniform sampler2D uMap; varying vec2 vUv; ${NOISE} ${TISSUE}
  void main(){
    vec3 c = texture2D(uMap, vUv).rgb;
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    // Creases left from folding
    vec2 q = vUv*13.; n = normalize(n + vec3(vnoise(q) - .5, vnoise(q + 7.) - .5, 0.)*.34 + vec3(vnoise(q*4.) - .5, vnoise(q*4. + 3.) - .5, 0.)*.12);
    vec3 o = tissue(c, n);
    // Bamboo behind the paper
    vec2 p = vUv - .5; float bow = p.y - (.27 - 1.08*p.x*p.x); float stick = min(abs(p.x), abs(bow)*.8);
    o *= mix(.62, 1., smoothstep(.002, .012, stick));
    gl_FragColor = vec4(o, 1.);
  }`;

const bamboo = new THREE.Color("#b98a4c");
const stickMaterial = (shared) =>
  new THREE.ShaderMaterial({
    uniforms: { ...shared, uC: { value: bamboo } },
    vertexShader: `${BEND} varying vec3 vN, vW; void main(){ vec3 p = position; vec3 b = bend(vec3(p.xy, 0.)); p.z += b.z; vec4 w = modelMatrix*vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vN, vW; uniform vec3 uSun, uC; void main(){ gl_FragColor = vec4(uC*(.35 + 1.5*max(dot(normalize(vN), uSun), 0.)), 1.); }`,
  });

export function makeKite(id, seed) {
  const key = id ?? "mine";
  const map = paint(key, seed);
  const uniforms = { uMap: { value: map }, uSun: { value: SUN }, uTime: { value: 0 }, uSeed: { value: seed * 2.1 }, uSlack: { value: 0 } };
  const group = new THREE.Group();
  const sheet = new THREE.Mesh(sheetGeometry(), new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }));
  sheet.frustumCulled = false;
  const sticks = stickMaterial(uniforms);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, SPAN * 1.01, 8, 20).translate(0, 0, 0.018), sticks);
  const arc = new THREE.CatmullRomCurve3(
    Array.from({ length: 25 }, (_, i) => {
      const x = i / 24 - 0.5;
      return new THREE.Vector3(x * SPAN * 0.995, (0.27 - 1.08 * x * x) * SPAN, 0.022);
    }),
  );
  const bow = new THREE.Mesh(new THREE.TubeGeometry(arc, 48, 0.011, 6), sticks);
  spine.frustumCulled = bow.frustumCulled = false;
  const finColor = new THREE.Color(CUTS[key][0]);
  const fin = new THREE.Mesh(
    new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0.3, 0, -0.3, -0.36, 0, 0.3, -0.36, 0], 3)),
    new THREE.ShaderMaterial({
      uniforms: { uSun: uniforms.uSun, uC: { value: finColor } },
      side: THREE.DoubleSide,
      vertexShader: "varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",
      fragmentShader: `uniform vec3 uC; ${TISSUE} void main(){ gl_FragColor = vec4(tissue(uC, normalize(cross(dFdx(vW), dFdy(vW)))), 1.); }`,
    }),
  );
  fin.position.set(0, -SPAN / 2, -0.12);
  group.add(sheet, spine, bow, fin);
  return { group, uniforms, colors: CUTS[key].slice(0, 2) };
}

// Every string in the sky is one mesh, rebuilt each frame, always hair-thin on screen.
export class Strings {
  constructor(count, segments = 22) {
    this.n = segments;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(count * (segments + 1) * 6);
    const col = new Float32Array(this.pos.length);
    const c = new THREE.Color();
    const idx = [];
    for (let s = 0; s < count; s++) {
      c.set(s === 0 ? "#ffe3e8" : "#e9eef4");
      for (let i = 0; i <= segments; i++) {
        const v = (s * (segments + 1) + i) * 2;
        c.toArray(col, v * 3);
        c.toArray(col, v * 3 + 3);
        if (i < segments) idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }
    }
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
  }

  // From a to b, hanging by `sag` and bowed downwind.
  set(s, a, b, sag, eye, px, shake = 0, t = 0) {
    const { n, pos } = this;
    let lx = a.x;
    let ly = a.y;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const h = 4 * k * (1 - k);
      const x = a.x + (b.x - a.x) * k + h * (sag * 0.35 + Math.sin(k * 40 + t * 70) * shake);
      const y = a.y + (b.y - a.y) * k - h * sag;
      const z = a.z + (b.z - a.z) * k;
      let dx = x - lx;
      let dy = y - ly;
      if (i === 0) {
        dx = b.x - a.x;
        dy = b.y - a.y - sag * 3;
      }
      const l = Math.hypot(dx, dy) || 1;
      const w = px * Math.max(1, eye.z - z);
      const o = (s * (n + 1) + i) * 6;
      pos[o] = x - (dy / l) * w;
      pos[o + 1] = y + (dx / l) * w;
      pos[o + 2] = z;
      pos[o + 3] = x + (dy / l) * w;
      pos[o + 4] = y - (dx / l) * w;
      pos[o + 5] = z;
      lx = x;
      ly = y;
    }
  }

  hide(s) {
    const size = (this.n + 1) * 6;
    this.pos.fill(0, s * size, (s + 1) * size);
  }

  commit() {
    this.mesh.geometry.attributes.position.needsUpdate = true;
  }
}
