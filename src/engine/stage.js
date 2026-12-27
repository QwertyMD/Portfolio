import * as THREE from "three";
import { sweep } from "./assets";
import { FULLSCREEN_VERT, HASH } from "./glsl";
import { Input } from "./input";
import { clamp, easeInOut } from "./math";
import { SAMPLED, bakedNoise } from "./noise";
import { Sound } from "./sound";
import { live } from "./warm";

const LOADERS = {
  home: () => import("@/worlds/home"),
  space: () => import("@/worlds/space"),
  dashain: () => import("@/worlds/dashain"),
};

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

// Owns the canvas, the loop and the current world. Every change of world passes
// through a rush of stars or a bank of cloud, which carries on until it is built.
export class Stage {
  constructor(canvas, hud, { onEvent, reduced }) {
    this.canvas = canvas;
    this.hud = hud;
    this.onEvent = onEvent;
    this.reduced = reduced;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    this.renderer.autoClear = true;
    // Asking for the log makes the browser wait for each shader in turn.
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV && location.search.includes("debug");
    live.renderer = this.renderer;
    live.busy = () => this.cover.on;
    this.maxDpr = Math.min(devicePixelRatio || 1, matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75);
    this.dpr = this.maxDpr;
    this.input = new Input(canvas);
    this.sound = new Sound();
    this.world = null;
    this.worldId = null;
    this.time = 0;
    this.last = performance.now();
    this.slow = 0;
    this.fast = 0;
    this.queue = Promise.resolve();
    this.token = 0;
    this.cover = this.makeCover();
    this.resize = this.resize.bind(this);
    this.frame = this.frame.bind(this);
    addEventListener("resize", this.resize);
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }

