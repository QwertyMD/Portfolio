import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GROUPS, PROJECTS } from "@/content";
import { NOISE } from "@/engine/glsl";
import { DOWN, LEFT, RIGHT, UP } from "@/engine/input";
import { TAU, clamp, damp, easeInOut, lerp, rng, smooth } from "@/engine/math";
import { linger, photo, settle, want as sendFor } from "@/engine/assets";
import { Post, disposeScene } from "@/engine/post";
import { breathe, warm, warmLate } from "@/engine/warm";
import { makeHeavens } from "../planet";
import { buildBody } from "./bodies";
import { makeCraft } from "./craft";
import { makeGalaxy, makeStreaks } from "./sky";

// Three galaxies, one per kind of project, each photographed by Hubble. Pick
// one, warp there, then fly or jump between its planets.

const STARS = { titan: ["#fff3df", 0.4], nova: ["#ffdcb4", 2.3], spark: ["#eaf1ff", 4.4] };
const V = () => new THREE.Vector3();
const UPV = new THREE.Vector3(0, 1, 0);

export async function createWorld({ renderer, input, sound, hud, reduced, emit, startAt, size }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 3000);
  const groups = Object.keys(GROUPS);
  const heavens = makeHeavens();
  const streaks = makeStreaks();
  const { ship, ready: craftReady, attach, update: updateShip } = makeCraft();
  scene.add(heavens.mesh, streaks.lines, ship);

  // The craft is the one thing lit by three.js itself.
  const key = new THREE.DirectionalLight("#fff4e4", 5);
  scene.add(key, key.target);
  const room = new THREE.PMREMGenerator(renderer);
  const glow = new THREE.Scene();
  glow.add(new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec3 vP; void main(){ float k = pow(max(dot(vP, normalize(vec3(.6,.5,.4))),0.),6.); gl_FragColor = vec4(vec3(.05,.06,.08) + vec3(1.,.93,.82)*k*2.2 + vec3(.10,.14,.22)*pow(max(-vP.y,0.),2.), 1.); }" })));
  const env = room.fromScene(glow);
  scene.environment = env.texture;
  disposeScene(glow);
  room.dispose();

  // Systems
  const r = rng(21);
  const rockMap = photo("space/moon.avif", { repeat: true, hold: true });
  const systems = Object.fromEntries(
    groups.map((g) => {
      const root = new THREE.Group();
      root.visible = false;
      root.add(makeStar(STARS[g][0]));
      const ball = new THREE.IcosahedronGeometry(1, 6);
      ball.deleteAttribute("uv");
      ball.deleteAttribute("normal");
      const shape = mergeVertices(ball);
      const at = shape.attributes.position;
      const v = V();
      for (let i = 0; i < at.count; i++) {
        v.fromBufferAttribute(at, i);
        const lump = 1 + 0.22 * Math.sin(v.x * 3.1 + 1) * Math.cos(v.y * 2.7) + 0.13 * Math.sin(v.z * 6.3 + v.x * 4) + 0.06 * Math.sin(v.y * 13 + v.z * 9);
        at.setXYZ(i, v.x * lump, v.y * lump * 0.8, v.z * lump);
      }
      shape.computeVertexNormals();
      const rocks = new THREE.InstancedMesh(
        shape,
        new THREE.ShaderMaterial({
          uniforms: { uMap: { value: rockMap } },
          vertexShader: `varying vec3 vN, vW, vO; void main(){ vO = position; vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vW = w.xyz; vN = mat3(modelMatrix)*mat3(instanceMatrix)*normal; gl_Position = projectionMatrix*viewMatrix*w; }`,
          fragmentShader: `varying vec3 vN, vW, vO; uniform sampler2D uMap; ${NOISE} void main(){ vec3 n = normalize(vN + (vec3(vnoise3(vO*7.), vnoise3(vO*7.+9.), vnoise3(vO*7.+21.)) - .5)*.7); float l = max(dot(n, normalize(-vW)), 0.); vec3 c = texture2D(uMap, vO.xy*.4+.5).rgb*vec3(1.,.93,.85); gl_FragColor = vec4(c*(l*2.2+.004), 1.); }`,
        }),
        260,
      );
      const o = new THREE.Object3D();
      for (let i = 0; i < 260; i++) {
        const a = r() * TAU;
        const d = 78 + r() * r() * 60;
        o.position.set(Math.cos(a) * d, (r() - 0.5) * 16, Math.sin(a) * d);
        o.rotation.set(r() * 6, r() * 6, r() * 6);
        o.scale.set(1, 0.6 + r() * 0.6, 0.7 + r() * 0.5).multiplyScalar(0.14 + r() ** 6 * 2.6);
        o.updateMatrix();
        rocks.setMatrixAt(i, o.matrix);
      }
      rocks.frustumCulled = false;
      root.add(rocks);
      scene.add(root);
      return [g, { root, rocks, members: PROJECTS.flatMap((p, i) => (p.group === g ? [i] : [])) }];
    }),
  );

  const planets = [];
  for (const [i, p] of PROJECTS.entries()) {
    await breathe();
    const sys = systems[p.group];
    const k = sys.members.indexOf(i);
    const a = (k / sys.members.length) * TAU + 0.5;
    const body = buildBody(p.id);
    const dist = 128 + (k % 2) * 34;
    body.group.position.set(Math.cos(a) * dist, ((k % 3) - 1) * 14, Math.sin(a) * dist);
    // Turn each planet so its good side meets the arriving camera.
    const view = facing(body.group.position);
    body.group.rotation.y = Math.atan2(Math.cos(view), Math.sin(view));
    sys.root.add(body.group);
    planets.push({ ...body, pos: body.group.position, project: p });
  }

  // Galaxy map
  const map = new THREE.Group();
  const spots = { titan: V(), nova: V(), spark: V() };
  const many = input.touch ? 14000 : 34000;
  const galaxies = await Promise.all(
    groups.map(async (g, i) => {
      const { group, uniforms, map: plate } = await makeGalaxy(g, 31 + i, many);
      const holder = new THREE.Group();
      holder.rotation.set([0.95, 0.72, 0.98][i], 0, [-0.2, 0.34, -0.3][i]);
      holder.scale.setScalar([0.86, 0.8, 0.86][i]);
      holder.add(group);
      map.add(holder);
      return { id: g, points: group, uniforms, holder, plate };
    }),
  );
  scene.add(map);
  await settle(startAt >= 0 ? [heavens.map, ...planets[startAt].maps] : [heavens.map, ...galaxies.map((g) => g.plate)]);
  // The spacecraft is often here by now. If not, it joins once it is.
  let craft = await Promise.race([craftReady, Promise.resolve(null)]);
  attach(craft);

  // Labels
  const tag = (cls, html, href) => {
    const a = document.createElement("a");
    a.hidden = true;
    a.className = cls;
    a.innerHTML = html;
    a.href = href;
    hud.append(a);
    return a;
  };
  galaxies.forEach((g) => {
    const label = { titan: "Systems", nova: "Web apps", spark: "Tools" }[g.id];
    g.el = tag("galaxy-tag", `<b>${GROUPS[g.id]}</b><span class="micro">${label} · 0${systems[g.id].members.length}</span>`, `#/space/${PROJECTS[systems[g.id].members[0]].id}`);
    g.el.addEventListener("pointerenter", () => ((g.hot = true), sendFor(mapsOf(systems[g.id].members))));
    g.el.addEventListener("pointerleave", () => (g.hot = false));
    g.el.addEventListener("focus", () => (g.hot = true));
    g.el.addEventListener("blur", () => (g.hot = false));
  });
  planets.forEach((p) => (p.el = tag("planet-tag", p.project.name, `#/space/${p.project.id}`)));
  const nav = document.createElement("div");
  nav.className = "space-nav";
  const flyBtn = document.createElement("button");
  flyBtn.textContent = "Fly";
  flyBtn.onclick = () => startFlying();
  const mapBtn = document.createElement("button");
  mapBtn.textContent = "Galaxy map";
  mapBtn.onclick = () => toMap();
  nav.append(flyBtn, mapBtn);
  hud.append(nav);
  const hint = document.createElement("p");
  hint.className = "hint";
  hud.append(hint);

  const lensUniforms = { uWarp: { value: 0 }, uFlash: { value: 0 }, uText: { value: 0 } };
  const post = new Post(renderer, scene, camera, {
    bloom: { strength: 0.2, radius: 0.6, threshold: 1.1 },
    uniforms: lensUniforms,
    lens: /* glsl */ `
      vec3 lens(vec2 uv){
        if(uWarp < .002) return tap(uv) + vec3(.80,.88,1.)*uFlash;
        vec2 d = uv - .5; d *= smoothstep(.12,.6,length(d*vec2(uRes.x/uRes.y,1.))); vec3 s = vec3(0.); float w = 0.; float j = hash21(gl_FragCoord.xy);
        for(int i=0;i<12;i++){ float k = (float(i)+j)/12.; float g = 1.-k*.7; vec2 q = uv - d*k*uWarp*.42;
          s += vec3(tap(q + d*uWarp*.012).r, tap(q).g, tap(q - d*uWarp*.012).b)*g; w += g; }
        return s/w * (1. + uWarp*.35) + vec3(.80,.88,1.)*uFlash; }`,
    grade: /* glsl */ `
      vec3 grade(vec3 c, vec2 uv){
        float v = length((uv-.5)*vec2(1.1,1.)); c *= 1. - smoothstep(.45,1.0,v)*.38;
        float under = uRes.x > uRes.y ? smoothstep(.58,.0,uv.x) : smoothstep(.68,.25,uv.y);
        return mix(c, c*.34, under*uText); }`,
  });

  // State
  let mode = "map";
  let system = null;
  let index = -1;
  let first = true;
  let left = -1; // planet just left, ignored until the ship is clear of it
  const cam = { pos: V(), look: V(), up: UPV.clone(), fov: 50, shift: 0, shiftY: 0 };
  const want = { pos: V(), look: V(), up: UPV.clone(), fov: 50, shift: 0, shiftY: 0 };
  const from = { pos: V(), look: V(), up: UPV.clone(), fov: 50, shift: 0, shiftY: 0 };
  let blend = 1;
  let blendMs = 1.4;
  let yaw = 0;
  let pitch = 0.16;
  let yawGoal = 0;
  let pitchGoal = 0.16;
  let mapYaw = 0;
  const vel = V();
  const heading = { yaw: 0, pitch: 0, roll: 0, speed: 0 };
  const trip = { t: 0, dur: 1, a: V(), b: V(), c: V(), d: V(), target: -1 };
  let warp = null; // { t, dur, mid(), done }
  let thrust = 0.3;
  let orbit = 0;
  let scale = 1;
  const lastCam = V();
  const tmp = V();
  const tmp2 = V();
  const q = new THREE.Quaternion();
  const mtx = new THREE.Matrix4();

  const beginBlend = (s) => {
    copyPose(from, cam);
    blend = 0;
    blendMs = reduced ? 0.01 : s;
  };

  const mapsOf = (list) => [...list].flatMap((i) => planets[i].maps);

  function enterSystem(id) {
    system = id;
    for (const g of groups) systems[g].root.visible = g === id;
    map.visible = false;
    turnSky(STARS[id][1]);
    heavens.uniforms.uK.value = 0.62;
    // Bring in the rest of this system while the visitor looks at the first.
    sendFor([heavens.map, ...mapsOf(systems[id].members)]);
  }

  function turnSky(a) {
    heavens.uniforms.uTurn.value.setFromMatrix4(mtx.makeRotationFromEuler(new THREE.Euler(0.5 + a * 0.2, a, 0.45)));
  }

  // Camera direction that puts the terminator across the planet's face.
  function facing(pos) {
    return Math.atan2(-pos.z, -pos.x) + 0.95;
  }

  function dock(i) {
    mode = "orbit";
    index = i;
    const p = planets[i];
    yaw = yawGoal = facing(p.pos) + 0.25;
    yawGoal -= 0.25;
    pitch = pitchGoal = 0.16;
    orbit = yaw + 0.9;
    emit({ type: "arrive", index: i });
    sound.fx("arrive");
  }

  function placeAt(i) {
    enterSystem(PROJECTS[i].group);
    sendFor(planets[i].maps);
    dock(i);
    ship.position.copy(planets[i].pos).add(tmp.set(planets[i].radius * 2, 0, 0));
    blend = 1;
    first = true;
  }

  function travel(i) {
    const p = planets[i];
    mode = "travel";
    index = i;
    trip.target = i;
    trip.t = 0;
    sendFor(p.maps);
    trip.a.copy(ship.position);
    const ang = facing(p.pos) + 0.9;
    trip.d.set(Math.cos(ang), 0.05, Math.sin(ang)).multiplyScalar(p.radius * 1.9).add(p.pos);
    const dist = trip.a.distanceTo(trip.d);
    trip.dur = reduced ? 0.05 : clamp(1.6 + dist / 130, 1.8, 3.6);
    ship.getWorldDirection(tmp);
    trip.b.copy(trip.a).addScaledVector(tmp, dist * 0.22).add(tmp2.set(0, dist * 0.08, 0));
    trip.c.set(-Math.sin(ang), 0.12, Math.cos(ang)).multiplyScalar(-dist * 0.24).add(trip.d);
    beginBlend(1.1);
    sound.fx("warp");
  }

  function startWarp(mid) {
    warp = { t: 0, dur: reduced ? 0.02 : 1.9, mid, done: false };
    sound.fx("warp");
  }

  function goTo(i) {
    if (i < 0) {
      if (mode !== "fly" && (mode !== "leaving" || index >= 0)) toMap();
      return;
    }
    if (index === i && (mode === "orbit" || mode === "travel" || warp)) return;
    if (warp) {
      warp = null;
      if (!system) mode = "map";
    }
    const g = PROJECTS[i].group;
    if (g === system && mode !== "map") return travel(i);
    index = i;
    mode = mode === "map" ? "dive" : "leaving";
    startWarp(() => placeAt(i));
  }

  function toMap() {
    index = -1;
    if (mode === "map") return;
    if (!system) {
      warp = null;
      mode = "map";
      return;
    }
    emit({ type: "depart" });
    mode = "leaving";
    startWarp(() => {
      mode = "map";
      system = null;
      for (const g of groups) systems[g].root.visible = false;
      map.visible = true;
      turnSky(0);
      heavens.uniforms.uK.value = 0.42;
      blend = 1;
      first = true;
    });
  }

  function startFlying(quiet) {
    if (mode === "fly") return;
    mode = "fly";
    left = index;
    index = -1;
    ship.getWorldDirection(tmp);
    // Set off towards another planet, whichever has the clearest way to it.
    if (left >= 0) {
      const here = planets[left].pos;
      let best = -2;
      for (const i of systems[system].members) {
        if (i === left) continue;
        const to = new THREE.Vector3().subVectors(planets[i].pos, ship.position).normalize();
        const clear = to.dot(tmp2.subVectors(ship.position, here).normalize());
        if (clear > best) {
          best = clear;
          tmp.copy(to);
        }
      }
    }
    heading.yaw = Math.atan2(tmp.x, tmp.z);
    heading.pitch = Math.asin(clamp(tmp.y, -1, 1));
    heading.speed = 14;
    // Wherever the pointer was left, it was not steering.
    input.moved = false;
    beginBlend(1.5);
    if (!quiet) emit({ type: "depart" });
  }

  const project2d = (v, el, dy = 0, show = true) => {
    tmp2.copy(v).project(camera);
    const s = size();
    const vis = show && tmp2.z < 1 && Math.abs(tmp2.x) < 1.1 && Math.abs(tmp2.y) < 1.1;
    el.hidden = !vis;
    if (!vis) return;
    const w = el.offsetWidth;
    const x = clamp((tmp2.x * 0.5 + 0.5) * s.w - w / 2, 8, s.w - w - 8);
    const y = clamp((0.5 - tmp2.y * 0.5) * s.h + dy, 60, s.h - 70);
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  };

  function update(dt, t) {
    const s = size();
    const portrait = s.portrait;
    let speedK = 0;

    if (mode === "map" || mode === "dive") {
      mapYaw = damp(mapYaw, reduced ? 0 : input.x * 0.10, 2.5, dt);
      const back = portrait ? 118 : clamp(60 * (1.75 / s.aspect), 58, 100);
      want.pos.set(Math.sin(mapYaw) * back, 13 + (reduced ? 0 : input.y * 2), Math.cos(mapYaw) * back);
      want.look.set(0, 0.5, 0);
      want.up.copy(UPV);
      want.fov = 44;
      want.shift = want.shiftY = 0;
      if (portrait) {
        spots.titan.set(-3, 24, 0);
        spots.nova.set(6, -2, -8);
        spots.spark.set(-5, -28, 4);
      } else {
        spots.titan.set(-22, 1, 0);
        spots.nova.set(14, 14, -14);
        spots.spark.set(26, -8, 0);
      }
      galaxies.forEach((g) => {
        g.holder.position.copy(spots[g.id]);
        if (!reduced) g.points.rotation.y += dt * (g.hot ? 0.05 : 0.012);
        g.uniforms.uNear.value = damp(g.uniforms.uNear.value, warp && mode === "dive" && PROJECTS[index].group === g.id ? 1 : 0, 3, dt);
        g.uniforms.uHot.value = damp(g.uniforms.uHot.value, g.hot ? 1 : 0, 6, dt);
        g.uniforms.uPx.value = s.ph / (2 * Math.tan((camera.fov * Math.PI) / 360));
      });
      if (mode === "dive" && warp) {
        const g = galaxies.find((x) => x.id === PROJECTS[index].group);
        const k = smooth(0, warp.dur * 0.5, warp.t);
        want.pos.lerp(tmp.copy(g.holder.position).add(tmp2.set(0, 1, 4)), k * k * 0.92);
        want.look.lerp(g.holder.position, Math.min(1, k * 2.2));
      }
      ship.visible = false;
    } else ship.visible = true;

    if (mode === "travel") {
      trip.t = reduced ? 1 : Math.min(1, trip.t + dt / trip.dur);
      const e = easeInOut(trip.t);
      bezier(ship.position, trip, e);
      bezier(tmp, trip, Math.min(1, e + 0.012));
      if (e < 0.985) pointAlong(ship, tmp, t, Math.sin(trip.t * Math.PI) * 0.7);
      speedK = Math.sin(trip.t * Math.PI) ** 2;
      const p = planets[trip.target];
      ship.getWorldDirection(tmp);
      want.pos.copy(ship.position).addScaledVector(tmp, -9.5).add(tmp2.set(0, 2.8, 0));
      want.look.copy(ship.position).addScaledVector(tmp, 22);
      want.look.lerp(p.pos, smooth(0.45, 0.95, trip.t));
      want.up.copy(UPV);
      want.fov = 50 + speedK * 34;
      want.shift = want.shiftY = 0;
      if (trip.t >= 1) {
        dock(trip.target);
        beginBlend(1.5);
      }
    }

    if (mode === "orbit") {
      const p = planets[index];
      if (input.down) {
        yawGoal += input.dx * 0.005;
        pitchGoal = clamp(pitchGoal + input.dy * 0.004, -0.9, 1.1);
      } else if (!reduced) {
        yawGoal += dt * 0.02;
      }
      yaw = damp(yaw, yawGoal, 5, dt);
      pitch = damp(pitch, pitchGoal, 5, dt);
      const dist = p.radius * p.wide * (portrait ? 5.6 : 3.7);
      want.pos.set(Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch)).multiplyScalar(dist).add(p.pos);
      want.look.copy(p.pos);
      want.up.copy(UPV);
      want.fov = 42;
      want.shift = portrait ? 0 : -0.19;
      want.shiftY = portrait ? 0.2 : 0.02;
      if (!reduced) orbit += dt * 0.13;
      const or = p.radius * 1.62 * (p.wide > 1.3 ? 1.55 : 1);
      tmp.set(Math.cos(orbit) * or, Math.sin(orbit * 2) * 1.2 + p.radius * 0.28, Math.sin(orbit) * or).add(p.pos);
      const k = 1 - Math.exp(-3 * dt);
      ship.position.lerp(tmp, first ? 1 : k);
      tmp.set(Math.cos(orbit + 0.12) * or, Math.sin((orbit + 0.12) * 2) * 1.2 + p.radius * 0.28, Math.sin(orbit + 0.12) * or).add(p.pos);
      pointAlong(ship, tmp, t, 0.35, first ? 1 : k);
      // Bring the craft up a little so its shape reads from here.
      scale = damp(scale, 1.15, 1.6, dt);
      if (input.hit(...UP, ...DOWN, ...LEFT, ...RIGHT)) startFlying();
      if (Math.abs(input.wheel) > 0) pitchGoal = clamp(pitchGoal + input.wheel * 0.0006, -0.9, 1.1);
    }

    if (mode === "fly" || mode === "leaving") {
      // Pointer steers when held or on desktop hover; arrows steer too.
      const free = !input.touch || input.down;
      const dead = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.08);
      const sx = clamp((free && input.moved ? dead(input.x) : 0) + input.axis(LEFT, RIGHT), -1, 1);
      const sy = clamp((free && input.moved ? dead(input.y) * 0.7 : 0) + input.axis(["ArrowDown"], ["ArrowUp"]) * 0.8, -1, 1);
      heading.yaw -= sx * dt * 1.15;
      heading.pitch = clamp(heading.pitch + sy * dt * 0.8, -1.1, 1.1);
      heading.roll = damp(heading.roll, sx * 0.7, 4, dt);
      const boost = input.held("KeyW", "Space", "ShiftLeft") || (!input.touch && input.down);
      const goal = input.held("KeyS") ? 3 : boost ? 74 : 20;
      heading.speed = damp(heading.speed, goal, 1.6, dt);
      speedK = smooth(24, 74, heading.speed) * 0.5;
      tmp.set(Math.sin(heading.yaw) * Math.cos(heading.pitch), Math.sin(heading.pitch), Math.cos(heading.yaw) * Math.cos(heading.pitch));
      ship.position.addScaledVector(tmp, heading.speed * dt);
      // Keep out of the star and inside the system.
      const d = ship.position.length();
      if (d < 34) ship.position.setLength(34);
      if (d > 420) {
        const back = Math.atan2(-ship.position.x, -ship.position.z);
        heading.yaw += Math.atan2(Math.sin(back - heading.yaw), Math.cos(back - heading.yaw)) * dt * 1.5;
      }
      pointAlong(ship, tmp2.copy(ship.position).add(tmp), t, heading.roll, 1 - Math.exp(-8 * dt), true);
      want.pos.copy(ship.position).addScaledVector(tmp, -10).add(tmp2.set(0, 3, 0));
      want.look.copy(ship.position).addScaledVector(tmp, 20);
      want.up.set(Math.sin(heading.roll * 0.25) * -Math.cos(heading.yaw), 1, Math.sin(heading.roll * 0.25) * Math.sin(heading.yaw)).normalize();
      want.fov = 56 + speedK * 40;
      want.shift = want.shiftY = 0;
      for (const i of mode === "fly" ? systems[system].members : []) {
        const p = planets[i];
        const gap = ship.position.distanceTo(p.pos);
        if (gap < p.radius * 1.5) ship.position.sub(p.pos).setLength(p.radius * 1.5).add(p.pos);
        if (i === left) {
          if (gap > p.radius * 2.1 + 14) left = -1;
        } else if (gap < p.radius * 2.1 + 3) {
          dock(i);
          beginBlend(1.8);
          break;
        }
      }
      if (mode === "fly" && input.tap) pickPlanet();
    }

    if (mode !== "orbit") scale = damp(scale, 1, 2.4, dt);
    ship.scale.setScalar(scale);
    key.position.copy(ship.position).multiplyScalar(-1).setLength(40).add(ship.position);
    key.target.position.copy(ship.position);

    // Warp covers every move between galaxies.
    let warpK = 0;
    let flash = 0;
    if (warp) {
      warp.t += reduced ? warp.dur : dt;
      const k = warp.t / warp.dur;
      if (k >= 0.5 && !warp.done) {
        warp.done = true;
        warp.mid();
      }
      warpK = k < 0.5 ? smooth(0, 0.5, k) ** 2 : 1 - smooth(0.5, 1, k);
      flash = smooth(0.4, 0.5, k) * (1 - smooth(0.5, 0.72, k));
      if (k >= 1) warp = null;
      if (reduced) warpK = flash = 0;
    }

    // Camera
    if (first) {
      copyPose(cam, want);
      first = false;
    }
    if (blend < 1) {
      blend = Math.min(1, blend + dt / blendMs);
      const e = easeInOut(blend);
      for (const key of ["pos", "look", "up"]) cam[key].lerpVectors(from[key], want[key], e);
      for (const key of ["fov", "shift", "shiftY"]) cam[key] = lerp(from[key], want[key], e);
    } else {
      copyPose(cam, want);
    }
    camera.position.copy(cam.pos);
    if (speedK && !reduced) camera.position.add(tmp.set(Math.sin(t * 41), Math.sin(t * 37 + 1), 0).multiplyScalar(speedK * 0.05));
    camera.up.copy(cam.up);
    camera.lookAt(cam.look);
    camera.fov = cam.fov + warpK * 40;
    camera.setViewOffset(s.w, s.h, cam.shift * s.w, cam.shiftY * s.h, s.w, s.h);

    vel.subVectors(camera.position, lastCam);
    lastCam.copy(camera.position);
    if (vel.length() > 30) vel.set(0, 0, 0);
    streaks.uniforms.uCam.value.copy(camera.position);
    camera.getWorldDirection(tmp);
    tmp.multiplyScalar(-warpK * 40);
    streaks.uniforms.uVel.value.copy(vel).multiplyScalar(2.6).add(tmp).addScalar(0.02);
    streaks.uniforms.uGain.value = map.visible ? warpK : 0.35 + speedK + warpK;
    lensUniforms.uWarp.value = damp(lensUniforms.uWarp.value, Math.max(warpK, reduced ? 0 : speedK * 0.42), 12, dt);
    lensUniforms.uFlash.value = flash * 0.9;
    lensUniforms.uText.value = damp(lensUniforms.uText.value, mode === "orbit" ? 1 : 0, 3, dt);
    thrust = damp(thrust, 0.16 + speedK * 1.1 + (mode === "fly" ? heading.speed / 90 : 0), 5, dt);
    updateShip(t, thrust);

    if (system) {
      systems[system].rocks.rotation.y += dt * 0.004;
      camera.updateMatrixWorld();
      for (const i of systems[system].members) planets[i].update(t, camera);
    }

    // Labels
    camera.updateMatrixWorld();
    hud.toggleAttribute("data-map", mode === "map");
    galaxies.forEach((g) => project2d(tmp.copy(g.holder.position).add(tmp2.set(0, -11, 6)), g.el, 0, mode === "map" && !warp));
    planets.forEach((p, i) => {
      const show = mode === "fly" && !warp && systems[system].members.includes(i);
      project2d(tmp.copy(p.pos).add(tmp2.set(0, -p.radius * 1.35, 0)), p.el, 6, show);
    });
    flyBtn.hidden = mode !== "orbit";
    mapBtn.hidden = mode === "map" || !!warp;
    nav.toggleAttribute("data-orbit", mode === "orbit");
    const text =
      mode === "map" && !warp ? "Pick a galaxy" : mode === "fly" ? (input.touch ? "Drag to steer. Get close to a planet to land in its orbit." : "Steer with the mouse, hold to boost. Get close to a planet to land in its orbit.") : "";
    if (text && hint.textContent !== text) hint.textContent = text;
    hint.classList.toggle("gone", !text);
    if (hint.ariaHidden !== String(!text)) hint.ariaHidden = String(!text);
  }

  const ray = new THREE.Raycaster();
  function pickPlanet() {
    ray.setFromCamera(tmp.set(input.tap.x, input.tap.y, 0), camera);
    for (const i of systems[system]?.members ?? []) {
      if (ray.ray.distanceToPoint(planets[i].pos) < planets[i].radius * 1.3) return travel(i);
    }
  }

  // Turn `obj` to face `target`, banking a little.
  function pointAlong(obj, target, t, bank, k = 1) {
    mtx.lookAt(target, obj.position, UPV);
    q.setFromRotationMatrix(mtx);
    q.multiply(new THREE.Quaternion().setFromAxisAngle(tmp2.set(0, 0, 1), bank + Math.sin(t * 1.3) * 0.04));
    obj.quaternion.slerp(q, k);
  }

  if (startAt >= 0) placeAt(startAt);
  else {
    turnSky(0);
    heavens.uniforms.uK.value = 0.42;
    ship.visible = false;
  }

  // Compile every system's shaders now, not in the middle of a jump.
  for (const g of groups) systems[g].root.visible = true;
  map.visible = true;
  const s0 = size();
  camera.aspect = s0.aspect;
  camera.updateProjectionMatrix();
  post.resize(s0.pw, s0.ph);
  await warm(renderer, ...post.parts());
  for (const g of groups) systems[g].root.visible = g === system;
  map.visible = mode === "map";
  // The rest of the planets can follow while the visitor picks a galaxy.
  let closed = false;
  if (!craft) {
    void craftReady.then(async (model) => {
      if (!model || closed) return;
      craft = model;
      await warmLate(renderer, model, camera, scene, post);
      if (!closed) attach(model);
    });
  }
  // Each galaxy requests its high-resolution maps on focus or entry.
  await linger([heavens.map, ...(startAt >= 0 ? planets[startAt].maps : galaxies.map((g) => g.plate))]);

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
      closed = true;
      hud.removeAttribute("data-map");
      disposeScene(scene);
      env.dispose();
      post.dispose();
    },
  };
}

