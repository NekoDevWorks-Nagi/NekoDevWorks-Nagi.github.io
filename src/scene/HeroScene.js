import * as THREE from 'three';
import { createFallbackStudioEnv, loadCC0StudioEnv } from './studioEnv.js';

const SILHOUETTE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSway;
  uniform float uPhase;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Delicate organic breeze along upper hair, ears, hoodie hem, and tail tips
    float topWeight = pow(clamp(uv.y, 0.0, 1.0), 1.75);
    float edgeWeight = smoothstep(0.18, 0.5, abs(uv.x - 0.5));
    float swayWave = sin(uTime * 1.35 + uPhase + uv.y * 3.4) * uSway * (topWeight * 0.72 + edgeWeight * 0.28);
    pos.x += swayWave;
    pos.z += cos(uTime * 1.05 + uPhase + uv.x * 2.5) * uSway * 0.35 * topWeight;

    // Crisp subtle hover lift on foreground silhouettes
    pos.y += uHover * 0.045;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SILHOUETTE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform vec2 uGrid;
  uniform float uFrame;
  uniform float uReveal;
  varying vec2 vUv;

  void main() {
    // Native sprite-sheet UV stepping for future AI-video -> silhouette sequences
    float cols = max(uGrid.x, 1.0);
    float rows = max(uGrid.y, 1.0);
    float frameIdx = floor(uFrame);
    float col = mod(frameIdx, cols);
    float row = floor(frameIdx / cols);
    vec2 cellUv = vec2(
      (col + vUv.x) / cols,
      1.0 - (row + 1.0 - vUv.y) / rows
    );

    vec4 tex = texture2D(uMap, cellUv);
    float mask = smoothstep(0.08, 0.55, tex.a);
    float alpha = mask * uOpacity * uReveal;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(uColor, alpha);
  }
`;

const TYPE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TYPE_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uReveal;
  uniform vec3 uBands;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // Three smooth per-line upward mask reveals synced to GSAP master entrance
    float yFromTop = 1.0 - vUv.y;
    float lineReveal = uReveal.z;
    if (yFromTop < uBands.x) {
      lineReveal = uReveal.x;
    } else if (yFromTop < uBands.y) {
      lineReveal = uReveal.y;
    }

    // Subtle upward slide inside each line's reveal band
    float slideOffset = (1.0 - lineReveal) * 0.035;
    vec2 sampleUv = vec2(vUv.x, clamp(vUv.y - slideOffset, 0.0, 1.0));

    vec4 tex = texture2D(uMap, sampleUv);
    float alpha = tex.a * lineReveal * uOpacity;
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(tex.rgb, alpha);
  }
`;

function createSoftShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(128, 64, 6, 128, 64, 120);
  grad.addColorStop(0, 'rgba(14, 19, 30, 0.24)');
  grad.addColorStop(0.45, 'rgba(14, 19, 30, 0.09)');
  grad.addColorStop(1, 'rgba(14, 19, 30, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createRoundedDiscGeometry(radius = 0.85, thickness = 0.28, bevel = 0.08) {
  const pts = [];
  const halfT = thickness * 0.5;
  const steps = 12;
  pts.push(new THREE.Vector2(0, -halfT));
  pts.push(new THREE.Vector2(radius - bevel, -halfT));
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (Math.PI / 2) * (i / steps);
    pts.push(
      new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, -halfT + bevel + Math.sin(a) * bevel)
    );
  }
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI / 2) * (i / steps);
    pts.push(
      new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, halfT - bevel + Math.sin(a) * bevel)
    );
  }
  pts.push(new THREE.Vector2(0, halfT));
  return new THREE.LatheGeometry(pts, 64);
}

function createCappedSculptedArch(radius = 0.34) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.6, -0.95, 0.15),
    new THREE.Vector3(-1.35, 0.65, -0.15),
    new THREE.Vector3(0.45, 1.32, 0.25),
    new THREE.Vector3(2.05, 0.55, -0.1),
  ]);
  const group = new THREE.Group();
  const tubeGeo = new THREE.TubeGeometry(curve, 96, radius, 36, false);
  const capGeo = new THREE.SphereGeometry(radius, 32, 24);
  group.userData = { curve, tubeGeo, capGeo };
  return group;
}

