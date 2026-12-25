import * as THREE from 'three';
import { createFallbackStudioEnv, loadCC0StudioEnv } from './studioEnv.js';

/**
 * Builds one chamfered 3D U-bracket half of the outer Split Klein Blue Frame.
 * `side = -1` (left half) or `+1` (right half).
 */
function createSplitBracketGeometry(side) {
  const outer = 1.48;
  const inner = 1.18;
  const gap = 0.055; // Crisp central architectural slit even at rest
  const s = new THREE.Shape();

  if (side < 0) {
    s.moveTo(-gap, outer);
    s.lineTo(-outer, outer);
    s.lineTo(-outer, -outer);
    s.lineTo(-gap, -outer);
    s.lineTo(-gap, -inner);
    s.lineTo(-inner, -inner);
    s.lineTo(-inner, inner);
    s.lineTo(-gap, inner);
    s.closePath();
  } else {
    s.moveTo(gap, outer);
    s.lineTo(outer, outer);
    s.lineTo(outer, -outer);
    s.lineTo(gap, -outer);
    s.lineTo(gap, -inner);
    s.lineTo(inner, -inner);
    s.lineTo(inner, inner);
    s.lineTo(gap, inner);
    s.closePath();
  }

  const depth = 0.22;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.042,
    bevelSize: 0.04,
    bevelSegments: 10,
    curveSegments: 24,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a high-poly chamfered hollow 3D Vermilion Diamond Frame (Lacan's poinçon ◇).
 */
function createDiamondFrameGeometry(outerR = 0.78, innerR = 0.56) {
  const shape = new THREE.Shape();
  shape.moveTo(0, outerR);
  shape.lineTo(outerR, 0);
  shape.lineTo(0, -outerR);
  shape.lineTo(-outerR, 0);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(0, innerR);
  hole.lineTo(-innerR, 0);
  hole.lineTo(0, -innerR);
  hole.lineTo(innerR, 0);
  hole.closePath();
  shape.holes.push(hole);

  const depth = 0.16;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.03,
    bevelSegments: 10,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Playable 3D Nested Traversal Gyroscope Portal for `#philosophy` ("Traversing the Fantasy").
 *
 * Interactions (zero clutter, zero jitter):
 * - Drag in any 3D direction: spins the outer Klein Blue frame while inner Yellow gimbal,
 *   Vermilion diamond, and Mirror-Chrome core ripple inward with coupled mechanical inertia.
 * - Click / tap: toggles Traversed (Exploded Open Z-portal) <-> Closed with physical spring lock.
 * - Release after fast drag: silky velocity handoff coasting into gentle idle gyro orbit.
 */
export class TraversalScene {
  constructor({ canvas, stageEl, reduceMotion = false }) {
    this.canvas = canvas;
    this.stageEl = stageEl;
    this.reduceMotion = reduceMotion;

    this.width = this.canvas.clientWidth || stageEl.clientWidth || 520;
    this.height = this.canvas.clientHeight || stageEl.clientHeight || 520;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(32, this.width / this.height, 0.1, 30);
    this.camera.position.set(0, 0, 7.35);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    // Instant softbox studio reflection -> seamless Poly Haven CC0 studio_env.hdr upgrade
    this.envRT = createFallbackStudioEnv(this.renderer);
    this.scene.environment = this.envRT.texture;
    loadCC0StudioEnv(this.renderer).then((cc0RT) => {
      if (!cc0RT || this.disposed) {
        if (cc0RT) cc0RT.dispose();
        return;
      }
      if (this.envRT) this.envRT.dispose();
      this.envRT = cc0RT;
      this.scene.environment = cc0RT.texture;
    });

    this.setupLights();
    this.buildSculpture();

    // Coupled mechanical spring physics state (critically damped, zero tremor!)
    this.outerRot = { x: 0.24, y: -0.32 };
    this.outerVel = { x: 0, y: 0 };
    this.outerTarget = { x: 0.24, y: -0.32 };

    // Nested layers lag smoothly behind outer frame for tactile gyroscope cascade
    this.yellowRot = { x: 0.24, y: -0.32 };
    this.yellowVel = { x: 0, y: 0 };

    this.redRot = { x: 0.24, y: -0.32 };
    this.redVel = { x: 0, y: 0 };

    // Traversal open/explode spring (0 = closed frame, 1 = physically split & opened in Z-depth!)
    this.isTraversed = false;
    this.openVal = 0;
    this.openVel = 0;
    this.hoverVal = 0;
    this.isHovering = false;

    this.scrollProgress = 0;
    this.isDragging = false;
    this.dragMoved = false;
    this.downPos = { x: 0, y: 0 };
    this.prevPos = { x: 0, y: 0 };
    this.dragSpinBoost = 0;

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();

    this.isVisible = false;
    this.disposed = false;
    this.elapsed = 0;
    this.lastTime = performance.now();
    this.rafId = 0;

    this.updateResponsiveLayout();
    this.bindEvents();
    this.renderer.render(this.scene, this.camera);
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xffffff, 0x1a2238, 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-4.5, 5.5, 6.5);
    this.scene.add(key);

    const rimBlue = new THREE.DirectionalLight(0x88b0ff, 1.45);
    rimBlue.position.set(5.2, -2.8, 3.8);
    this.scene.add(rimBlue);

    const topRim = new THREE.DirectionalLight(0xfff4d4, 1.1);
    topRim.position.set(1.5, 6.2, -3.2);
    this.scene.add(topRim);
  }

  buildSculpture() {
    this.root = new THREE.Group();
    this.scene.add(this.root);

    // Materials — pure Bauhaus-Tokyo ceramic clearcoat + mirror chrome + dark brushed titanium
    const blueMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#194BFF'),
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.55,
    });

    const yellowMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFD200'),
      roughness: 0.16,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.45,
    });

    const redMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E83828'),
      roughness: 0.15,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      envMapIntensity: 1.5,
    });

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F5F7FA'),
      roughness: 0.05,
      metalness: 0.96,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.2,
    });

    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#464E5E'),
      roughness: 0.24,
      metalness: 0.92,
      envMapIntensity: 1.6,
    });

    // 1) Outer Split Klein Blue Frame Group
    this.outerGroup = new THREE.Group();
    this.root.add(this.outerGroup);

    this.leftBracket = new THREE.Mesh(createSplitBracketGeometry(-1), blueMat);
    this.rightBracket = new THREE.Mesh(createSplitBracketGeometry(1), blueMat);
    this.outerGroup.add(this.leftBracket, this.rightBracket);

    // Subtle machined titanium axis pins on inner edge of blue brackets
    const pinGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.22, 24);
    const pinL = new THREE.Mesh(pinGeo, titaniumMat);
    pinL.rotation.z = Math.PI / 2;
    pinL.position.set(-1.12, 0, 0);
    const pinR = new THREE.Mesh(pinGeo, titaniumMat);
    pinR.rotation.z = Math.PI / 2;
    pinR.position.set(1.12, 0, 0);
    this.leftBracket.add(pinL);
    this.rightBracket.add(pinR);

    // 2) Middle Signal Yellow Precision Gimbal Ring
    this.yellowGroup = new THREE.Group();
    this.root.add(this.yellowGroup);

    this.yellowRing = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.115, 36, 96), yellowMat);
    this.yellowGroup.add(this.yellowRing);

    const studGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.18, 24);
    const studTop = new THREE.Mesh(studGeo, titaniumMat);
    studTop.position.set(0, 0.84, 0);
    const studBot = new THREE.Mesh(studGeo, titaniumMat);
    studBot.position.set(0, -0.84, 0);
    this.yellowGroup.add(studTop, studBot);

    // 3) Inner Vermilion Red 3D Chamfered Diamond Frame (Lacan's ◇)
    this.redGroup = new THREE.Group();
    this.root.add(this.redGroup);

    this.redDiamond = new THREE.Mesh(createDiamondFrameGeometry(0.72, 0.52), redMat);
    this.redGroup.add(this.redDiamond);

    // 4) Core Suspended Mirror-Chrome Orb + Precision Titanium Equator Ring
    this.coreGroup = new THREE.Group();
    this.root.add(this.coreGroup);

    this.coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 64, 64), chromeMat);
    this.coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.018, 24, 72), titaniumMat);
    this.coreRing.rotation.x = Math.PI * 0.38;
    this.coreGroup.add(this.coreOrb, this.coreRing);

    // Invisible generous interaction sphere for effortless raycast grabbing
    this.hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(2.15, 16, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.root.add(this.hitSphere);

    this.disposableMaterials = [blueMat, yellowMat, redMat, chromeMat, titaniumMat];
  }

  setScrollProgress(p) {
    this.scrollProgress = THREE.MathUtils.clamp(p, 0, 1);
  }

  toggleTraverse() {
    this.isTraversed = !this.isTraversed;
    // Crisp mechanical rotational kick on traverse toggle
    const dir = this.isTraversed ? 1 : -1;
    this.outerVel.y += 4.2 * dir;
    this.outerVel.x += 1.4 * dir;
    this.openVel += 4.5 * dir;
  }

  updateResponsiveLayout() {
    const isNarrow = this.width < 460;
    this.camera.fov = isNarrow ? 34 : 31;
    this.camera.position.set(0, 0, isNarrow ? 7.65 : 7.15);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  hitTest(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -(((clientY - rect.top) / rect.height) * 2 - 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    return this.raycaster.intersectObject(this.hitSphere, false).length > 0;
  }

  bindEvents() {
    this.onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (!this.hitTest(e.clientX, e.clientY)) return;

      this.isDragging = true;
      this.dragMoved = false;
      this.downPos = { x: e.clientX, y: e.clientY };
      this.prevPos = { x: e.clientX, y: e.clientY };

      this.outerTarget.x = this.outerRot.x;
      this.outerTarget.y = this.outerRot.y;

      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.classList.add('is-dragging-portal');
    };

    this.onPointerMove = (e) => {
      if (this.isDragging) {
        const dx = THREE.MathUtils.clamp(e.clientX - this.prevPos.x, -45, 45);
        const dy = THREE.MathUtils.clamp(e.clientY - this.prevPos.y, -45, 45);
        this.prevPos = { x: e.clientX, y: e.clientY };

        if (Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 5) {
          this.dragMoved = true;
        }

        this.outerTarget.y += dx * 0.0135;
        this.outerTarget.x += dy * 0.0135;
        this.dragSpinBoost = Math.min(0.45, Math.hypot(dx, dy) * 0.012);
        return;
      }

      if (e.pointerType === 'mouse') {
        const over = this.hitTest(e.clientX, e.clientY);
        this.isHovering = over;
        this.canvas.classList.toggle('is-hovering-portal', over);
      }
    };

    this.onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.classList.remove('is-dragging-portal');
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }

      if (!this.dragMoved) {
        this.toggleTraverse();
      } else {
        // Silky coasting momentum handoff
        this.outerTarget.y = this.outerRot.y + THREE.MathUtils.clamp(this.outerVel.y, -10, 10) * 0.22;
        this.outerTarget.x = this.outerRot.x + THREE.MathUtils.clamp(this.outerVel.x, -10, 10) * 0.18;
      }
    };

    this.onResize = () => {
      if (this.disposed) return;
      this.width = this.canvas.clientWidth || this.stageEl.clientWidth || 520;
      this.height = this.canvas.clientHeight || this.stageEl.clientHeight || 520;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.setSize(this.width, this.height, false);
      this.updateResponsiveLayout();
    };

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('resize', this.onResize, { passive: true });

    this.observer = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0]?.isIntersecting ?? false;
        if (this.isVisible && !this.rafId && !this.disposed) {
          this.lastTime = performance.now();
          this.loop();
        }
      },
      { threshold: 0.02 }
    );
    this.observer.observe(this.stageEl);
  }

  step(dt) {
    const safeDt = Math.min(dt, 0.03);
    this.elapsed += safeDt;

    // Subtle idle gyro drift when untouched
    if (!this.isDragging && !this.reduceMotion) {
      this.outerTarget.y += safeDt * 0.28;
      this.dragSpinBoost *= Math.exp(-6 * safeDt);
    }

    // 1) Outer Klein Blue Frame critically damped spring
    const outerK = this.isDragging ? 64 : 18;
    const outerD = this.isDragging ? 15.8 : 6.2;
    const ax = (this.outerTarget.x - this.outerRot.x) * outerK - this.outerVel.x * outerD;
    const ay = (this.outerTarget.y - this.outerRot.y) * outerK - this.outerVel.y * outerD;
    this.outerVel.x += ax * safeDt;
    this.outerVel.y += ay * safeDt;
    this.outerRot.x += this.outerVel.x * safeDt;
    this.outerRot.y += this.outerVel.y * safeDt;

    // 2) Yellow Gimbal chases Outer Frame with coupled rotational inertia lag
    const yK = 24;
    const yD = 6.8;
    const yTargetX = this.outerRot.x * 1.15 + Math.sin(this.elapsed * 0.7) * (this.reduceMotion ? 0 : 0.16);
    const yTargetY = this.outerRot.y * 0.92 + this.scrollProgress * 0.85;
    this.yellowVel.x += ((yTargetX - this.yellowRot.x) * yK - this.yellowVel.x * yD) * safeDt;
    this.yellowVel.y += ((yTargetY - this.yellowRot.y) * yK - this.yellowVel.y * yD) * safeDt;
    this.yellowRot.x += this.yellowVel.x * safeDt;
    this.yellowRot.y += this.yellowVel.y * safeDt;

    // 3) Vermilion Red Diamond chases Yellow Gimbal with deeper nested inertia
    const rK = 17;
    const rD = 5.4;
    const rTargetX = this.yellowRot.x * 0.88;
    const rTargetY = this.yellowRot.y * 1.08 - this.scrollProgress * 0.6;
    this.redVel.x += ((rTargetX - this.redRot.x) * rK - this.redVel.x * rD) * safeDt;
    this.redVel.y += ((rTargetY - this.redRot.y) * rK - this.redVel.y * rD) * safeDt;
    this.redRot.x += this.redVel.x * safeDt;
    this.redRot.y += this.redVel.y * safeDt;

    // 4) Traversal Open / Explode Z-Axis Spring
    const hoverTarget = this.isHovering ? 1 : 0;
    this.hoverVal += (hoverTarget - this.hoverVal) * Math.min(1, safeDt * 10);

    const scrollBreath = this.reduceMotion ? 0 : Math.sin(this.scrollProgress * Math.PI) * 0.24;
    const openTarget = (this.isTraversed ? 1.0 : 0.0) + this.hoverVal * 0.12 + this.dragSpinBoost + scrollBreath;
    const oAcc = (openTarget - this.openVal) * 32 - this.openVel * 8.4;
    this.openVel += oAcc * safeDt;
    this.openVal = THREE.MathUtils.clamp(this.openVal + this.openVel * safeDt, -0.05, 1.35);

    const o = Math.max(0, this.openVal);

    // Apply Outer Split Blue Frame transforms
    this.outerGroup.rotation.set(this.outerRot.x, this.outerRot.y, this.scrollProgress * 0.22);
    this.leftBracket.position.x = -o * 0.58;
    this.leftBracket.rotation.y = o * 0.34;
    this.rightBracket.position.x = o * 0.58;
    this.rightBracket.rotation.y = -o * 0.34;

    // Apply Middle Signal Yellow Gimbal transforms (slides forward through frame on traverse!)
    this.yellowGroup.rotation.set(
      this.yellowRot.x + o * 0.38,
      this.yellowRot.y,
      this.elapsed * (this.reduceMotion ? 0 : -0.35)
    );
    this.yellowGroup.position.z = o * 0.52;
    this.yellowGroup.scale.setScalar(1 + o * 0.05);

    // Apply Inner Vermilion Diamond transforms (slides further forward & turns 45°!)
    this.redGroup.rotation.set(
      this.redRot.x,
      this.redRot.y,
      o * (Math.PI * 0.25) + this.elapsed * (this.reduceMotion ? 0 : 0.22)
    );
    this.redGroup.position.z = o * 1.04;
    this.redGroup.scale.setScalar(1 + o * 0.08);

    // Apply Mirror-Chrome Core Orb (floats forward toward viewer through the open portal!)
    this.coreGroup.position.z = o * 1.48;
    this.coreGroup.rotation.set(
      this.elapsed * (this.reduceMotion ? 0 : 0.65),
      this.elapsed * (this.reduceMotion ? 0 : -0.9),
      0
    );
    this.coreGroup.scale.setScalar(1 + o * 0.22);

    // Gentle whole-sculpture breath float
    this.root.position.y = this.reduceMotion ? 0 : Math.sin(this.elapsed * 1.2) * 0.06;
  }

  loop = () => {
    if (this.disposed || !this.isVisible) {
      this.rafId = 0;
      return;
    }
    this.rafId = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this.step(dt);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    if (this.observer) this.observer.disconnect();
    this.disposableMaterials.forEach((m) => m.dispose());
    if (this.envRT) this.envRT.dispose();
    this.renderer.dispose();
  }
}
