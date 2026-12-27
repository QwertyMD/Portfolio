import * as THREE from "three";
import { PROJECTS } from "@/content";
import { DOWN, LEFT, RIGHT, UP } from "@/engine/input";
import { TAU, clamp, damp, easeInOut, lerp, rng, smooth } from "@/engine/math";
import { Post, disposeScene } from "@/engine/post";
import { linger, settle } from "@/engine/assets";
import { breathe, upload, warm } from "@/engine/warm";
import { SPAN, Strings, makeKite } from "./kite";
import { SUN, makeLand } from "./land";
import { makeTerrace } from "./terrace";

// Dashain from a terrace in Ghandruk. Ten kites are up, each one a project.
// Yours has glass on its string: touch a rival and it comes down to you.

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const EYE = V(0, 6.5, 14);
const SKY = -4; // depth the kites fight at
const FOV = 45;
const TAN = Math.tan((FOV * Math.PI) / 360);
const LIFT = 0.17; // how far the horizon sits below the middle, in screen heights
const SHREDS = 90;
const FAR = 16;

export async function createWorld({ renderer, input, sound, hud, reduced, emit, startAt, size }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 160);
  camera.position.copy(EYE);
  const r = rng(12);

  const [land, terrace] = await Promise.all([makeLand(), makeTerrace(renderer, camera), document.fonts.load('600 80px "Anek Devanagari"', "चेट").catch(() => null)]);
  await settle([...land.ready, ...terrace.ready]);
  scene.add(terrace.group);
  await upload(renderer, land.ready);
  const env = land.light(renderer);
  await breathe();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.75;

  const sunlight = new THREE.DirectionalLight("#ffe2b8", 4.2);
  sunlight.position.copy(SUN).multiplyScalar(30).add(V(0, 5, 9));
  sunlight.target.position.set(0, 5, 9);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.setScalar(2048);
  Object.assign(sunlight.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 60 });
  sunlight.shadow.bias = -0.0005;
  sunlight.shadow.normalBias = 0.01;
  scene.add(sunlight, sunlight.target);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const post = new Post(renderer, scene, camera, {
    backdrop: land,
    bloom: { strength: 0.12, radius: 0.6, threshold: 1.25 },
    uniforms: { uText: { value: 0 } },
    grade: /* glsl */ `
      vec3 grade(vec3 c, vec2 uv){
        vec2 q = uv - .5; c = mix(vec3(dot(c, vec3(.3,.6,.1))), c, 1.08); c *= 1. - dot(q,q)*.28; c *= 1. - .16*smoothstep(.86, 1., uv.y);
        float under = uRes.x > uRes.y ? smoothstep(.56, .06, uv.x)*smoothstep(1.15, .5, uv.y) : smoothstep(.70, .34, uv.y);
        return mix(c, c*vec3(.20,.23,.29), under*uText); }`,
  });

  // Rivals
  const rivals = [];
  for (const [i, p] of PROJECTS.entries()) {
    await breathe();
    const home = V((i - (PROJECTS.length - 1) / 2) * 5.4 + r.range(-0.6, 0.6), i % 2 ? r.range(12.4, 13.6) : r.range(8.6, 9.8), SKY + r.range(-1.2, 0.6));
    const kite = makeKite(p.id, i + 1);
    scene.add(kite.group);
    const tag = document.createElement("a");
    tag.className = "kite-tag";
    tag.href = `#/dashain/${p.id}`;
    tag.textContent = p.name;
    hud.append(tag);
    rivals.push({ i, ...kite, home, roof: V(home.x * 0.8 - 3 + r.range(-2, 2), -7, SKY - 10), tag, state: "up", t: 0, pos: home.clone(), from: V(), end: V(), duel: 0, rest: 0, freed: 1 });
  }

  // The visitor's kite and reel
  const mine = makeKite(null, 5);
  scene.add(mine.group);
  const me = { pos: V(0, 7, SKY + 1.2), vx: 0, vy: 0, ang: 0 };
  const reel = terrace.reel;
  scene.add(reel.group);
  const strings = new Strings(1 + rivals.length);
  scene.add(strings.mesh);

  // Kites too far away to fight
  const far = new THREE.InstancedMesh(
    new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0.5, 0, -0.45, 0, 0, 0.45, 0, 0, -0.45, 0, 0, 0, -0.5, 0, 0.45, 0, 0, 0, -0.42, 0, -0.14, -0.72, 0, 0.14, -0.72, 0], 3)),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.86 }),
    FAR,
  );
  const farAt = Array.from({ length: FAR }, (_, i) => {
    far.setColorAt(i, new THREE.Color(r.pick(["#c8323c", "#e8b43c", "#f4f2ee", "#d0507c", "#d8793a", "#3c5698"])));
    return { x: r.range(-62, 62), y: r.range(14, 36), z: r.range(-70, -36), s: r.range(0.8, 1.3), p: r() * 9 };
  });
  far.frustumCulled = false;
  scene.add(far);

  // Shreds of paper
  const bits = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.13), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), SHREDS);
  bits.frustumCulled = false;
  const bit = Array.from({ length: SHREDS }, (_, i) => {
    bits.setColorAt(i, new THREE.Color(r.pick(["#ffffff", "#ffc21a", "#e0262e", "#ff3f7a", "#ff8a00"])));
    return { p: V(0, -99, 0), v: V(), life: 0, a: r() * 6, w: r.range(4, 11) };
  });
  let nextBit = 0;
  scene.add(bits);
  const burst = (at, n, force) => {
    for (let k = 0; k < n; k++) {
      const b = bit[nextBit++ % SHREDS];
      const a = r() * TAU;
      const f = force * (0.3 + r());
      b.p.copy(at);
      b.v.set(Math.cos(a) * f + 1, Math.sin(a) * f + 1.5, r.range(0, 5));
      b.life = r.range(1.2, 2.6);
    }
  };

  const shout = document.createElement("p");
  shout.className = "shout";
  shout.lang = "ne";
  shout.textContent = "चेट!";
  hud.append(shout);
  const shoutAt = V();

  const count = document.createElement("div");
  count.className = "kite-count";
  count.setAttribute("role", "status");
  hud.append(count);
  const hint = document.createElement("p");
  hint.className = "hint";
  hint.textContent = input.touch ? "Drag your kite into another one to cut its string." : "Your kite follows the mouse. Run it into another one to cut its string.";
  hud.append(hint);

  const won = new Set();
  let index = -1;
  let lunge = null;
  let camX = 0;
  let camTo = 0;
  let steer = "idle";
  let seenX = input.x;
  let seenY = input.y;
  let lastTurn = 0;
  const aim = V(0, 6, 0);
  const a = V();
  const b = V();
  const q = new THREE.Object3D();
  const look = { x: 0, y: 0 };

  const view = () => {
    const s = size();
    return { s, h: (EYE.z - SKY) * TAN, w: (EYE.z - SKY) * TAN * s.aspect, limit: Math.max(8, 25 - (EYE.z - SKY) * TAN * s.aspect * 0.62) };
  };

  // Where a caught kite hangs, close enough to look at properly.
  const dock = (out) => {
    const s = size();
    const d = s.portrait ? SPAN / (0.76 * 2 * TAN * s.aspect) : SPAN / (0.66 * 2 * TAN);
    return out.set(camX + (s.portrait ? 0 : 0.4) * d * TAN * s.aspect, EYE.y + (2 * LIFT + (s.portrait ? 0.42 : 0.05)) * d * TAN, EYE.z - d);
  };

  const release = () => {
    const k = rivals[index];
    index = -1;
    if (!k) return;
    k.state = "away";
    k.t = 0;
    k.from.copy(k.pos);
  };

  const cut = (i) => {
    if (index >= 0 && index !== i) release();
    const k = rivals[i];
    index = i;
    lunge = null;
    k.state = "falling";
    k.t = 0;
    k.duel = 0;
    k.freed = 0;
    k.from.copy(k.pos);
    k.end.copy(k.pos);
    won.add(i);
    burst(k.pos, 34, 5);
    shoutAt.copy(k.pos).add(a.set(1.4, 1.2, 0));
    shout.getAnimations().forEach((x) => x.cancel());
    shout.animate({ opacity: [0, 1, 1, 0], scale: reduced ? [1, 1, 1, 1] : [0.86, 1, 1.03, 1.06], offset: [0, 0.12, 0.6, 1] }, { duration: 1500, easing: "ease-out" });
    sound.fx("cut");
    steer = steer === "idle" ? "idle" : steer;
  };

  function goTo(i) {
    if (i < 0) {
      release();
      lunge = null;
      return;
    }
    if (i === index || lunge?.i === i) return;
    if (index >= 0) release();
    lunge = { i, t: 0, from: me.pos.clone(), dur: reduced ? 0.05 : clamp(0.75 + Math.abs(rivals[i].home.x - me.pos.x) * 0.035, 0.8, 1.7) };
    if (rivals[i].state !== "up") {
      rivals[i].state = "up";
      rivals[i].rest = 0;
    }
    sound.fx("whoosh");
  }

  if (startAt >= 0) {
    const { limit } = view();
    camX = camTo = clamp(rivals[startAt].home.x, -limit, limit);
    me.pos.x = camX - 4;
    index = startAt;
    const k = rivals[startAt];
    k.state = "falling";
    k.t = 0.999;
    k.freed = 0;
    won.add(startAt);
  }

  function flyMine(dt, t, v) {
    const held = index >= 0;
    const ax = input.axis(LEFT, RIGHT);
    const ay = input.axis(DOWN, UP);
    const pointed = Math.abs(input.x - seenX) + Math.abs(input.y - seenY) > 0.002;
    seenX = input.x;
    seenY = input.y;
    if (ax || ay) {
      if (steer !== "keys") aim.copy(me.pos);
      steer = "keys";
    } else if (pointed && (!input.touch || input.down)) steer = "pointer";

    let stiff = 26;
    if (lunge) {
      const k = rivals[lunge.i];
      lunge.t = Math.min(1, lunge.t + dt / lunge.dur);
      const e = easeInOut(lunge.t);
      // Swing under the rival, then up through its string.
      a.copy(lunge.from).lerp(k.pos, e);
      a.y -= Math.sin(e * Math.PI) * 3.4;
      a.x += Math.sin(e * Math.PI) * (k.pos.x > lunge.from.x ? -1.5 : 1.5);
      me.vx = (a.x - me.pos.x) / Math.max(dt, 0.004);
      me.vy = (a.y - me.pos.y) / Math.max(dt, 0.004);
      me.pos.x = a.x;
      me.pos.y = a.y;
      camTo = clamp(k.home.x, -v.limit, v.limit);
      if (lunge.t >= 1) cut(lunge.i);
      return;
    }
    if (held || steer === "idle") {
      const s = v.s.portrait;
      aim.set(camX + v.w * (held ? (s ? -0.4 : -0.5) : -0.12) + Math.sin(t * 0.6) * v.w * 0.13, EYE.y + (held ? 7.5 : 3.6) + Math.sin(t * 1.2) * 1.1, 0);
      stiff = 9;
    } else if (steer === "keys") {
      aim.x = clamp(aim.x + ax * 15 * dt, -v.limit - v.w * 0.8, v.limit + v.w * 0.8);
      aim.y = clamp(aim.y + ay * 13 * dt, 5.6, 16);
      camTo = clamp(aim.x, -v.limit, v.limit);
    } else {
      const edge = Math.sign(input.x) * smooth(0.35, 1, Math.abs(input.x));
      if (!input.touch || input.down) camTo = clamp(camTo + edge * dt * 15, -v.limit, v.limit);
      aim.set(camX + input.x * v.w * 0.96, clamp(EYE.y + (input.y + 2 * LIFT) * v.h, 5.2, 16), 0);
    }
    camTo = clamp(camTo + input.wheel * 0.012, -v.limit, v.limit);
    // A fighter kite overshoots.
    me.vx += ((aim.x - me.pos.x) * stiff - me.vx * 6.4) * dt;
    me.vy += ((aim.y - me.pos.y) * stiff - me.vy * 6.4) * dt;
    me.pos.x += me.vx * dt;
    me.pos.y += me.vy * dt;
  }

  // Close enough to saw through? Checked on screen, against the kite and the
  // upper part of its string.
  function touching(k) {
    const mx = (me.pos.x - camX) / (EYE.z - me.pos.z);
    const my = (me.pos.y - EYE.y) / (EYE.z - me.pos.z);
    for (const f of [0, 0.12, 0.24, 0.36]) {
      const d = EYE.z - lerp(k.pos.z, k.roof.z, f);
      const x = (lerp(k.pos.x, k.roof.x, f) - camX) / d;
      const y = (lerp(k.pos.y, k.roof.y, f) - EYE.y) / d;
      if (Math.hypot(mx - x, my - y) * (EYE.z - SKY) < (f ? 0.75 : 1.5)) return true;
    }
    return false;
  }

  function flyRival(k, dt, t) {
    const { group, pos } = k;
    const ph = k.i * 1.9;
    k.uniforms.uTime.value = t;
    k.rest = Math.max(0, k.rest - dt);
    const wx = Math.sin(t * 0.55 + ph) * 0.8 + Math.sin(t * 1.3 + ph * 2) * 0.25;
    const wy = Math.sin(t * 0.8 + ph) * 0.55;
    const roll = Math.sin(t * 0.9 + ph) * 0.24 + Math.sin(t * 2.3 + ph) * 0.07;
    let loose = 0;
    k.t += dt;

    if (k.state === "up") {
      pos.set(k.home.x + wx, k.home.y + wy, k.home.z);
      const shake = k.duel * 0.35;
      pos.x += Math.sin(t * 47) * shake * 0.4;
      group.rotation.set(0.1, Math.sin(t * 0.7 + ph) * 0.22, roll + Math.sin(t * 38) * shake);
      if (index < 0 && !lunge && steer !== "idle" && k.rest <= 0 && touching(k)) {
        const speed = Math.hypot(me.vx, me.vy);
        k.duel += dt * (1 + speed * 0.22);
        if (r() < 0.35) burst(a.copy(pos).lerp(me.pos, 0.5), 1, 3);
        if (k.duel > 0.34) cut(k.i);
      } else k.duel = damp(k.duel, 0, 5, dt);
    } else if (k.state === "falling" || k.state === "held") {
      // Down like a leaf, side to side, and into your hands.
      const u = k.state === "held" ? 1 : clamp(k.t / (reduced ? 0.25 : 1.75));
      const e = u * u * (3 - 2 * u);
      const out = 1 - e;
      dock(b);
      pos.copy(k.from).lerp(b, e);
      pos.x += Math.sin(u * 9) * 2.1 * out * Math.min(1, u * 5);
      pos.y -= Math.sin(u * Math.PI) * 1.4 - Math.abs(Math.sin(u * 9)) * 0.7 * out;
      pos.y += Math.sin(t * 1.1) * 0.05 * e;
      loose = out;
      group.rotation.set(Math.sin(u * 13) * 1.0 * out - look.y * 0.32 * e + Math.sin(t * 0.8) * 0.05, Math.sin(u * 11) * 1.2 * out + look.x * 0.5 * e, Math.sin(u * 10 + 1) * 1.1 * out + (-0.1 + Math.sin(t * 0.63) * 0.05) * e);
      if (u >= 1 && k.state === "falling") {
        k.state = "held";
        sound.fx("land");
        emit({ type: "arrive", index: k.i });
      }
    } else if (k.state === "away") {
      const u = k.t;
      pos.set(k.from.x + u * 1.6 + Math.sin(u * 6) * 1.1, k.from.y - u * u * 5.2, k.from.z - u * 1.5);
      group.rotation.set(Math.sin(u * 7) * 0.8, Math.sin(u * 5) * 1.1, Math.sin(u * 6) * 0.8);
      loose = 1;
      if (u > 1.7) {
        k.state = "rising";
        k.t = 0;
        k.rest = 1;
      }
    } else {
      // Someone on the roof has patched it and sent it up again.
      const u = clamp(k.t / 2.8);
      const e = easeInOut(u);
      pos.copy(k.roof).lerp(a.set(k.home.x + wx, k.home.y + wy, k.home.z), e);
      pos.x += Math.sin(u * 12) * (1 - e) * 1.2;
      group.rotation.set(0.1, 0, roll + Math.sin(u * 14) * 0.5 * (1 - e));
      if (u >= 1) {
        k.state = "up";
        k.rest = 1.4;
      }
    }
    group.position.copy(pos);
    k.uniforms.uSlack.value = loose;
  }

  function update(dt, t) {
    const v = view();
    const { s } = v;
    if (index >= 0 && rivals[index].state === "held" && (input.tap || input.axis(LEFT, RIGHT) || input.axis(DOWN, UP) || input.hit("Space"))) {
      release();
      emit({ type: "depart" });
    }

    land.update(reduced ? 0 : t);
    terrace.update(reduced ? 0 : t);
    flyMine(dt, t, v);
    camX = damp(camX, camTo, lunge ? 5 : 3.2, dt);
    look.x = damp(look.x, input.touch ? Math.sin(t * 0.5) * 0.4 : input.x, 4, dt);
    look.y = damp(look.y, input.touch ? Math.sin(t * 0.7) * 0.3 : input.y, 4, dt);
    camera.position.set(camX + (reduced ? 0 : look.x * 0.35), EYE.y + (reduced ? 0 : look.y * 0.25), EYE.z);
    camera.setViewOffset(s.w, s.h, 0, -LIFT * s.h, s.w, s.h);
    camera.updateMatrixWorld();
    // The mountains share the lens but not the scale: half a metre to the unit.
    const far_ = land.camera;
    far_.fov = FOV;
    far_.aspect = s.aspect;
    far_.position.set(camera.position.x * 0.5, (camera.position.y - EYE.y) * 0.5, 0);
    far_.setViewOffset(s.w, s.h, 0, -LIFT * s.h, s.w, s.h);
    // Shadows only where someone is looking.
    sunlight.target.position.x = camX;
    sunlight.position.x = SUN.x * 30 + camX;
    post.uniforms.uText.value = damp(post.uniforms.uText.value, index >= 0 ? 1 : 0, 3, dt);

    rivals.forEach((k) => flyRival(k, dt, t));

    // My kite points where it is going.
    const speed = Math.hypot(me.vx, me.vy);
    const heading = Math.atan2(-me.vx, me.vy);
    const want = Math.sin(t * 1.7) * 0.16 * (1 - smooth(1, 9, speed)) + heading * smooth(2, 13, speed);
    const turn = ((want - me.ang + Math.PI * 3) % TAU) - Math.PI;
    me.ang += turn * (1 - Math.exp(-9 * dt));
    mine.group.position.copy(me.pos);
    mine.group.rotation.set(0.12, clamp(me.vx * 0.03, -0.5, 0.5), me.ang);
    mine.group.scale.setScalar(0.86);
    mine.uniforms.uTime.value = t;
    mine.uniforms.uSlack.value = smooth(6, 24, speed);

    // Reel, in the visitor's hands at the bottom of the frame
    const rd = 4.3;
    const rh = rd * TAN;
    reel.group.position.set(camera.position.x + (s.portrait ? 0.35 : 0.24) * rh * s.aspect, camera.position.y - rh * (index >= 0 ? 1.15 : 0.6), EYE.z - rd);
    const run = Math.hypot(me.pos.x - reel.group.position.x, me.pos.y - reel.group.position.y);
    reel.drum.rotation.x += (run - lastTurn) * 1.4;
    lastTurn = run;
    reel.group.rotation.z = clamp((me.pos.x - camX) * -0.018, -0.3, 0.3);

    // Strings
    const px = (1.15 * TAN) / s.h;
    a.copy(reel.group.position).setY(reel.group.position.y + 0.2);
    b.set(0, 0.15, 0.05).applyEuler(mine.group.rotation).add(me.pos);
    strings.set(0, a, b, lerp(0.9, 0.05, smooth(2, 16, speed)), camera.position, px * 1.5);
    rivals.forEach((k) => {
      if (k.state === "up" || k.state === "rising") {
        b.set(0, 0.1, 0.05).applyEuler(k.group.rotation).add(k.pos);
        k.end.copy(b);
        k.freed = 0;
        strings.set(k.i + 1, k.roof, b, 0.8, camera.position, px, k.duel * 0.25, t);
      } else if (k.freed < 1) {
        k.freed += dt / 1.5;
        const u = clamp(k.freed);
        b.copy(k.end).lerp(k.roof, u * u);
        b.x += Math.sin(u * 5) * 2.6 * (1 - u);
        if (u >= 1) strings.hide(k.i + 1);
        else strings.set(k.i + 1, k.roof, b, 1.5 + u * 2, camera.position, px);
      }
    });
    strings.commit();

    // Shreds, distant kites
    bit.forEach((o, i) => {
      o.life -= dt;
      if (o.life > 0) {
        o.v.multiplyScalar(Math.exp(-1.6 * dt));
        o.v.y -= 3.2 * dt;
        o.v.x += 1.6 * dt;
        o.p.addScaledVector(o.v, dt);
      }
      q.position.copy(o.p);
      q.rotation.set(t * o.w + o.a, t * o.w * 0.7, o.a);
      q.scale.setScalar(o.life > 0 ? Math.min(1, o.life * 2) : 0);
      q.updateMatrix();
      bits.setMatrixAt(i, q.matrix);
    });
    bits.instanceMatrix.needsUpdate = true;
    farAt.forEach((o, i) => {
      q.position.set(o.x + Math.sin(t * 0.4 + o.p) * 1.4, o.y + Math.sin(t * 0.7 + o.p * 2) * 0.7, o.z);
      q.rotation.set(0, Math.sin(t + o.p) * 0.5, Math.sin(t * 0.8 + o.p) * 0.6);
      q.scale.setScalar(o.s);
      q.updateMatrix();
      far.setMatrixAt(i, q.matrix);
    });
    far.instanceMatrix.needsUpdate = true;

    // Words
    const free = index < 0;
    rivals.forEach((k) => {
      a.copy(k.pos).project(camera);
      const on = free && k.state === "up" && Math.abs(a.x) < 1.05;
      k.tag.style.display = on ? "" : "none";
      if (!on) return;
      const px2 = (SPAN * s.h) / (2 * TAN * (camera.position.z - k.pos.z));
      k.tag.style.setProperty("--hit", `${(px2 * 0.8).toFixed(0)}px`);
      k.tag.style.transform = `translate(${(((a.x + 1) / 2) * s.w).toFixed(1)}px, ${(((1 - a.y) / 2) * s.h + px2 * 0.62).toFixed(1)}px) translateX(-50%)`;
    });
    a.copy(shoutAt).project(camera);
    shout.style.transform = `translate(${(((a.x + 1) / 2) * s.w).toFixed(1)}px, ${(((1 - a.y) / 2) * s.h).toFixed(1)}px) translate(-50%, -50%)`;
    const line = index >= 0 && rivals[index].state === "held" ? (input.touch ? "Tap the sky to let it go" : "Click the sky to let it go") : won.size === rivals.length ? "All ten cut. The sky is yours." : won.size ? `${won.size} of ${rivals.length} cut` : "";
    if (count.textContent !== line) count.textContent = line;
    count.hidden = !line;
    hint.classList.toggle("gone", won.size > 0);
  }

  const s0 = size();
  camera.aspect = land.camera.aspect = s0.aspect;
  camera.updateProjectionMatrix();
  land.camera.updateProjectionMatrix();
  post.resize(s0.pw, s0.ph);
  await warm(renderer, ...post.parts());
  await linger([...land.ready, ...terrace.ready]);

  return {
    update,
    ease: () => post.ease(),
    goTo,
    render: (t) => post.render(t),
    resize(s) {
      camera.aspect = s.aspect;
      camera.updateProjectionMatrix();
      post.resize(s.pw, s.ph);
    },
    dispose() {
      renderer.shadowMap.enabled = false;
      sunlight.shadow.dispose();
      env.dispose();
      disposeScene(land.scene);
      disposeScene(scene);
      post.dispose();
    },
  };
}
