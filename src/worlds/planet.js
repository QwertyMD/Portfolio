import * as THREE from "three";
import { photo } from "@/engine/assets";
import { NOISE } from "@/engine/glsl";

// Photographed worlds. Everything is worked out in the body's own frame, which
// never turns: the spin is a slide of the map, so rings and shadows stay simple.

const VERT = /* glsl */ `
  varying vec3 vO; varying vec2 vUv; varying vec3 vEye;
  uniform vec3 uCam;
  void main(){ vUv = uv; vO = position; vEye = uCam - position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }`;

const LIGHT = /* glsl */ `
  uniform vec3 uSun; uniform float uTime, uSpin, uR;
  ${NOISE}
  // Slope of the ground, read from how the brightness of the photo changes.
  vec3 bump(vec3 n, vec3 p, float hx, float hy, float k){
    vec3 px = dFdx(p), py = dFdy(p); vec3 r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1);
    return normalize(abs(det)*n - sign(det)*(hx*r1 + hy*r2)*k*uR); }`;

const local = { inv: new THREE.Matrix4(), v: new THREE.Vector3() };

// Air seen edge-on: how close the line of sight comes to the ground sets how
// much of it there is, and where that point sits against the sun sets its colour.
export function atmosphere(radius, { color, dusk = "#ff8a4a", height = 0.02, strength = 1 }, shared) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius * (1 + height * 5), 96, 64),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...shared, uAir: { value: new THREE.Color(color) }, uDusk: { value: new THREE.Color(dusk) }, uH: { value: height * radius }, uK: { value: strength } },
      vertexShader: VERT,
      fragmentShader: /* glsl */ `
        varying vec3 vO, vEye; uniform vec3 uCam, uSun, uAir, uDusk; uniform float uR, uH, uK;
        void main(){
          vec3 d = normalize(vO - uCam); float along = -dot(uCam, d); vec3 near = uCam + d*max(along, 0.);
          float h = length(near) - uR; float a = exp(-max(h, 0.)/uH) * smoothstep(-uH*3., 0., h);
          float top = uH*5.; a *= smoothstep(top, top*.45, h);
          vec3 n = normalize(near); float s = dot(n, uSun);
          float day = smoothstep(-.28, .25, s);
          vec3 c = mix(uDusk, uAir, smoothstep(-.12, .28, s));
          c = mix(c, vec3(1.), .35*exp(-max(h,0.)/(uH*.35))*day);
          float glow = pow(max(dot(d, uSun), 0.), 24.)*.9;
          gl_FragColor = vec4(c*a*day*uK*(1. + glow*2.), 1.); }`,
    }),
  );
}

