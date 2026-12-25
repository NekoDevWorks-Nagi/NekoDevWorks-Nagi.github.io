import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

let hdrBufferPromise = null;

function fetchHdrBuffer(url) {
  if (!hdrBufferPromise) {
    hdrBufferPromise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HDR load failed: ${res.status}`);
        return res.arrayBuffer();
      })
      .catch(() => null);
  }
  return hdrBufferPromise;
}

/**
 * Builds an instant zero-latency procedural daylight studio softbox environment
 * so Frame 0 already has crisp glossy reflections and clean negative-fill edges.
 */
export function createFallbackStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xeef1f5);

  const addPanel = (color, intensity, w, h, pos, rot) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
  };

  // Overhead skylight softbox
  addPanel(0xffffff, 2.8, 12, 8, [0, 6, 0], [Math.PI / 2, 0, 0]);
  // Crisp diagonal studio key softbox (produces strong diagonal reflection band on glass)
  addPanel(0xffffff, 3.4, 7, 10, [-5.5, 3.2, 4.5], [0.25, 0.78, -0.25]);
  // Secondary cool daylight fill window on right
  addPanel(0xe4eeff, 2.0, 8, 8, [6.5, 2.0, 3.0], [0, -1.05, 0]);
  // Dark negative-fill strip for sharp metallic & glass edge contrast
  addPanel(0x141820, 1.0, 3.5, 10, [4.2, -0.5, -4.5], [0, -0.5, 0]);
  addPanel(0x1a1e28, 1.0, 12, 3, [0, -5.5, 1.0], [-Math.PI / 2, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.03);
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  pmrem.dispose();
  return rt;
}

/**
 * Loads the genuine Poly Haven CC0 studio HDRI once over the network and compiles
 * a renderer-local PMREM environment map for physically accurate reflections.
 */
export async function loadCC0StudioEnv(renderer, hdrUrl = './textures/studio_env.hdr') {
  const buffer = await fetchHdrBuffer(hdrUrl);
  if (!buffer) return null;

  const loader = new RGBELoader();
  const parsed = loader.parse(buffer.slice(0));
  if (!parsed || !parsed.data) return null;

  const dataTex = new THREE.DataTexture(
    parsed.data,
    parsed.width,
    parsed.height,
    THREE.RGBAFormat,
    parsed.type
  );
  dataTex.mapping = THREE.EquirectangularReflectionMapping;
  dataTex.magFilter = THREE.LinearFilter;
  dataTex.minFilter = THREE.LinearFilter;
  dataTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromEquirectangular(dataTex);
  dataTex.dispose();
  pmrem.dispose();
  return rt;
}
