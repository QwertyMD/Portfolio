import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FULLSCREEN_VERT, NOISE } from "./glsl";

// Edge smoothing, halved for good once a machine proves too slow for it.
export const smoothing = {
  samples: 4,
  // Returns false when there is nothing left to give up.
  lower() {
    if (this.samples <= 2) return false;
    this.samples = 2;
    return true;
  },
};

export const TONE = /* glsl */ `
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
  vec3 toSrgb(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, 0.), vec3(1./2.4)) - .055, step(.0031308, c)); }`;

// Scene, then bloom, then one grading pass per world. A world supplies a GLSL
// `lens(uv)` that bends the picture and a `grade(col, uv)` that colours it.
export class Post {
  constructor(renderer, scene, camera, { bloom, lens, grade, uniforms = {}, backdrop }) {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const target = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: smoothing.samples });
    this.composer = new EffectComposer(renderer, target);
    this.composer.setPixelRatio(1);
    // A backdrop has its own idea of near and far, so it is drawn first and its depth thrown away.
    if (backdrop) this.composer.addPass(new RenderPass(backdrop.scene, backdrop.camera));
    const main = new RenderPass(scene, camera);
    if (backdrop) {
      main.clear = false;
      main.clearDepth = true;
    }
    this.composer.addPass(main);
    if (bloom) {
      this.bloom = new UnrealBloomPass(size.clone().multiplyScalar(0.5), bloom.strength, bloom.radius, bloom.threshold);
      this.composer.addPass(this.bloom);
    }
    this.uniforms = {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uRes: { value: size.clone() },
      ...uniforms,
    };
    this.grade = new ShaderPass(
      new THREE.ShaderMaterial({
        uniforms: this.uniforms,
        vertexShader: FULLSCREEN_VERT,
        fragmentShader: /* glsl */ `
          uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes;
          varying vec2 vUv;
          ${Object.entries(uniforms).map(([k, u]) => `uniform ${glslType(u.value)} ${k};`).join("\n")}
          ${NOISE}
          vec3 tap(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
          ${lens ?? "vec3 lens(vec2 uv){ return tap(uv); }"}
          ${grade ?? "vec3 grade(vec3 c, vec2 uv){ return c; }"}
          ${TONE}
          void main(){
            vec3 c = lens(vUv);
            c = aces(c * .82);
            c = toSrgb(c);
            c = grade(c, vUv);
            c += (hash21(gl_FragCoord.xy + fract(uTime)*91.7) - .5) / 160.;
            gl_FragColor = vec4(c, 1.);
          }`,
        depthTest: false,
        depthWrite: false,
      }),
    );
    // ShaderPass clones uniforms only when given a plain shader object, so ours stay shared.
    this.grade.uniforms = this.uniforms;
    this.composer.addPass(this.grade);
  }

  ease() {
    if (!smoothing.lower()) return false;
    for (const t of [this.composer.renderTarget1, this.composer.renderTarget2]) {
      t.samples = smoothing.samples;
      t.dispose();
    }
    return true;
  }

  // Everything drawn here, for `warm`.
  parts() {
    const target = this.composer.renderTarget1;
    const quads = [{ material: this.grade.material, target: null }];
    if (this.bloom) for (const material of [this.bloom.materialHighPassFilter, ...this.bloom.separableBlurMaterials, this.bloom.compositeMaterial, this.bloom.blendMaterial]) quads.push({ material, target });
    const scenes = this.composer.passes.filter((p) => p.scene && p.camera).map((p) => ({ scene: p.scene, camera: p.camera, target }));
    return [scenes, quads];
  }

  resize(w, h) {
    this.composer.setSize(w, h);
    this.bloom?.setSize(w * 0.5, h * 0.5);
    this.uniforms.uRes.value.set(w, h);
  }

  render(t) {
    this.uniforms.uTime.value = t;
    this.composer.render();
  }

  dispose() {
    this.composer.passes.forEach((p) => p.dispose?.());
    this.composer.dispose();
  }
}

function glslType(v) {
  if (typeof v === "number") return "float";
  if (v?.isVector2) return "vec2";
  if (v?.isVector3 || v?.isColor) return "vec3";
  if (v?.isVector4) return "vec4";
  return "sampler2D";
}

export function disposeScene(scene) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value?.isTexture) u.value.dispose();
      m.dispose();
    }
    if (o.isInstancedMesh) o.dispose();
  });
}
