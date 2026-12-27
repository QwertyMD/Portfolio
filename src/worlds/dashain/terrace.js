import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { photo } from "@/engine/assets";
import { TAU, rng } from "@/engine/math";
import { breathe } from "@/engine/warm";
import { TISSUE } from "./kite";
import { SUN } from "./land";

// What is within arm's reach: a dry-stone wall with slate on top, a garland of
// marigolds, a brass plate with tika and jamara, prayer flags, and the reel.

const TOP = 5.72;
const FACE = 9.55; // side of the wall that faces the visitor
const BACK = 8.55;

const stone = (name, sx, sy) => {
  const o = { repeat: true, clampY: false };
  const maps = { map: photo(`dashain/${name}_c.avif`, o), normalMap: photo(`dashain/${name}_n.avif`, { ...o, srgb: false }), roughnessMap: photo(`dashain/${name}_a.avif`, { ...o, srgb: false }) };
  Object.values(maps).forEach((t) => t.repeat.set(sx, sy));
  return { maps: Object.values(maps), material: new THREE.MeshStandardMaterial({ ...maps, metalness: 0, normalScale: new THREE.Vector2(1.2, 1.2) }) };
};

// A box with worn edges whose texture is laid on in world units.
function slab(w, h, d, r, bump = 0.012) {
  const g = new THREE.BoxGeometry(w, h, d, Math.max(2, Math.round(w * 9)), 3, Math.max(2, Math.round(d * 9)));
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const uv = g.attributes.uv;
  const s = r() * 9;
  for (let i = 0; i < p.count; i++) {
    let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const [nx, ny] = [Math.abs(n.getX(i)), Math.abs(n.getY(i))];
    uv.setXY(i, (nx > 0.5 ? z : x) * 0.42 + s, (ny > 0.5 ? z : y) * 0.42 + s);
    const wob = Math.sin(x * 5 + s) * Math.cos(z * 6 + s * 2) + 0.5 * Math.sin(x * 13 + z * 9 + s);
    const ex = Math.max(0, Math.abs(x) - (w / 2 - 0.05)) / 0.05;
    const ez = Math.max(0, Math.abs(z) - (d / 2 - 0.05)) / 0.05;
    y -= Math.sign(y) * (ex * ex + ez * ez) * 0.02;
    z += Math.sin(x * 4 + s) * 0.03 * Math.sign(z) + wob * bump;
    y += wob * bump;
    x += Math.sin(z * 6 + s) * 0.015;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

// One marigold head: rings of ruffled petals, tight in the middle.
function marigold() {
  const petals = [];
  const base = new THREE.Color("#ff8a00");
  const lip = new THREE.Color("#ffb21c");
  const c = new THREE.Color();
  for (let ring = 0; ring < 5; ring++) {
    const n = 7 + ring * 3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + ring * 0.7;
      const lean = 0.12 + ring * 0.34;
      const len = 0.62 + ring * 0.07;
      const w = 0.3;
      const pos = [];
      const col = [];
      const nor = [];
      for (const [u, v] of [[-0.5, 0], [0.5, 0], [-1, 0.75], [1, 0.75], [-0.6, 1], [0.6, 1]]) {
        const out = Math.sin(lean) * len * v + 0.05;
        const up = Math.cos(lean) * len * v * 0.9 + (v > 0.9 ? 0.04 : 0);
        const side = u * w * (0.6 + v * 0.5);
        pos.push(Math.cos(a) * out - Math.sin(a) * side, up, Math.sin(a) * out + Math.cos(a) * side);
        nor.push(Math.cos(a) * Math.sin(lean) * 0.9, 0.75, Math.sin(a) * Math.sin(lean) * 0.9);
        c.copy(base).lerp(lip, v).multiplyScalar(0.45 + 0.55 * v);
        col.push(c.r, c.g, c.b);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]);
      petals.push(g);
    }
  }
  return mergeGeometries(petals);
}