export function makePlanet({ radius, map, bump = 0, gain = 2.6, gas = 0, flow = 0, detail = 0, tint = "#ffffff", rim = "#ffffff", rimK = 0, air, ring, segments = 128 }) {
  const uniforms = {
    uMap: { value: map },
    uCam: { value: new THREE.Vector3(0, 0, radius * 4) },
    uSun: { value: new THREE.Vector3(1, 0, 0) },
    uTime: { value: 0 },
    uSpin: { value: 0 },
    uR: { value: radius },
    uTint: { value: new THREE.Color(tint) },
    uRim: { value: new THREE.Color(rim) },
    uRing: { value: ring?.map ?? null },
    uRingAt: { value: new THREE.Vector2((ring?.inner ?? 1) * radius, (ring?.outer ?? 1) * radius) },
  };
  const group = new THREE.Group();
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(radius, segments, segments / 2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERT,
      fragmentShader: /* glsl */ `
        varying vec3 vO, vEye; varying vec2 vUv; uniform sampler2D uMap, uRing; uniform vec3 uTint, uRim; uniform vec2 uRingAt;
        ${LIGHT}
        void main(){
          vec3 n0 = normalize(vO), n = n0, v = normalize(vEye);
          vec2 uv = vUv + vec2(uSpin, 0.);
          ${
            flow
              ? /* glsl */ `// Winds: bands slide past each other and fold where they meet.
          float lat = uv.y*3.14159; float band = sin(lat*22.)*.5 + sin(lat*9.+1.)*.5;
          float cyc = uTime*.02; vec2 w = vec2(vnoise(vec2(uv.x*60., uv.y*46.) + 3.), vnoise(vec2(uv.x*60., uv.y*46.) + 19.)) - .5;
          float a = fract(cyc), b = fract(cyc + .5); vec2 drift = vec2(band*.012, 0.) + w*vec2(.006, .004);
          vec3 c = mix(texture2D(uMap, uv + drift*(a-.5)*${flow.toFixed(2)}).rgb, texture2D(uMap, uv + drift*(b-.5)*${flow.toFixed(2)}).rgb, abs(a-.5)*2.);`
              : "vec3 c = texture2D(uMap, uv).rgb;"
          }
          c *= uTint;
          float far = length(vEye)/uR;
          ${detail ? `float fine = fbm3l(vO*(26./uR)) - .47; c *= 1. + fine*${detail.toFixed(2)}*smoothstep(7., 3., far);` : ""}
          ${
            bump
              ? /* glsl */ `float h = dot(texture2D(uMap, uv).rgb, vec3(.33)); float hx = dot(texture2D(uMap, uv + dFdx(uv)).rgb, vec3(.33)) - h, hy = dot(texture2D(uMap, uv + dFdy(uv)).rgb, vec3(.33)) - h;
          n = bump(n0, vO, hx, hy, ${bump.toFixed(4)});`
              : ""
          }
          float g = dot(n0, uSun), l = dot(n, uSun);
          float lit = ${gas ? `pow(smoothstep(-${(gas * 0.25).toFixed(3)}, 1., l), 1.25)` : "max(l, 0.) * smoothstep(-.02, .10, g)"};
          float mu = max(dot(n0, v), 0.);
          ${gas ? "lit *= mix(1., pow(mu, .45), .55);" : ""}
          ${
            ring
              ? /* glsl */ `// The rings' shadow on the cloud tops.
          if(uSun.y*vO.y < 0.){ vec3 hit = vO - uSun*(vO.y/uSun.y); float r = (length(hit.xz) - uRingAt.x)/(uRingAt.y - uRingAt.x);
            if(r > 0. && r < 1.) lit *= 1. - texture2D(uRing, vec2(r, .5)).a*.88; }`
              : ""
          }
          vec3 o = c*(lit*${gain.toFixed(2)} + .0035);
          float edge = pow(1. - mu, 3.2)*smoothstep(-.15, .5, g);
          o += uRim*edge*${rimK.toFixed(3)};
          gl_FragColor = vec4(o, 1.); }`,
    }),
  );
  group.add(globe);
  if (air) group.add(atmosphere(radius, air, { uCam: uniforms.uCam, uSun: uniforms.uSun, uR: uniforms.uR }));
  if (ring) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(ring.inner * radius, ring.outer * radius, 220, 1).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        uniforms,
        vertexShader: VERT,
        fragmentShader: /* glsl */ `
          varying vec3 vO, vEye; uniform sampler2D uRing; uniform vec2 uRingAt; uniform vec3 uSun; uniform float uR; ${NOISE}
          void main(){
            float d = length(vO.xz), r = (d - uRingAt.x)/(uRingAt.y - uRingAt.x); vec4 t = texture2D(uRing, vec2(r, .5));
            // Up close the sheet breaks into countless ringlets.
            float near = smoothstep(uR*4.5, uR*1.4, length(vEye)); float grit = vnoise(vec2(d*140./uR, 1.))*.5 + vnoise(vec2(d*420./uR, 7.))*.5;
            t.a *= 1. - near*.55*(1. - grit);
            float back = dot(vO, uSun), miss = length(vO - uSun*back); float shade = back < 0. ? smoothstep(uR*.985, uR*1.03, miss) : 1.;
            vec3 v = normalize(vEye); bool same = v.y*uSun.y > 0.;
            float phase = pow(max(dot(-v, uSun), 0.), 6.);
            float lit = (same ? 1.35 : .42*(1.-t.a*.6)) + phase*1.6;
            gl_FragColor = vec4(t.rgb*lit*shade*1.15 + t.rgb*.004, t.a); }`,
      }),
    );
    mesh.renderOrder = 1;
    group.add(mesh);
  }
  return {
    group,
    globe,
    uniforms,
    radius,
    // `sun` is a direction in the world, `camera` the one drawing.
    update(t, sun, camera, spin) {
      group.updateWorldMatrix(true, false);
      local.inv.copy(group.matrixWorld).invert();
      uniforms.uSun.value.copy(sun).transformDirection(local.inv);
      uniforms.uCam.value.copy(camera.position).applyMatrix4(local.inv);
      uniforms.uTime.value = t;
      uniforms.uSpin.value = spin ?? 0;
    },
  };
}