function copyPose(a, b) {
  a.pos.copy(b.pos);
  a.look.copy(b.look);
  a.up.copy(b.up);
  a.fov = b.fov;
  a.shift = b.shift;
  a.shiftY = b.shiftY;
}

function bezier(out, { a, b, c, d }, t) {
  const m = 1 - t;
  out.set(0, 0, 0).addScaledVector(a, m * m * m).addScaledVector(b, 3 * m * m * t).addScaledVector(c, 3 * m * t * t).addScaledVector(d, t * t * t);
}

// Seen from this close a star is mostly glare.
function makeStar(color) {
  const group = new THREE.Group();
  const c = new THREE.Color(color);
  group.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(13, 64, 48),
      new THREE.ShaderMaterial({
        uniforms: { uC: { value: c } },
        vertexShader: `varying vec3 vP, vN, vV; void main(){ vP = position; vec4 m = modelViewMatrix*vec4(position,1.); vN = normalMatrix*normal; vV = -m.xyz; gl_Position = projectionMatrix*m; }`,
        fragmentShader: `varying vec3 vP, vN, vV; uniform vec3 uC; ${NOISE} void main(){ float mu = max(dot(normalize(vN), normalize(vV)), 0.); float f = vnoise3(vP*3.) *.5 + vnoise3(vP*9.)*.5; gl_FragColor = vec4(uC*(.35+.65*pow(mu,.5))*(5.+f*2.), 1.); }`,
      }),
    ),
  );
  const flare = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uC: { value: c } },
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy/120.; vec4 m = modelViewMatrix*vec4(0.,0.,0.,1.); m.xy += position.xy; gl_Position = projectionMatrix*m; }`,
      fragmentShader: `varying vec2 vP; uniform vec3 uC; void main(){ float d = length(vP); float a = .010/(d*d + .008) + .05/(d + .05)*.16; a *= smoothstep(1., .25, d); gl_FragColor = vec4(uC*a*.55, 1.); }`,
    }),
  );
  flare.frustumCulled = false;
  group.add(flare);
  return group;
}
