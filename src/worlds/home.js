import * as THREE from "three";
import { FULLSCREEN_VERT, NOISE } from "@/engine/glsl";

// The opening screen: Nepal from orbit under the Milky Way, with the name
// across the sky and a single door into Space.
// Render the backdrop once during development. The browser only needs WebP
// and CSS for the landing page. Run from the Vite console to regenerate:
// const art = await (await import("/src/worlds/home.js")).renderBackdrop()
export async function renderBackdrop() {
  // Space
  const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true });
  const loader = new THREE.TextureLoader();
  // The most visible first.
  const maps = await Promise.all(["lights", "clouds", "earth", "moon", "milkyway"].map((name) =>
    loader.loadAsync(`/space/${name}.avif`)));
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const material = new THREE.ShaderMaterial({
    uniforms: {
      lights: { value: maps[0] }, clouds: { value: maps[1] }, earth: { value: maps[2] },
      moon: { value: maps[3] }, sky: { value: maps[4] }, lunar: { value: false },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform sampler2D lights, clouds, earth, moon, sky;
      uniform bool lunar;
      ${NOISE}
      const float PI = 3.14159265;
      vec2 spherical(vec3 p){
        return vec2(.5 + atan(p.x, p.z)/(2.*PI), .5 + asin(p.y)/PI);
      }
      // Put the middle of the camera's picture at (x, y) on screen, counted from the top left.
      vec3 landscape(vec2 uv) {
        vec2 p = vec2(uv.x-.5, (uv.y-.38)*.625);
        float r = 1.06;
        vec2 delta = p + vec2(0.,r);
        float h = length(delta)-r;
        vec3 c = vec3(.014,.023,.045);
        vec3 dust = texture2D(sky,vec2(.37,.45)+mat2(.21,.09,-.06,.13)*uv).rgb;
        c += pow(dust,vec3(2.1))*.42*vec3(.56,.72,1.);
        float sunX = .188;
        vec2 sun = vec2(sunX, sqrt(r*r-sunX*sunX)-r);
        vec2 l = p - sun;
        float d = length(l);
        float dawn = exp(-abs(l.x)*8.);
        if(h < 0.) {
          // Rotate the view over Asia. The far side of the Himalaya sits on the limb.
          vec3 n = vec3(delta/r, sqrt(max(0.,1.-dot(delta,delta)/(r*r))));
          float a = .86;
          vec3 dir = vec3(n.x,n.y*sin(a)-n.z*cos(a),n.y*cos(a)+n.z*sin(a));
          vec2 q = spherical(dir)+vec2(.256,0.);
          float ridge = fbm(q*900.);
          float cloud = texture2D(clouds,q).r;
          cloud *= .4 + 1.25*ridge;
          float land = texture2D(earth,q).g;
          float grit = fbm(q*3000.);
          float lit = (.2+.8*dawn)*exp(h*14.);
          c = vec3(.011,.026,.052) + vec3(.15,.28,.43)*(land*.9+cloud*.7)*(.18+lit)*(grit+.55);
          c += vec3(.35,.44,.57)*cloud*cloud*(.12+lit);
          vec3 raw = texture2D(lights,q).rgb;
          float city = max(raw.r - .058,0.);
          float street = pow(hash21(floor(q*vec2(16600.,8300.))), 3.);
          float detail = .09 + street*2.45 + smoothstep(.35,.6,city)*.65;
          float glow = city * detail * (1.-.72*cloud);
          c += vec3(1.,.54,.16)*glow*2.15 + vec3(.52,.26,.06)*city*(grit+.2);
          c += vec3(.45,.55,.75)*max(0.,glow-.45);
          // Room for the words at the foot
          c *= mix(.16,1.,smoothstep(.0,.22,uv.y));
        }
        float altitude = abs(h);
        float blue = .35*exp(-altitude*36.) + .45*exp(-altitude*170.) + .55*exp(-altitude*720.);
        c += vec3(.13,.47,1.)*blue*(1.-.83*dawn)*(.66+.34*exp(-abs(p.x)*3.));
        c += vec3(.57,.72,.96)*exp(-altitude*1300.)*.58;
        c += vec3(.05,.14,.29)*exp(-abs(h)*14.)*(1.-.72*abs(2.*p.x));
        c += vec3(1.,.4,.07)*(exp(-d*14.)*.52 + exp(-d*42.)*.72 + exp(-d*142.)*1.6);
        c += vec3(1.,.54,.16)*exp(-length(l*vec2(1.,8.))*16.)*.61;
        c += vec3(1.,.65,.34)*exp(-abs(h)*205.)*dawn;
        return c;
      }
      void main(){
        vec3 c;
        if(lunar){
          vec2 p = vUv*2.-1.;
          vec3 n = vec3(p,sqrt(max(0.,1.-dot(p,p))));
          float m = texture2D(moon,spherical(n)).r;
          float sun = dot(n,normalize(vec3(-.62,-.67,-.31)));
          c = vec3(.04,.065,.105)*m + vec3(.98,.96,.95)*m*pow(max(sun,0.),.65)*2.4;
        } else {
          c = landscape(vUv);
        }
        gl_FragColor = vec4(c + (hash21(gl_FragCoord.xy)-.5)*.013,1.);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const render = (width, height, quality) => {
    renderer.setSize(width, height);
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL("image/webp", quality);
  };
  const orbit = render(2560, 1600, .93);
  material.uniforms.lunar.value = true;
  const moon = render(320, 320, .9);
  for (const t of maps) t.dispose();
  material.dispose();
  mesh.geometry.dispose();
  renderer.dispose();
  return { orbit, moon };
}