export class HeroScene {
  constructor({ canvas, heroEl, displayEl, actors, reduceMotion = false }) {
    this.canvas = canvas;
    this.heroEl = heroEl;
    this.displayEl = displayEl;
    this.actorConfigs = actors;
    this.reduceMotion = reduceMotion;

    this.width = heroEl.clientWidth || window.innerWidth;
    this.height = heroEl.clientHeight || window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf4f5f7);

    this.camZ = 6.2;
    this.camera = new THREE.PerspectiveCamera(38, this.width / this.height, 0.1, 40);
    this.camera.position.set(0, 0.04, this.camZ);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    // Instant procedural studio HDRI -> upgrade seamlessly to Poly Haven CC0 studio_env.hdr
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
    this.backdropProps = [];
    this.setupColorfulBackdrop();

    this.typeMesh = null;
    this.typeTexture = null;
    this.typeUniforms = {
      uMap: { value: null },
      uReveal: { value: new THREE.Vector3(reduceMotion ? 1 : 0, reduceMotion ? 1 : 0, reduceMotion ? 1 : 0) },
      uBands: { value: new THREE.Vector3(0.35, 0.55, 1.0) },
      uOpacity: { value: 1.0 },
    };

    this.actors = [];
    this.shadowTex = createSoftShadowTexture();
    this.setupActors();

    // Spring-damped pointer state
    this.pointerTarget = { x: 0, y: 0 };
    this.pointer = { x: 0, y: 0 };
    this.pointerVel = { x: 0, y: 0 };
    this.pointerNdc = new THREE.Vector2(99, 99);
    this.scrollProgress = 0;

    this.elapsed = 0;
    this.lastTime = performance.now();
    this.isVisible = true;
    this.disposed = false;
    this.rafId = 0;

    this.bindEvents();
    this.buildTypographyPlane();
    this.updateResponsiveLayout();

