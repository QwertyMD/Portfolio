import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { grab } from "@/engine/net";

// Cassini, from NASA's own model. It flies dish first.
export function makeCraft() {
  const ship = new THREE.Group();
  const body = new THREE.Group();
  ship.add(body);
  const jet = { value: 0 };
  const plume = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.42, 3.2, 24, 1, true).translate(0, -1.6, 0).rotateX(Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uK: jet, uT: { value: 0 } },
      vertexShader: `varying float vY; varying vec3 vN, vV; uniform float uK; void main(){ vY = uv.y; vec3 p = position; p.z *= .3 + uK; vec4 m = modelViewMatrix*vec4(p,1.); vV = normalize(-m.xyz); vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*m; }`,
      fragmentShader: `varying float vY; varying vec3 vN, vV; uniform float uK; void main(){ float e = pow(abs(dot(vN,vV)),2.2); gl_FragColor = vec4(vec3(.45,.65,1.)*pow(max(vY,0.),2.6)*e*uK*1.1, 1.); }`,
    }),
  );
  plume.position.z = -1.5;
  ship.add(plume);
  const ready = grab("space/cassini.glb")
    .then((file) => file.arrayBuffer())
    .then((data) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data, ""))
    .then(({ scene }) => {
      const box = new THREE.Box3();
      // The long antennas would skew the size, so measure by the solid parts.
      scene.updateMatrixWorld(true);
      scene.traverse((o) => {
        if (!o.isMesh) return;
        o.material.envMapIntensity = 0.9;
        o.frustumCulled = false;
      });
      box.setFromObject(scene);
      const c = box.getCenter(new THREE.Vector3());
      const s = box.getSize(new THREE.Vector3());
      scene.position.sub(c);
      const hold = new THREE.Group();
      hold.add(scene);
      hold.rotation.x = Math.PI / 2;
      hold.scale.setScalar(5.2 / Math.max(s.x, s.y, s.z));
      return hold;
    })
    .catch((e) => console.warn("Could not load the spacecraft", e));
  return {
    ship,
    // The model, still to be put in place with `attach`.
    ready,
    attach: (model) => model && body.add(model),
    update(t, k) {
      jet.value = Math.max(0, k - 0.22);
      body.rotation.z = Math.sin(t * 0.21) * 0.12;
    },
  };
}