const shadows = (o, cast = true) => {
  o.castShadow = cast;
  o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
};

export async function makeTerrace() {
  const r = rng(5);
  const group = new THREE.Group();
  const wall = stone("stacked_stone_wall", 1, 1);
  const cap = stone("medieval_blocks_03", 1, 1);
  const wood = stone("weathered_brown_planks", 1, 1);
  cap.material.color.setRGB(1.5, 1.6, 1.75);
  wall.material.color.setRGB(1.9, 1.8, 1.7);

  // Wall
  const face = new THREE.PlaneGeometry(90, 3, 1, 1);
  face.attributes.uv.array.forEach((v, i, all) => (all[i] = i % 2 ? v * 3 * 0.36 : v * 90 * 0.36));
  const front = shadows(new THREE.Mesh(face, wall.material), false);
  front.position.set(0, TOP - 1.6, FACE - 0.06);
  group.add(front);
  const caps = [];
  for (let x = -44; x < 44; ) {
    const w = r.range(1.1, 2.1);
    const g = slab(w - 0.025, 0.13, FACE - BACK + r.range(0.02, 0.12), r);
    g.rotateY(r.range(-0.012, 0.012)).rotateZ(r.range(-0.008, 0.008)).translate(x + w / 2, TOP - 0.065 + r.range(-0.012, 0.012), (FACE + BACK) / 2 + r.range(-0.03, 0.03));
    caps.push(g);
    x += w;
  }
  group.add(shadows(new THREE.Mesh(mergeGeometries(caps), cap.material)));

  await breathe();

  // Garland, hung in swags from under the slate
  const bloom = marigold();
  const flower = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.75, emissive: "#ff7a00", emissiveIntensity: 0.05 });
  const spots = [];
  const swag = 2.35;
  for (let x = -18; x < 18; x += swag) {
    const drop = r.range(0.24, 0.36);
    const len = swag * 1.06;
    const n = Math.round(len / 0.078);
    for (let i = 0; i < n; i++) {
      const k = i / n;
      spots.push([x + k * swag, TOP - 0.1 - 4 * k * (1 - k) * drop, FACE + 0.07 + r.range(-0.012, 0.012), r.range(0.058, 0.072)]);
    }
  }
  // Loose ones on the plate and the wall
  const plate = [2.35, TOP, 9.02];
  for (let i = 0; i < 9; i++) {
    const a = 2.4 + i * 0.33;
    spots.push([plate[0] + Math.cos(a) * 0.36, TOP + 0.075, plate[2] + Math.sin(a) * 0.3, r.range(0.075, 0.095), true]);
  }
  for (const [x, z] of [[-1.7, 9.2], [-1.5, 8.98], [3.4, 9.25], [-7.4, 9.1], [8.1, 9]]) spots.push([x, TOP + 0.03, z, 0.09, true]);
  const garland = shadows(new THREE.InstancedMesh(bloom, flower, spots.length));
  const o = new THREE.Object3D();
  const tone = new THREE.Color();
  spots.forEach(([x, y, z, s, flat], i) => {
    o.position.set(x, y, z);
    if (flat) o.rotation.set(r.range(-0.3, 0.5), r() * TAU, r.range(-0.3, 0.3));
    else o.rotation.set(Math.PI / 2 + r.range(-0.7, 0.5), r.range(-0.8, 0.8), r() * TAU, "ZXY");
    o.scale.setScalar(s * 1.25);
    o.updateMatrix();
    garland.setMatrixAt(i, o.matrix);
    garland.setColorAt(i, tone.setHSL(0, 0, r.range(0.8, 1)).multiply(new THREE.Color(1, r() > 0.75 ? 1.25 : r.range(0.72, 1), 1)));
  });
  group.add(garland);

  await breathe();

  // Brass plate: tika in a bowl, jamara beside it
  const brass = new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 1, roughness: 0.27 });
  const lathe = (pts, n = 64) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
  const thali = shadows(new THREE.Mesh(lathe([[0, 0.02], [0.44, 0.02], [0.47, 0.03], [0.52, 0.085], [0.545, 0.09], [0.545, 0.075], [0.49, 0.01], [0, 0]]), brass));
  thali.position.set(...plate);
  const bowl = shadows(new THREE.Mesh(lathe([[0, 0.03], [0.09, 0.035], [0.15, 0.09], [0.17, 0.15], [0.182, 0.15], [0.165, 0.08], [0.1, 0.012], [0, 0.01]]), brass));
  bowl.position.set(plate[0] + 0.12, TOP + 0.02, plate[2] + 0.12);
  const moundGeo = new THREE.SphereGeometry(0.158, 40, 20, 0, TAU, 0, Math.PI / 2);
  const mp = moundGeo.attributes.position;
  for (let i = 0; i < mp.count; i++) {
    const k = 1 + 0.05 * Math.sin(mp.getX(i) * 90) * Math.sin(mp.getZ(i) * 90) + r.range(-0.03, 0.03);
    mp.setXYZ(i, mp.getX(i) * k, mp.getY(i) * 0.55 * k, mp.getZ(i) * k);
  }
  moundGeo.computeVertexNormals();
  const tika = shadows(new THREE.Mesh(moundGeo, new THREE.MeshStandardMaterial({ color: "#c00a1c", roughness: 0.6 })));
  tika.position.copy(bowl.position).add({ x: 0, y: 0.125, z: 0 });
  // Grains of rice in the tika
  const rice = shadows(new THREE.InstancedMesh(new THREE.SphereGeometry(0.0085, 6, 5).scale(1, 0.6, 2.2), new THREE.MeshStandardMaterial({ color: "#d2182c", roughness: 0.45 }), 260));
  for (let i = 0; i < 260; i++) {
    const a = r() * TAU;
    const k = Math.sqrt(r()) * 0.15;
    o.position.set(Math.cos(a) * k, Math.sqrt(Math.max(0, 0.0245 - k * k)) * 0.56 + 0.128, Math.sin(a) * k).add(bowl.position);
    o.rotation.set(r() * 3, r() * 6, r() * 3);
    o.scale.setScalar(1);
    o.updateMatrix();
    rice.setMatrixAt(i, o.matrix);
  }
  group.add(thali, bowl, tika, rice);

  await breathe();

  // Jamara: barley grown in the dark for nine days, so it comes up yellow.
  const blade = new THREE.PlaneGeometry(0.014, 0.44, 1, 5).translate(0, 0.22, 0);
  const bp = blade.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const k = bp.getY(i) / 0.44;
    bp.setX(i, bp.getX(i) * (1 - k * 0.75));
    bp.setZ(i, k * k * 0.09);
  }
  blade.computeVertexNormals();
  const time = { value: 0 };
  const grass = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6, emissive: "#a9a02a", emissiveIntensity: 0.12 });
  grass.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.vertexShader = `uniform float uTime;\n${sh.vertexShader}`.replace("#include <begin_vertex>", "vec3 transformed = position; float sw = position.y*position.y; transformed.z += sin(uTime*2.1 + instanceMatrix[3].x*9.)*sw*.16; transformed.x += sin(uTime*1.7 + instanceMatrix[3].z*11.)*sw*.10;");
  };
  const jamara = shadows(new THREE.InstancedMesh(blade, grass, 420));
  for (let i = 0; i < 420; i++) {
    const a = r() * TAU;
    const k = Math.sqrt(r()) * 0.15;
    o.position.set(plate[0] - 0.2 + Math.cos(a) * k, TOP + 0.03, plate[2] - 0.05 + Math.sin(a) * k);
    o.rotation.set(Math.sin(a) * k * 1.9 + r.range(-0.1, 0.1), r() * TAU, -Math.cos(a) * k * 1.9 + r.range(-0.1, 0.1), "XZY");
    o.scale.set(1, r.range(0.65, 1.1), 1);
    o.updateMatrix();
    jamara.setMatrixAt(i, o.matrix);
    jamara.setColorAt(i, tone.setHSL(r.range(0.15, 0.2), 0.62, r.range(0.4, 0.56)));
  }
  group.add(jamara);

  await breathe();

  // Prayer flags, printed by hand and faded by weather
  const flags = makeFlags(r, time);
  group.add(flags);

  await breathe();

  // Reel
  const reel = makeReel(wood.material);
  return {
    group,
    reel,
    ready: [...wall.maps, ...cap.maps, ...wood.maps],
    update(t) {
      time.value = t;
    },
  };
}