// Earth earns its own shader: sea that catches the sun, cities at night, cloud
// that shades the ground, and a sharper picture of the Himalaya.
export function makeEarth({ radius, close = false, segments = 160, hold = false }) {
  const maps = {
    uMap: photo("space/earth.avif", { repeat: true, hold }),
    uCloud: photo("space/clouds.avif", { srgb: false, repeat: true, hold }),
    uNight: photo("space/lights.avif", { repeat: true, hold }),
    uPatch: close ? photo("space/himalaya.avif", { aniso: 16 }) : null,
  };
  const uniforms = {
    ...Object.fromEntries(Object.entries(maps).map(([k, value]) => [k, { value }])),
    uCam: { value: new THREE.Vector3(0, 0, radius * 4) },
    uSun: { value: new THREE.Vector3(1, 0, 0) },
    uTime: { value: 0 },
    uSpin: { value: 0 },
    uR: { value: radius },
  };
  const group = new THREE.Group();
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(radius, segments * 2, segments),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERT,
      fragmentShader: /* glsl */ `
        varying vec3 vO, vEye; varying vec2 vUv; uniform sampler2D uMap, uCloud, uNight, uPatch;
        ${LIGHT}
        float cloudAt(vec2 q){ return texture2D(uCloud, q + vec2(uTime*.00022, 0.)).r; }
        void main(){
          vec3 n0 = normalize(vO), v = normalize(vEye); vec2 uv = vUv + vec2(uSpin, 0.);
          vec3 c = texture2D(uMap, uv).rgb;
          ${
            close
              ? /* glsl */ `vec2 q = vec2((uv.x*360. - 180. - 66.)/40., (uv.y*180. - 90. - 10.)/30.);
          vec2 e = min(q, 1. - q); float in_ = smoothstep(0., .12, min(e.x, e.y)); if(in_ > 0.) c = mix(c, texture2D(uPatch, q).rgb*vec3(1.12,1.08,1.05), in_);`
              : ""
          }
          float sea = smoothstep(.02, .10, c.b - max(c.r, c.g*.86));
          float h = dot(c, vec3(.33)); vec3 n = n0;
          float hx = dFdx(h), hy = dFdy(h); n = bump(n0, vO, hx, hy, .0035*(1.-sea));
          float g = dot(n0, uSun), l = max(dot(n, uSun), 0.)*smoothstep(-.03, .12, g);
          vec3 side = normalize(uSun - n0*g);
          float lon = dot(side, normalize(vec3(-n0.z, 0., n0.x) + 1e-5)), up = side.y;
          float cl = cloudAt(uv); float fine = fbm3l(vO*(${close ? "90." : "40."}/uR)*vec3(1.)); ${close ? "vec2 lo = vec2(uv.x*360. - 180. - 86., uv.y*180. - 90. - 28.); cl *= 1. - .93*exp(-dot(lo*vec2(.055,.11), lo*vec2(.055,.11)));" : ""}
          cl = pow(smoothstep(.14, .95, cl*(.66 + .68*fine)), 1.25);
          float shade = cloudAt(uv + vec2(lon*-.0012, up*.0016)); shade = smoothstep(.12, .95, shade);
          c = pow(c, vec3(1.08))*1.25;
          vec3 o = c*l*2.0*(1. - shade*.5);
          vec3 hv = normalize(uSun + v); float sp = pow(max(dot(n0, hv), 0.), 90.)*1.1 + pow(max(dot(n0, hv), 0.), 14.)*.10; o += vec3(1.,.93,.80)*sp*sea*smoothstep(0., .2, g)*(1.-cl);
          vec3 low = mix(vec3(1.,.55,.30), vec3(1.), smoothstep(.0, .35, g));
          o = mix(o, vec3(.90,.93,.98)*(pow(max(g + .06, 0.), .8)*1.35)*low, cl*.9);
          vec3 night = texture2D(uNight, uv).rgb; night = max(night - vec3(.022,.026,.045), 0.);
          o += night*vec3(1.35,1.0,.62)*3.4*smoothstep(.06, -.14, g)*(1. - cl*.75);
          float mu = max(dot(n0, v), 0.); float haze = pow(1. - mu, 2.6);
          o += mix(vec3(1.,.42,.20), vec3(.20,.42,.95), smoothstep(-.05, .32, g))*haze*smoothstep(-.16, .30, g)*${close ? ".55" : ".8"};
          o += vec3(.05,.10,.20)*smoothstep(0., .6, g)*.35;
          gl_FragColor = vec4(o, 1.); }`,
    }),
  );
  group.add(globe, atmosphere(radius, { color: "#4f8dff", dusk: "#ff7a3a", height: close ? 0.006 : 0.0095, strength: close ? 0.85 : 1.1 }, { uCam: uniforms.uCam, uSun: uniforms.uSun, uR: uniforms.uR }));
  return {
    group,
    globe,
    uniforms,
    radius,
    maps: Object.values(maps).filter(Boolean),
    update(t, sun, camera, spin = 0) {
      group.updateWorldMatrix(true, false);
      local.inv.copy(group.matrixWorld).invert();
      uniforms.uSun.value.copy(sun).transformDirection(local.inv);
      uniforms.uCam.value.copy(camera.position).applyMatrix4(local.inv);
      uniforms.uTime.value = t;
      uniforms.uSpin.value = spin;
    },
  };
}