    // Paint initial frame and mark hero active
    this.renderer.render(this.scene, this.camera);
    this.heroEl.classList.add('is-webgl-active');
    this.loop();
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xdce2ec, 0.95);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.45);
    key.position.set(-4.5, 6.0, 5.5);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xe4eeff, 0.75);
    fill.position.set(5.5, 2.0, 4.0);
    this.scene.add(fill);
  }

  setupColorfulBackdrop() {
    this.backdropGroup = new THREE.Group();
    this.scene.add(this.backdropGroup);

    // Pure Impactful Bauhaus-Tokyo Primary Pigment 3D Sculptures (Red #E83828 / Blue #194BFF / Yellow #FFD200)

    // 1) Pure Klein Blue glossy ceramic sweeping arch (upper-left to center back)
    const blueMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#194BFF'),
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.3,
    });
    const archHolder = createCappedSculptedArch(0.34);
    const { curve, tubeGeo, capGeo } = archHolder.userData;
    const archTube = new THREE.Mesh(tubeGeo, blueMat);
    const capStart = new THREE.Mesh(capGeo, blueMat);
    const capEnd = new THREE.Mesh(capGeo, blueMat);
    capStart.position.copy(curve.getPoint(0));
    capEnd.position.copy(curve.getPoint(1));
    archHolder.add(archTube, capStart, capEnd);
    this.registerBackdropProp(archHolder, {
      xRatio: -0.34,
      yRatio: 0.19,
      z: -3.55,
      scale: 0.98,
      portrait: { xRatio: -0.18, yRatio: 0.19, z: -3.7, scale: 0.56 },
      rot: [0.16, 0.22, -0.14],
      floatAmp: 0.14,
      floatSpeed: 0.44,
      rotSpeed: [0.06, 0.09, 0.04],
      phase: 0.2,
      scrollDrift: [-0.85, 0.45],
    });

    // 2) Pure Japanese Vermilion Red satin-lacquer sculpted sphere (bold focal mass right-center)
    const redMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E83828'),
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.25,
    });
    const redSphere = new THREE.Mesh(new THREE.SphereGeometry(0.98, 64, 64), redMat);
    this.registerBackdropProp(redSphere, {
      xRatio: 0.36,
      yRatio: 0.25,
      z: -3.15,
      scale: 1.0,
      portrait: { xRatio: 0.48, yRatio: 0.04, z: -3.25, scale: 0.64 },
      rot: [0, 0, 0],
      floatAmp: 0.16,
      floatSpeed: 0.54,
      rotSpeed: [0.04, 0.08, 0.02],
      phase: 1.6,
      scrollDrift: [0.95, 0.55],
    });

    // 3) Pure Signal Yellow beveled capsule monolith (right mid-lower space)
    const yellowMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFD200'),
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.2,
    });
    const yellowPill = new THREE.Mesh(new THREE.CapsuleGeometry(0.47, 1.42, 32, 64), yellowMat);
    this.registerBackdropProp(yellowPill, {
      xRatio: 0.68,
      yRatio: -0.13,
      z: -3.7,
      scale: 1.0,
      portrait: { xRatio: 0.62, yRatio: -0.32, z: -3.7, scale: 0.64 },
      rot: [0.22, -0.35, -0.52],
      floatAmp: 0.14,
      floatSpeed: 0.5,
      rotSpeed: [0.08, 0.12, 0.05],
      phase: 3.1,
      scrollDrift: [1.15, -0.35],
    });

    // 4) Pure Signal Yellow sculpted torus ring (lower-left behind striding silhouettes)
    const yellowTorus = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.23, 48, 96), yellowMat);
    this.registerBackdropProp(yellowTorus, {
      xRatio: -0.62,
      yRatio: -0.22,
      z: -3.35,
      scale: 1.0,
      portrait: { xRatio: -0.56, yRatio: -0.18, z: -3.4, scale: 0.68 },
      rot: [0.62, 0.44, -0.22],
      floatAmp: 0.15,
      floatSpeed: 0.46,
      rotSpeed: [0.1, 0.15, 0.06],
      phase: 2.3,
      scrollDrift: [-1.1, -0.25],
    });

    // 5) Pure Klein Blue chamfered architectural disc (deep right-top corner)
    const blueDisc = new THREE.Mesh(createRoundedDiscGeometry(0.88, 0.26, 0.09), blueMat);
    this.registerBackdropProp(blueDisc, {
      xRatio: 0.78,
      yRatio: 0.47,
      z: -4.4,
      scale: 0.96,
      portrait: { xRatio: 0.68, yRatio: 0.36, z: -4.4, scale: 0.54 },
      rot: [0.95, 0.35, -0.32],
      floatAmp: 0.14,
      floatSpeed: 0.4,
      rotSpeed: [0.08, 0.12, 0.07],
      phase: 4.2,
      scrollDrift: [1.05, 0.75],
    });

    // 6) Two pure-pigment ceramic micro spheres (Red & Blue) for spatial continuity
    const redOrb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 48, 48), redMat);
    this.registerBackdropProp(redOrb, {
      xRatio: 0.02,
      yRatio: -0.35,
      z: -2.85,
      scale: 1.0,
      portrait: { xRatio: -0.1, yRatio: -0.04, z: -2.95, scale: 0.64 },
      rot: [0, 0, 0],
      floatAmp: 0.12,
      floatSpeed: 0.65,
      rotSpeed: [0, 0, 0],
      phase: 0.9,
      scrollDrift: [0.15, -0.5],
    });

    const blueOrb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 48, 48), blueMat);
    this.registerBackdropProp(blueOrb, {
      xRatio: -0.09,
      yRatio: 0.56,
      z: -4.1,
      scale: 1.0,
      portrait: { xRatio: -0.44, yRatio: 0.38, z: -4.1, scale: 0.62 },
      rot: [0, 0, 0],
      floatAmp: 0.11,
      floatSpeed: 0.58,
      rotSpeed: [0, 0, 0],
      phase: 5.1,
      scrollDrift: [-0.25, 0.65],
    });
  }

  registerBackdropProp(mesh, config) {
    mesh.rotation.set(...config.rot);
    this.backdropGroup.add(mesh);
    this.backdropProps.push({
      mesh,
      config,
      basePos: new THREE.Vector3(),
      entranceScale: this.reduceMotion ? 1 : 0.84,
      entranceOpacity: 1,
    });
  }

  setupActors() {
    const loader = new THREE.TextureLoader();

    this.actorConfigs.forEach((cfg) => {
      const uniforms = {
        uMap: { value: null },
        uColor: { value: new THREE.Color(cfg.color) },
        uOpacity: { value: cfg.opacity },
        uTime: { value: 0 },
        uSway: { value: this.reduceMotion ? 0 : cfg.sway },
        uPhase: { value: cfg.floatPhase },
        uHover: { value: 0 },
        uGrid: { value: new THREE.Vector2(cfg.cols || 1, cfg.rows || 1) },
        uFrame: { value: 0 },
        uReveal: { value: this.reduceMotion ? 1 : 0 },
      };

      const material = new THREE.ShaderMaterial({
        vertexShader: SILHOUETTE_VERT,
        fragmentShader: SILHOUETTE_FRAG,
        uniforms,
        transparent: true,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 12, 24), material);
      mesh.renderOrder = Math.round((cfg.depth + 10) * 10);
      this.scene.add(mesh);

      // Grounding gallery floor shadow per actor
      const shadowMat = new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        opacity: cfg.depth > 0 ? 0.52 : cfg.depth > -1 ? 0.34 : 0.18,
        depthWrite: false,
      });
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.24), shadowMat);
      shadow.renderOrder = mesh.renderOrder - 1;
      this.scene.add(shadow);

      const actorObj = {
        cfg,
        mesh,
        shadow,
        uniforms,
        aspect: 0.55,
        baseX: 0,
        baseY: 0,
        hoverVal: 0,
        entranceY: this.reduceMotion ? 0 : -0.35,
        frameTimer: 0,
        frameDirection: 1,
      };
      this.actors.push(actorObj);

      loader.load(cfg.src, (tex) => {
        if (this.disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
        uniforms.uMap.value = tex;

        const cols = cfg.cols || 1;
        const rows = cfg.rows || 1;
        const cellW = tex.image.width / cols;
        const cellH = tex.image.height / rows;
        actorObj.aspect = cellW / cellH;
        this.updateActorGeometry(actorObj);
      });
    });
  }

  getVisibleSizeAtZ(z) {
    const dist = this.camZ - z;
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const visH = 2 * Math.tan(vFov / 2) * dist;
    const visW = visH * this.camera.aspect;
    return { visW, visH };
  }

  updateActorGeometry(actor) {
    const { cfg } = actor;
    const { visW, visH } = this.getVisibleSizeAtZ(cfg.depth);
    const isPortrait = this.camera.aspect < 0.92;

    if (isPortrait) {
      // Dedicated Portrait Vertical-Poster Choreography:
      // Silhouettes rise gracefully into the lower edge of the monumental typography
      // while staying cleanly separated across 3 grey-to-black depth tiers.
      const portraitLayouts = {
        'stretch-far-left': { xRatio: -0.66, floorLift: 0.175, hRatio: 0.375 },
        'glance-far-right': { xRatio: 0.64, floorLift: 0.17, hRatio: 0.385 },
        'stand-mid-right': { xRatio: 0.44, floorLift: 0.022, hRatio: 0.42 },
        'seated-near-center': { xRatio: -0.24, floorLift: 0.052, hRatio: 0.39 },
      };

      const layout = portraitLayouts[cfg.id];
      const visible = Boolean(layout);
      actor.mesh.visible = visible;
      actor.shadow.visible = visible;
      if (!visible) return;

      const targetH = visH * layout.hRatio;
      const targetW = targetH * actor.aspect;
      actor.mesh.scale.set(targetW, targetH, 1);

      actor.baseX = visW * 0.5 * layout.xRatio;
      const bottomEdge = -visH * 0.5;
      actor.baseY = bottomEdge + visH * layout.floorLift + targetH * 0.5;

      actor.shadow.scale.set(targetW * 0.82, targetW * 0.16, 1);
      actor.shadow.position.set(
        actor.baseX,
        bottomEdge + visH * Math.max(0.014, layout.floorLift - 0.012),
        cfg.depth - 0.02
      );
      return;
    }

    // Landscape Desktop Framing (6-actor horizontal frieze deliberately weaving across lower typography)
    actor.mesh.visible = true;
    actor.shadow.visible = true;

    const targetH = Math.min(visH * 0.58 * (cfg.height / 2.52), visH * 0.64);
    const targetW = targetH * actor.aspect;

    actor.mesh.scale.set(targetW, targetH, 1);
    actor.baseX = visW * 0.5 * cfg.xRatio;

    const bottomEdge = -visH * 0.5;
    const floorLift = cfg.floating ? visH * 0.068 : visH * (cfg.depth < -1.5 ? 0.088 : 0.018);
    actor.baseY = bottomEdge + floorLift + targetH * 0.5;

    actor.shadow.scale.set(targetW * 0.85, targetW * 0.18, 1);
    actor.shadow.position.set(
      actor.baseX,
      bottomEdge + (cfg.depth < -1.5 ? visH * 0.072 : visH * 0.016),
      cfg.depth - 0.02
    );
  }

  buildTypographyPlane() {
    const heroRect = this.heroEl.getBoundingClientRect();
    const lineEls = Array.from(this.displayEl.querySelectorAll('.hero-line'));
    if (!lineEls.length || heroRect.width < 10 || heroRect.height < 10) return;

    const canvasW = Math.round(this.width * this.dpr);
    const canvasH = Math.round(this.height * this.dpr);
    const c = document.createElement('canvas');
    c.width = canvasW;
    c.height = canvasH;
    const ctx = c.getContext('2d');
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    const style = window.getComputedStyle(this.displayEl);
    const fontSize = parseFloat(style.fontSize) || 140;
    const fontFamily = style.fontFamily || 'sans-serif';
    const fontWeight = style.fontWeight || '800';
    const letterSpacingPx =
      style.letterSpacing && style.letterSpacing !== 'normal'
        ? parseFloat(style.letterSpacing)
        : fontSize * -0.048;

    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = '#0B0D11';
    ctx.textBaseline = 'alphabetic';

    const bandSplits = [];
    lineEls.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      const x = r.left - heroRect.left;
      const top = r.top - heroRect.top;
      const text = (el.textContent || '').trim();
      const metrics = ctx.measureText(text);
      const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.74;
      const descent = metrics.actualBoundingBoxDescent || fontSize * 0.04;
      const visualCenterOffset = (r.height - (ascent + descent)) * 0.5;
      const baselineY = top + visualCenterOffset + ascent;

      if ('letterSpacing' in ctx) {
        ctx.letterSpacing = `${letterSpacingPx}px`;
        ctx.fillText(text, x, baselineY);
      } else {
        let cx = x;
        for (const ch of text) {
          ctx.fillText(ch, cx, baselineY);
          cx += ctx.measureText(ch).width + letterSpacingPx;
        }
      }

      if (idx < 2) {
        bandSplits.push((r.bottom - heroRect.top + 4) / this.height);
      }
    });

    if (bandSplits.length === 2) {
      this.typeUniforms.uBands.value.set(bandSplits[0], bandSplits[1], 1.0);
    }

    if (this.typeTexture) this.typeTexture.dispose();
    this.typeTexture = new THREE.CanvasTexture(c);
    this.typeTexture.colorSpace = THREE.SRGBColorSpace;
    this.typeTexture.minFilter = THREE.LinearFilter;
    this.typeTexture.magFilter = THREE.LinearFilter;
    this.typeTexture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.typeTexture.needsUpdate = true;
    this.typeUniforms.uMap.value = this.typeTexture;

    const typeZ = -1.15;
    const { visW, visH } = this.getVisibleSizeAtZ(typeZ);

    if (!this.typeMesh) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: TYPE_VERT,
        fragmentShader: TYPE_FRAG,
        uniforms: this.typeUniforms,
        transparent: true,
        depthWrite: false,
      });
      this.typeMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      this.typeMesh.position.set(0, 0.04, typeZ);
      this.typeMesh.renderOrder = Math.round((typeZ + 10) * 10);
      this.scene.add(this.typeMesh);
    }
    this.typeMesh.scale.set(visW, visH, 1);
  }

  updateResponsiveLayout() {
    const isPortrait = this.camera.aspect < 0.92;

    this.backdropProps.forEach((p) => {
      const cfg = isPortrait && p.config.portrait ? p.config.portrait : p.config;
      const z = cfg.z ?? p.config.z;
      const { visW, visH } = this.getVisibleSizeAtZ(z);
      const s = cfg.scale ?? p.config.scale;
      p.baseScale = s;
      p.basePos.set(visW * 0.5 * cfg.xRatio, visH * 0.5 * cfg.yRatio, z);
      p.mesh.position.copy(p.basePos);
      p.mesh.scale.setScalar(s * p.entranceScale);
    });

    this.actors.forEach((a) => this.updateActorGeometry(a));
  }

  /**
   * Called by GSAP master entrance timeline for AAA choreographed arrival.
   */
  getAnimationTargets() {
    return {
      typeReveal: this.typeUniforms.uReveal.value,
      actors: this.actors,
      backdropProps: this.backdropProps,
    };
  }

  setScrollProgress(p) {
    this.scrollProgress = THREE.MathUtils.clamp(p, 0, 1);
  }

  bindEvents() {
    this.onPointerMove = (e) => {
      const rect = this.heroEl.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      this.pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      this.pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
      this.pointerNdc.set(nx, ny);
    };

    this.onPointerLeave = () => {
      this.pointerTarget.x = 0;
      this.pointerTarget.y = 0;
      this.pointerNdc.set(99, 99);
    };

    this.onResize = () => {
      if (this.disposed) return;
      this.width = this.heroEl.clientWidth || window.innerWidth;
      this.height = this.heroEl.clientHeight || window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.setSize(this.width, this.height, false);
      this.buildTypographyPlane();
      this.updateResponsiveLayout();
    };

    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    this.heroEl.addEventListener('pointerleave', this.onPointerLeave, { passive: true });
    window.addEventListener('resize', this.onResize, { passive: true });

    this.observer = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0]?.isIntersecting ?? true;
        if (this.isVisible && !this.rafId && !this.disposed) {
          this.lastTime = performance.now();
          this.loop();
        }
      },
      { threshold: 0.01 }
    );
    this.observer.observe(this.heroEl);
  }

  step(dt) {
    this.elapsed += dt;

    // Critically damped pointer spring (Apple HIG response feel)
    const stiffness = 36;
    const damping = 12;
    const ax = (this.pointerTarget.x - this.pointer.x) * stiffness - this.pointerVel.x * damping;
    const ay = (this.pointerTarget.y - this.pointer.y) * stiffness - this.pointerVel.y * damping;
    this.pointerVel.x += ax * dt;
    this.pointerVel.y += ay * dt;
    this.pointer.x += this.pointerVel.x * dt;
    this.pointer.y += this.pointerVel.y * dt;

    const p = this.scrollProgress;
    const px = this.reduceMotion ? 0 : this.pointer.x;
    const py = this.reduceMotion ? 0 : this.pointer.y;

    // Multiplane camera parallax + smooth scroll dolly
    this.camera.position.x = px * 0.34;
    this.camera.position.y = 0.04 + py * 0.16 + p * 0.42;
    this.camera.position.z = this.camZ - p * 0.55;
    this.camera.lookAt(px * 0.06, 0.02 + p * 0.18, -1.0);

    // Colorful 3D backdrop sculptures: calm physical float & scroll expansion
    for (let i = 0; i < this.backdropProps.length; i++) {
      const item = this.backdropProps[i];
      const c = item.config;
      const t = this.reduceMotion ? 0 : this.elapsed;
      const bobY = Math.sin(t * c.floatSpeed + c.phase) * c.floatAmp;
      const bobX = Math.cos(t * c.floatSpeed * 0.72 + c.phase) * c.floatAmp * 0.45;

      item.mesh.position.set(
        item.basePos.x + bobX + c.scrollDrift[0] * p,
        item.basePos.y + bobY + c.scrollDrift[1] * p,
        item.basePos.z - p * 0.45
      );
      item.mesh.rotation.set(
        c.rot[0] + Math.sin(t * c.rotSpeed[0] + c.phase) * 0.22 + py * 0.08,
        c.rot[1] + t * c.rotSpeed[1] + px * 0.12,
        c.rot[2] + Math.cos(t * c.rotSpeed[2] + c.phase) * 0.14
      );
      item.mesh.scale.setScalar((item.baseScale || c.scale) * item.entranceScale);
    }

    // Typography subtle recession on scroll
    if (this.typeMesh) {
      this.typeMesh.position.y = 0.04 + p * 0.52;
      this.typeUniforms.uOpacity.value = Math.max(0, 1 - p * 1.25);
    }

    // Monochrome multiplane silhouettes: float + breeze + hover lift + sprite-sheet frames
    for (let i = 0; i < this.actors.length; i++) {
      const a = this.actors[i];
      if (!a.mesh.visible) continue;
      const c = a.cfg;

      a.uniforms.uTime.value = this.elapsed;

      // Advance animated sprite-sheet frame sequence cleanly when type === 'spritesheet'
      if (c.type === 'spritesheet' && c.frames > 1 && !this.reduceMotion) {
        const fps = c.fps || 24;
        a.frameTimer += dt * fps;
        if (c.pingPong) {
          const span = (c.frames - 1) * 2;
          const stepIdx = Math.floor(a.frameTimer) % span;
          a.uniforms.uFrame.value = stepIdx < c.frames ? stepIdx : span - stepIdx;
        } else {
          a.uniforms.uFrame.value = Math.floor(a.frameTimer) % c.frames;
        }
      }

      const floatY = this.reduceMotion
        ? 0
        : Math.sin(this.elapsed * c.floatSpeed + c.floatPhase) * c.floatAmp;

      // Gentle proximity hover response for near/mid silhouettes
      let targetHover = 0;
      if (!this.reduceMotion && c.depth > -1.0 && Math.abs(this.pointerNdc.x) <= 1.0) {
        const { visW } = this.getVisibleSizeAtZ(c.depth);
        const actorNdcX = a.baseX / (visW * 0.5);
        const distX = Math.abs(this.pointerNdc.x - actorNdcX);
        if (distX < 0.24 && this.pointerNdc.y < 0.35) {
          targetHover = 1 - distX / 0.24;
        }
      }
      a.hoverVal += (targetHover - a.hoverVal) * Math.min(1, dt * 10);
      a.uniforms.uHover.value = a.hoverVal;

      const scrollX = c.scrollSpread * p;
      const scrollY = -p * (c.depth > 0 ? 0.35 : 0.15);
      a.mesh.position.set(
        a.baseX + scrollX,
        a.baseY + floatY + a.entranceY + scrollY,
        c.depth
      );

      // Sync soft ground shadow to floating elevation & lateral scroll
      a.shadow.position.x = a.baseX + scrollX;
      const shadowPulse = 1 - floatY * 1.4 - a.hoverVal * 0.08;
      a.shadow.scale.x = a.mesh.scale.x * 0.84 * Math.max(0.75, shadowPulse);
      a.shadow.material.opacity =
        (c.depth > 0 ? 0.48 : c.depth > -1 ? 0.32 : 0.16) *
        a.uniforms.uReveal.value *
        Math.max(0, 1 - p * 1.4);
    }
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
    window.removeEventListener('pointermove', this.onPointerMove);
    this.heroEl.removeEventListener('pointerleave', this.onPointerLeave);
    window.removeEventListener('resize', this.onResize);
    if (this.observer) this.observer.disconnect();
    if (this.envRT) this.envRT.dispose();
    if (this.typeTexture) this.typeTexture.dispose();
    this.shadowTex.dispose();
    this.renderer.dispose();
  }
}