function makeFlags(r, time) {
  const w = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = w;
  const g = canvas.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, w, w);
  g.fillStyle = g.strokeStyle = "rgba(20,16,24,.62)";
  g.lineWidth = 5;
  g.strokeRect(44, 44, w - 88, w - 88);
  // Rows of woodblock script, too small to read from here
  for (let y = 72; y < w - 70; y += 26) {
    for (let x = 62; x < w - 70; ) {
      const l = r.range(7, 20);
      if (!(Math.abs(x - w / 2) < 84 && Math.abs(y - w / 2) < 84)) {
        g.fillRect(x, y, l, 3.4);
        g.fillRect(x + r.range(1, l), y, 2.6, r.range(8, 16));
        if (r() > 0.6) g.fillRect(x + r.range(1, l), y + 6, r.range(3, 8), 2.6);
      }
      x += l + r.range(3, 7);
    }
  }
  g.lineWidth = 6;
  g.beginPath();
  g.arc(w / 2, w / 2, 66, 0, 7);
  g.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    g.beginPath();
    g.moveTo(w / 2, w / 2);
    g.lineTo(w / 2 + Math.cos(a) * 66, w / 2 + Math.sin(a) * 66);
    g.stroke();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const group = new THREE.Group();
  const cloth = new THREE.PlaneGeometry(0.62, 0.7, 10, 10).translate(0, -0.35, 0);
  // Strung outwards from a pole at either side and behind the kites, so they frame the fight.
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const lines = [
    [V(-11, 14.6, -7), V(-36, 17, -15), 2.2],
    [V(-11, 13.6, -7), V(-32, 11.5, -13), 1.6],
    [V(14.5, 14.2, -7), V(40, 17, -15), 2.2],
  ];
  for (const x of [-11, 14.5]) {
    const pole = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 20, 12).translate(x, 5, -7), new THREE.MeshStandardMaterial({ color: "#a98650", roughness: 0.6 })));
    group.add(pole);
  }
  const colors = ["#2f62ad", "#f1ece0", "#c62a2f", "#2f8a4c", "#ecb62c"].map((c) => new THREE.Color(c));
  const count = lines.reduce((n, [a, b]) => n + Math.floor(a.distanceTo(b) / 0.98), 0);
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uMap: { value: map }, uTime: time, uSun: { value: SUN } },
    vertexShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv; varying vec3 vW, vC;
      void main(){ vUv = uv; vC = instanceColor; vec3 p = position; float k = -p.y/.7; float s = instanceMatrix[3].x*2.3;
        float gust = .6 + .4*sin(uTime*.6 + s*.2);
        p.z += (sin(uTime*4.2 + s - k*3.4 + p.x*3.)*.12 + sin(uTime*7.1 + s*1.7 - k*6. + p.x*6.)*.035)*k*gust + k*k*.24*gust;
        p.x += sin(uTime*2.6 + s - k*2.)*.05*k*gust + k*k*.10*gust; p.y += k*k*.12*gust;
        vec4 w = modelMatrix*instanceMatrix*vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; varying vec2 vUv; varying vec3 vC; ${TISSUE}
      void main(){ vec3 c = vC*texture2D(uMap, vUv).rgb*(.82 + .18*vUv.y); gl_FragColor = vec4(tissue(c, normalize(cross(dFdx(vW), dFdy(vW)))), 1.); }`,
  });
  const mesh = new THREE.InstancedMesh(cloth, material, count);
  mesh.frustumCulled = false;
  const o = new THREE.Object3D();
  let i = 0;
  for (const [a, b, sag] of lines) {
    const n = Math.floor(a.distanceTo(b) / 0.98);
    const at = (k) => new THREE.Vector3().lerpVectors(a, b, k).add(new THREE.Vector3(0, -4 * k * (1 - k) * sag, 0));
    const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 20 }, (_, j) => at(j / 19))), 60, 0.014, 5), new THREE.MeshStandardMaterial({ color: "#cfc6b4", roughness: 0.9 }));
    cord.frustumCulled = false;
    group.add(cord);
    for (let j = 0; j < n; j++, i++) {
      const k = (j + 0.5) / n;
      o.position.copy(at(k));
      const next = at(Math.min(1, k + 0.01));
      o.rotation.set(0, -Math.atan2(next.z - o.position.z, next.x - o.position.x) * 0.25 + (next.x < o.position.x ? Math.PI * 0.25 : 0), Math.atan2(next.y - o.position.y, Math.abs(next.x - o.position.x)) * (next.x < o.position.x ? -0.7 : 0.7));
      o.scale.setScalar(1.35);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, colors[j % 5]);
    }
  }
  group.add(mesh);
  return group;
}

// A lattai: the wooden reel the string runs off.
function makeReel(wood) {
  const group = new THREE.Group();
  const drum = new THREE.Group();
  const mat = wood.clone();
  mat.color.set("#e2b98a");
  mat.roughness = 0.7;
  const dark = wood.clone();
  dark.color.set("#8c5a38");
  const turned = (pts, m) => {
    const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40).rotateZ(Math.PI / 2);
    return shadows(new THREE.Mesh(g, m));
  };
  // Wound string: fine ridges in the normal, a slight sheen
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const g = canvas.getContext("2d");
  for (let x = 0; x < 512; x++) {
    const l = 172 + Math.sin(x * 1.57) * 46 + Math.sin(x * 0.21) * 12;
    g.fillStyle = `rgb(${l + 36},${l + 22},${l - 4})`;
    g.fillRect(x, 0, 1, 64);
  }
  const wound = new THREE.CanvasTexture(canvas);
  wound.colorSpace = THREE.SRGBColorSpace;
  wound.anisotropy = 8;
  const threadGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.98, 48, 12, true);
  const tp = threadGeo.attributes.position;
  const tuv = threadGeo.attributes.uv;
  for (let i = 0; i < tp.count; i++) {
    const k = 1 + 0.12 * Math.cos((tp.getY(i) / 0.98) * Math.PI);
    tp.setX(i, tp.getX(i) * k);
    tp.setZ(i, tp.getZ(i) * k);
    tuv.setXY(i, tp.getY(i) / 0.98 + 0.5, tuv.getX(i));
  }
  threadGeo.computeVertexNormals();
  threadGeo.rotateZ(Math.PI / 2);
  drum.add(shadows(new THREE.Mesh(threadGeo, new THREE.MeshStandardMaterial({ map: wound, roughness: 0.55 }))));
  const rim = [[0, -0.035], [0.4, -0.035], [0.425, -0.02], [0.425, 0.02], [0.4, 0.035], [0, 0.035]];
  const grip = [[0.045, 0], [0.06, 0.03], [0.05, 0.1], [0.075, 0.25], [0.08, 0.42], [0.06, 0.58], [0.085, 0.64], [0.07, 0.7], [0, 0.72]];
  for (const s of [-1, 1]) {
    const disc = turned(rim, mat);
    disc.position.x = s * 0.52;
    const handle = turned(grip, dark);
    if (s > 0) handle.rotation.y = Math.PI;
    handle.position.x = s * 0.55;
    drum.add(disc, handle);
  }
  group.add(drum);
  group.scale.setScalar(0.62);
  return { group, drum };
}
