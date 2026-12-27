import * as THREE from "three";
import { photo } from "@/engine/assets";
import { makeEarth, makePlanet } from "../planet";

// Which real world stands for which project.
// Only small copies at first; the full picture is sent for once it is on the way.
const WHOLE = new Set(["saturn", "neptune", "venus", "uranus"]); // small as they are
const p = (name, o) => photo(`space/${name}.${WHOLE.has(name) ? "webp" : "avif"}`, { repeat: true, hold: true, ...o });
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// A small companion on a slow circle around the main body.
function moon(host, { radius, distance, speed, phase = 0, tilt = 0.1, map, tint, ...rest }) {
  const body = makePlanet({ radius, map, tint, segments: 64, ...rest });
  host.group.add(body.group);
  return (t, sun, camera) => {
    const a = phase + t * speed;
    body.group.position.set(Math.cos(a) * distance, Math.sin(a) * distance * tilt, Math.sin(a) * distance);
    body.update(t, sun, camera, a / 6.2832);
  };
}

const BODIES = {
  "stream-site": () => {
    const map = p("jupiter");
    const b = makePlanet({ radius: 13, map, gas: 1, flow: 1, gain: 1.55, rim: "#ffd9b0", rimK: 0.12, air: { color: "#d8b08a", height: 0.006, strength: 0.35 }, segments: 160 });
    const rock = p("moon");
    const moons = [
      moon(b, { radius: 0.62, distance: 21, speed: 0.05, phase: 2.3, map: rock, tint: "#ffd76a", bump: 0.012 }),
      moon(b, { radius: 0.52, distance: 28, speed: 0.03, phase: 4.4, map: rock, tint: "#e8e2d6", bump: 0.008 }),
    ];
    return { b, tilt: 0.054, spin: 0.0042, maps: [map, rock], extra: moons, name: "Jupiter" };
  },
  "traffic-analyzer": () => {
    const map = p("mars");
    return { b: makePlanet({ radius: 9, map, bump: 0.016, detail: 0.28, gain: 2.5, tint: "#ffe6d4", rim: "#ffb58a", rimK: 0.16, air: { color: "#e8a27c", dusk: "#6d9dff", height: 0.007, strength: 0.5 } }), tilt: 0.44, spin: 0.002, start: 0.55, maps: [map], name: "Mars" };
  },
  "rental-fleet": () => {
    const map = p("saturn");
    const ring = photo("space/ring.webp", { mip: true, aniso: 16 });
    const b = makePlanet({ radius: 9.4, map, gas: 1, flow: 0.6, gain: 1.25, rim: "#ffe2b0", rimK: 0.1, ring: { map: ring, inner: 1.24, outer: 2.27 }, air: { color: "#e6cf9e", height: 0.006, strength: 0.25 } });
    return { b, tilt: 0.42, roll: 0.16, spin: 0.004, maps: [map, ring], wide: 1.42, name: "Saturn" };
  },
  zootopia: () => {
    const b = makeEarth({ radius: 9.6, hold: true });
    return { b, tilt: 0.41, spin: 0.0016, start: 0.3, maps: b.maps, name: "Earth" };
  },
  devsphere: () => {
    const map = p("neptune");
    return { b: makePlanet({ radius: 10.5, map, gas: 1, flow: 1.4, gain: 2.1, rim: "#8fc0ff", rimK: 0.4, air: { color: "#5f9dff", height: 0.011, strength: 0.7 } }), tilt: 0.49, spin: 0.003, maps: [map], name: "Neptune" };
  },
  "chat-app": () => {
    const map = p("venus");
    return { b: makePlanet({ radius: 9.6, map, gas: 1, flow: 2.2, gain: 1.35, rim: "#fff0c8", rimK: 0.4, air: { color: "#ffe3a8", height: 0.013, strength: 0.8 } }), tilt: 0.05, spin: -0.0035, maps: [map], name: "Venus" };
  },
  // Mostly a deep sea under a shell of ice: somewhere to sail.
  winboat: () => {
    const map = p("europa");
    return { b: makePlanet({ radius: 9, map, bump: 0.01, detail: 0.16, gain: 1.7, rim: "#dfeaff", rimK: 0.1 }), tilt: 0.02, spin: 0.0008, start: 0.44, maps: [map], name: "Europa" };
  },
  "password-manager": () => {
    const map = p("mercury");
    return { b: makePlanet({ radius: 8.4, map, bump: 0.02, detail: 0.35, gain: 3.2 }), tilt: 0.01, spin: 0.001, start: 0.2, maps: [map], name: "Mercury" };
  },
  "music-player": () => {
    const map = p("uranus");
    const b = makePlanet({ radius: 10, map, gas: 1, flow: 0.5, gain: 1.15, rim: "#d6ffff", rimK: 0.3, air: { color: "#9fe8ee", height: 0.011, strength: 0.6 } });
    // Thirteen thin dark rings, standing almost upright.
    for (const [r, w, k] of [[1.64, 0.004, 0.16], [1.75, 0.005, 0.2], [1.79, 0.005, 0.18], [1.87, 0.004, 0.16], [1.9, 0.004, 0.16], [2.006, 0.014, 0.5]]) {
      const m = new THREE.Mesh(new THREE.RingGeometry(r * 10, (r + w) * 10, 240).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#aebfc4", transparent: true, opacity: k, side: THREE.DoubleSide, depthWrite: false }));
      b.group.add(m);
    }
    return { b, tilt: 1.35, roll: 0.35, spin: 0.003, maps: [map], wide: 1.2, name: "Uranus" };
  },
  "this-site": () => {
    const map = p("moon");
    const b = makePlanet({ radius: 9, map, bump: 0.026, detail: 0.3, gain: 3 });
    const home = makeEarth({ radius: 2.6, segments: 64, hold: true });
    home.group.position.set(-34, 15, -58);
    b.group.add(home.group);
    return { b, tilt: 0.03, spin: 0.0006, start: 0.36, maps: [map, ...home.maps], extra: [(t, sun, camera) => home.update(t, sun, camera, t * 0.002 + 0.3)], name: "the Moon" };
  },
};

export function buildBody(id) {
  const { b, tilt = 0, roll = 0, spin = 0, start = 0, maps, extra = [], wide = 1, name } = BODIES[id]();
  const group = new THREE.Group();
  b.group.rotation.set(tilt, 0, roll);
  group.add(b.group);
  const sun = V(1, 0, 0);
  return {
    group,
    radius: b.radius,
    wide,
    name,
    maps,
    // The star of each system sits at the origin.
    update(t, camera) {
      sun.copy(group.position).negate().normalize();
      b.update(t, sun, camera, start - t * spin * 0.5);
      for (const f of extra) f(t, sun, camera);
    },
  };
}
