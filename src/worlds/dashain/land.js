import * as THREE from "three";
import { photo, pixels } from "@/engine/assets";
import { SAMPLED, bakedNoise } from "@/engine/noise";
import { breathe } from "@/engine/warm";
import { RINGS } from "./rings";

// The view north-east from Ghandruk (28.3765 N, 83.8075 E): Annapurna South on
// the left, Hiunchuli, then Machhapuchhre. Heights and colour are real; distances
// are metres and the eye is at the origin.

const EYE = 2134;
const HEAD = (25 * Math.PI) / 180;
const SPAN = (76 * Math.PI) / 180;
const SLICES = 16;
const AREA = { west: -7020.9, east: 38016.0, north: 26206.3, south: -807.9 };
export const SUN = new THREE.Vector3(0.905, 0.423, -0.047).normalize();

// The photographed sky covers straight up to 5.4 degrees below level.
const SKY = /* glsl */ `
  uniform sampler2D uSky;
  vec2 skyAt(vec3 d){ float a = atan(d.x, -d.z); return vec2(.364 + (a - 1.5184)/6.2831853, 1. - (1.5707963 - asin(clamp(d.y, -.09, 1.)))/1.6650); }`;

async function buildMesh() {
  const px = await pixels("dashain/height.png");
  const { width: cols, height: rows, data } = px;
  const step = 2; // every other point; the rest cannot be told apart on screen
  const nc = Math.floor((cols - 1) / step) + 1;
  const nr = Math.floor((rows - 1) / step) + 1;
  const ids = new Int32Array(nc * nr).fill(-1);
  const sin = new Float32Array(nc);
  const cos = new Float32Array(nc);
  for (let c = 0; c < nc; c++) {
    const a = -SPAN + (2 * SPAN * c * step) / (cols - 1);
    sin[c] = Math.sin(a);
    cos[c] = Math.cos(a);
  }
  let n = 0;
  for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) if (data[(r * step * cols + c * step) * 4 + 2] > 128) ids[r * nc + c] = n++;
  const pos = new Float32Array(n * 3);
  for (let r = 0; r < nr; r++) {
    const d = RINGS[r * step];
    for (let c = 0; c < nc; c++) {
      const id = ids[r * nc + c];
      if (id < 0) continue;
      const o = (r * step * cols + c * step) * 4;
      pos[id * 3] = sin[c] * d;
      pos[id * 3 + 1] = ((data[o] << 8) | data[o + 1]) / 7 - 500 - EYE;
      pos[id * 3 + 2] = -cos[c] * d;
    }
  }
  // Cut into slices like a cake, so that the ones out of view cost nothing.
  const position = new THREE.BufferAttribute(pos, 3);
  const per = Math.ceil((nc - 1) / SLICES);
  const slices = [];
  for (let s = 0; s < SLICES; s++) {
    await breathe();
    const idx = [];
    const box = new THREE.Box3();
    const p = new THREE.Vector3();
    for (let r = 0; r < nr - 1; r++) {
      for (let c = s * per; c < Math.min(nc - 1, (s + 1) * per); c++) {
        const a = ids[r * nc + c];
        const b = ids[r * nc + c + 1];
        const e = ids[(r + 1) * nc + c];
        const f = ids[(r + 1) * nc + c + 1];
        if (a < 0 || b < 0 || e < 0 || f < 0) continue;
        idx.push(a, b, e, b, f, e);
        box.expandByPoint(p.fromArray(pos, a * 3)).expandByPoint(p.fromArray(pos, f * 3));
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", position);
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    slices.push(g);
  }
  return slices;
}

export async function makeLand() {
  const sky = photo("dashain/sky.webp", { repeat: true });
  const ground = photo("dashain/ground.webp", { aniso: 16 });
  const uniforms = { uSky: { value: sky }, uGround: { value: ground }, uTime: { value: 0 }, uSun: { value: SUN }, uNoise: { value: bakedNoise() } };
  const scene = new THREE.Scene();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 48, 32),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      vertexShader: "varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*vec4(mat3(viewMatrix)*position, 1.); gl_Position = p.xyww; }",
      fragmentShader: /* glsl */ `
        varying vec3 vD; ${SKY} uniform vec3 uSun; uniform float uTime;
        void main(){
          vec3 d = normalize(vD); vec2 uv = skyAt(d); vec2 dx = dFdx(uv), dy = dFdy(uv); dx.x = fract(dx.x + .5) - .5; dy.x = fract(dy.x + .5) - .5;
          vec3 c = textureGrad(uSky, uv, dx, dy).rgb;
          float s = max(dot(d, uSun), 0.);
          c = c*1.25 + vec3(1.,.86,.66)*(pow(s, 900.)*30. + pow(s, 40.)*.35);
          // Below the horizon there is only hillside; this part feeds the light on the terrace.
          c = mix(c, vec3(.10,.12,.07), smoothstep(-.02, -.10, d.y));
          gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -1;
  scene.add(dome);

  const slices = await buildMesh();
  const material = new THREE.ShaderMaterial({
      uniforms,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec3 vP; varying vec2 vUv;
        void main(){ vP = position; float s = ${Math.sin(HEAD).toFixed(6)}, c = ${Math.cos(HEAD).toFixed(6)};
          float e = position.x*c - position.z*s, n = -position.x*s - position.z*c;
          vUv = vec2((e - (${AREA.west.toFixed(1)}))/${(AREA.east - AREA.west).toFixed(1)}, (n - (${AREA.south.toFixed(1)}))/${(AREA.north - AREA.south).toFixed(1)});
          gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`,
      fragmentShader: /* glsl */ `
        varying vec3 vP; varying vec2 vUv; uniform sampler2D uGround; uniform float uTime; uniform vec3 uSun; ${SKY} ${SAMPLED}
        void main(){
          float dist = length(vP); vec3 v = vP/dist; float alt = vP.y + ${EYE.toFixed(1)};
          vec3 c = texture2D(uGround, vUv).rgb; float lum = dot(c, vec3(.3,.6,.1));
          float snow = smoothstep(.22, .55, lum)*smoothstep(3600., 4600., alt);
          // The satellite sees eleven metres to a pixel. Closer than that, trees.
          vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); if(dot(n, v) > 0.) n = -n;
          float near = smoothstep(9000., 900., dist);
          float woods = smoothstep(.0, .035, c.g - max(c.r, c.b)*.92)*(1. - snow);
          float px = dist*.0011;
          float a = vnoise(vP.xz*.085 + vP.y*.05), b = vnoise(vP.xz*.24 + vP.y*.16), e = vnoise(vP.xz*.62 + vP.y*.4);
          float tree = a*.45*smoothstep(12., 5., px) + b*.35*smoothstep(4., 1.6, px) + e*.3*smoothstep(1.6, .5, px);
          c *= 1. + (tree - .42)*near*mix(.55, 1.3, woods);
          // Crowns catch the sun on one side.
          vec2 q = vP.xz*.11 + vP.y*.03, w2 = vec2(.42, -.05); float lit = (vnoise(q + w2) - vnoise(q))*smoothstep(8., 3., px) + (vnoise(q*2.7 + w2) - vnoise(q*2.7))*.8*smoothstep(3.4, 1.2, px);
          c *= clamp(1. - lit*near*mix(.7, 2.2, woods), .25, 2.2);
          // Terraced fields follow the contours.
          float step_ = fract(alt*.11 + vnoise(vP.xz*.006)*3.); c *= 1. - smoothstep(.06, .16, lum)*(1. - snow)*near*.16*smoothstep(.25, .0, abs(step_ - .5))*smoothstep(5., 1.5, px);
          // Rock and ice keep their edges at a distance.
          float crag = fbm(vec2(vP.x + vP.z*.6, vP.y*1.4)*.012) - .47; c *= 1. + crag*.55*smoothstep(3000., 3900., alt)*(1. - snow*.55);
          float bare = smoothstep(.66, .40, abs(n.y) + (vnoise(vec2(vP.x + vP.z, vP.y)*.02) - .5)*.35)*snow; c *= mix(vec3(1.), vec3(.60,.58,.60), bare*.75);
          c *= mix(vec3(1.32,1.20,1.02), vec3(1.42,1.38,1.36), snow);

          // Air: blue over distance, thicker low down, brighter towards the sun.
          vec3 air = textureLod(uSky, skyAt(normalize(vec3(v.x, max(v.y, 0.)*.4 + .05, v.z))), 6.).rgb*1.2;
          float hazy = 1. - exp(-dist*(.000022 + .000030*exp(-max(alt - 1200., 0.)/1500.)));
          float s = max(dot(v, uSun), 0.);
          air += vec3(1.,.80,.55)*pow(s, 5.)*.35;
          c = mix(c, air*vec3(.86,.95,1.06), hazy*.92);

          // Morning cloud lying in the valleys.
          vec2 w = vP.xz*.00034 + vec2(uTime*.004, uTime*.0016); float roll = fbm(w + fbm(w*1.9 + 4.)*.8);
          float top = 1850. + roll*1500. + 260.*sin(vP.x*.0004);
          float mist = smoothstep(top, top - 900., alt)*smoothstep(1900., 6500., dist)*smoothstep(.30, .62, roll);
          float band = smoothstep(.56, .78, fbm(vec2(vP.x*.00028 + uTime*.006, vP.z*.0002 + 7.)))*smoothstep(260., 0., abs(alt - 3700. - 500.*vnoise(vP.xz*.0003)))*smoothstep(7000., 11000., dist);
          c = mix(c, air*1.05 + vec3(.30,.27,.24)*(.6 + .6*s), clamp(mist*.86 + band*.6, 0., .92));
          gl_FragColor = vec4(c, 1.); }`,
  });
  const land = new THREE.Group();
  for (const g of slices) land.add(new THREE.Mesh(g, material));
  scene.add(land);

  return {
    scene,
    camera: new THREE.PerspectiveCamera(45, 1, 25, 70000),
    ready: [sky, ground],
    // Light for the terrace, taken from the same sky.
    light(renderer) {
      const room = new THREE.PMREMGenerator(renderer);
      land.visible = false;
      const env = room.fromScene(scene, 0, 1, 100);
      land.visible = true;
      room.dispose();
      return env;
    },
    update(t) {
      uniforms.uTime.value = t;
    },
  };
}