// The Milky Way, photographed from Chile and the Canaries by ESO, plus a
// scatter of sharp stars so it holds up on a big screen.
export function makeHeavens() {
  const map = photo("space/milkyway.avif", { repeat: true });
  // The photograph's own stars are too fine for its small copy, so until the full
  // one is in, others stand in for them.
  const uniforms = { uMap: { value: map }, uK: { value: 1 }, uTurn: { value: new THREE.Matrix3() }, uStandIn: { value: map.improved ? 0 : 1 } };
  void map.sharp.then(() => {
    const from = performance.now();
    const fade = () => {
      uniforms.uStandIn.value = Math.max(0, 1 - (performance.now() - from) / 900);
      if (uniforms.uStandIn.value > 0) requestAnimationFrame(fade);
    };
    if (map.improved && uniforms.uStandIn.value > 0) fade();
  });
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec3 vD; void main(){ vD = position; mat4 v = viewMatrix; v[3] = vec4(0.,0.,0.,1.); gl_Position = projectionMatrix*v*vec4(position*100.,1.); }`,
      fragmentShader: /* glsl */ `
        varying vec3 vD; uniform sampler2D uMap; uniform float uK, uStandIn; uniform mat3 uTurn; ${NOISE}
        float star(vec3 d, float s, float cut){ vec3 g = d*s, i = floor(g); float h = hash31(i); vec3 o = (hash33(i) - .5)*.6; float r = length(g - i - .5 - o); return step(cut, h)*exp(-r*r*150.)*(.18 + 1.9*pow(fract(h*917.), 7.)); }
        float grain(vec2 p, float k){ vec2 i = floor(p); float h = hash21(i + 7.); float r = length(p - i - .25 - .5*hash22(i)); return exp(-r*r*k)*pow(h, 5.); }
        void main(){
          vec3 d = normalize(uTurn*vD); vec2 uv = vec2(atan(d.z, d.x)/6.2831853 + .5, asin(clamp(d.y, -1., 1.))/3.14159265 + .5);
          vec2 dx = dFdx(uv), dy = dFdy(uv); dx.x = fract(dx.x + .5) - .5; dy.x = fract(dy.x + .5) - .5;
          vec3 c = textureGrad(uMap, uv, dx, dy).rgb; c = max(c - .0035, 0.); c = pow(c, vec3(1.12))*2.1;
          float s = star(d, 130., .982) + star(d.yzx, 210., .972)*.6; float w = hash31(floor(d*130.));
          if(uStandIn > 0.){ vec3 a = abs(d); vec2 q = a.x > a.y && a.x > a.z ? d.yz/a.x : a.y > a.z ? d.xz/a.y : d.xy/a.z;
            c = c*(1. - .3*uStandIn) + uStandIn*(grain(q*96., 95.)*1.05 + grain(q*170. + 31., 36.)*.8 + grain(q*300. + 77., 12.)*.55)*(.26 + 7.*min(c.b, .14))*vec3(.92,.94,1.); }
          c += s*mix(vec3(.70,.82,1.), vec3(1.,.84,.66), w)*.75;
          gl_FragColor = vec4(c*uK, 1.); }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms, map };
}