  makeCover() {
    const uniforms = { uAspect: { value: 1 }, uMix: { value: 1 }, uCloud: { value: 0 }, uTime: { value: 0 }, uNoise: { value: bakedNoise() } };
    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: /* glsl */ `
        uniform float uAspect, uMix, uCloud, uTime; varying vec2 vUv; ${HASH} ${SAMPLED}
        void main(){
          vec2 p = (vUv - .5)*vec2(uAspect, 1.); float d = length(p);
          if(uCloud < .5){
            // Stars streaming past from a point ahead
            vec3 c = vec3(0.); float turn = atan(p.y, p.x)/6.2831853 + .5;
            for(int i=0;i<4;i++){ float fi = float(i), n = 70. + 46.*fi; float lane = floor(turn*n); float h = hash21(vec2(lane, fi*7. + 1.)), g = hash21(vec2(lane, fi*13. + 5.));
              float run = log(max(d, .001))*(.55 + .35*h) - uTime*(.42 + .5*g) + h*17.; float f = fract(run), id = floor(run);
              float on = step(.45, hash21(vec2(lane + id*31., fi)));
              float off = abs(fract(turn*n) - .5 - (g - .5)*.5)/n*6.2831853*d;
              float w = .0007 + .0013*d; float tail = smoothstep(.0, .22, f)*smoothstep(.27, .23, f);
              c += mix(vec3(.62,.76,1.), vec3(1.,.90,.78), g)*tail*smoothstep(w, w*.25, off)*on*smoothstep(.02, .45, d)*(.35 + h); }
            gl_FragColor = vec4(c, smoothstep(0., 1., uMix)); return; }
          // Fly through it: banks swell from ahead and pass, one after another.
          float n = 0.;
          for(int i=0;i<2;i++){ float s = uTime*.16 + float(i)*.5, k = fract(s); vec2 q = p*(2.9 - 2.3*k) + hash22(vec2(floor(s), float(i)))*40.; n += fbm(q + fbm(q*1.7)*1.1)*(1. - abs(2.*k - 1.)); }
          float a = smoothstep(0., .42, uMix*1.5 - .5 + (n - .5)*.9 + (d - .5)*.35*(1. - uMix));
          vec3 c = mix(vec3(.60,.71,.85), vec3(.97,.98,.99), smoothstep(.26, .66, n + p.y*.2));
          gl_FragColor = vec4(c, max(a, smoothstep(.9, 1., uMix))); }`,
    });
    const scene = new THREE.Scene();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { scene, camera: new THREE.Camera(), uniforms, on: true };
  }

  setCover(k) {
    this.cover.uniforms.uMix.value = k;
    this.cover.on = k > 0;
  }

  tween(ms, fn) {
    if (this.reduced) ms = Math.min(ms, 250);
    return new Promise((resolve) => {
      const start = performance.now();
      const step = () => {
        const k = clamp((performance.now() - start) / ms);
        fn(k);
        if (k < 1 && !this.dead) requestAnimationFrame(step);
        else resolve();
      };
      step();
    });
  }

  // Requests are queued; only the latest one is carried out.
  show(id, project = -1) {
    const token = ++this.token;
    this.wanted = { id, project };
    this.queue = this.queue.then(() => (token === this.token && !this.dead ? this.change(id, project) : null));
    return this.queue;
  }

  async change(id, project) {
    if (id === this.worldId) {
      this.world?.goTo?.(project);
      return;
    }
    const from = this.worldId;
    const cloud = id === "dashain" || (id === "home" && from === "dashain");
    const module = LOADERS[id]();
    this.onEvent({ type: "leaving", from, to: id, cloud });
    this.cover.uniforms.uCloud.value = cloud ? 1 : 0;
    if (from) {
      if (from === "home") await this.world.expand(id, this.reduced);
      await this.tween(from === "home" ? 480 : 520, (k) => this.setCover(easeInOut(k)));
    } else this.setCover(1);

    this.dropWorld();
    await nextFrame();
    const { createWorld } = await module;
    if (this.dead) return;
    const world = await createWorld({
      renderer: this.renderer,
      input: this.input,
      sound: this.sound,
      hud: this.hud,
      reduced: this.reduced,
      emit: (e) => this.onEvent(e),
      from,
      startAt: project,
      size: () => this.size,
    });
    if (this.dead) return world.dispose();
    sweep();
    this.world = world;
    this.worldId = id;
    world.resize?.(this.size);
    this.input.endFrame();
    this.sound.play(id);
    this.onEvent({ type: "world", id });
    // Let shaders compile and the first frames settle behind the cover.
    await nextFrame();
    await nextFrame();
    await this.tween(from ? 750 : 1000, (k) => this.setCover(1 - easeInOut(k)));
  }

  dropWorld() {
    this.world?.dispose();
    this.world = null;
    this.worldId = null;
    this.hud.replaceChildren();
    this.renderer.renderLists.dispose();
  }

  resize() {
    const w = innerWidth;
    const h = innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.size = { w, h, dpr: this.dpr, pw: Math.floor(w * this.dpr), ph: Math.floor(h * this.dpr), aspect: w / h, portrait: h > w };
    this.cover.uniforms.uAspect.value = w / h;
    this.world?.resize?.(this.size);
  }

  // On weak GPUs give up edge smoothing first, then resolution.
  adapt(ms) {
    if (document.hidden || this.cover.on || !this.world) return;
    if (ms > 24) this.slow++;
    else this.slow = Math.max(0, this.slow - 0.5);
    if (this.slow > 40 && this.world.ease?.()) this.slow = 0;
    else if (this.slow > 40 && this.dpr > 0.7) {
      this.dpr = Math.max(0.7, this.dpr * 0.82);
      this.slow = 0;
      this.resize();
    }
  }

  frame(now) {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.frame);
    const ms = now - this.last;
    this.last = now;
    // Nothing to draw while a page covers the canvas.
    if (this.paused) return;
    const dt = Math.min(ms / 1000, 0.05);
    this.time += dt;
    this.adapt(ms);
    if (this.world) {
      this.world.update(dt, this.time);
      this.renderer.setRenderTarget(null);
      this.world.render(this.time);
      this.input.endFrame();
    } else if (!this.cover.on) {
      return;
    }
    if (this.cover.on) {
      this.cover.uniforms.uTime.value = this.reduced ? 3 : this.time;
      this.renderer.setRenderTarget(null);
      this.renderer.autoClear = !this.world;
      this.renderer.render(this.cover.scene, this.cover.camera);
      this.renderer.autoClear = true;
    }
  }

  dispose() {
    this.dead = true;
    if (live.renderer === this.renderer) live.renderer = null;
    cancelAnimationFrame(this.raf);
    removeEventListener("resize", this.resize);
    this.dropWorld();
    sweep();
    this.input.dispose();
    this.sound.dispose();
    this.renderer.dispose();
  }
}
