import * as THREE from 'three';
import { createFallbackStudioEnv, loadCC0StudioEnv } from './studioEnv.js';

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createRoundedRectHole(w, h, r, offsetY = 0) {
  const p = new THREE.Path();
  const hw = w / 2;
  const hh = h / 2;
  p.moveTo(-hw + r, -hh + offsetY);
  p.quadraticCurveTo(-hw, -hh + offsetY, -hw, -hh + r + offsetY);
  p.lineTo(-hw, hh - r + offsetY);
  p.quadraticCurveTo(-hw, hh + offsetY, -hw + r, hh + offsetY);
  p.lineTo(hw - r, hh + offsetY);
  p.quadraticCurveTo(hw, hh + offsetY, hw, hh - r + offsetY);
  p.lineTo(hw, -hh + r + offsetY);
  p.quadraticCurveTo(hw, -hh + offsetY, hw - r, -hh + offsetY);
  p.lineTo(-hw + r, -hh + offsetY);
  return p;
}

function createNormalizedRoundedPlane(w, h, r) {
  const shape = createRoundedRectShape(w, h, r);
  const geo = new THREE.ShapeGeometry(shape, 36);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + w / 2) / w, (y + h / 2) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

function createChassisGeometry(w, h, r, depth) {
  const outer = createRoundedRectShape(w, h, r);
  const slotHole = createRoundedRectHole(0.32, 0.062, 0.031, h / 2 - 0.125);
  outer.holes.push(slotHole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.013,
    bevelSize: 0.018,
    bevelSegments: 12,
    curveSegments: 36,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

function createOuterRimGeometry(w, h, r, winW, winH, winR, winOffsetY) {
  const outer = createRoundedRectShape(w + 0.018, h + 0.018, r + 0.01);
  const slotHole = createRoundedRectHole(0.32, 0.062, 0.031, h / 2 - 0.125);
  const windowHole = createRoundedRectHole(winW, winH, winR, winOffsetY);
  outer.holes.push(slotHole, windowHole);

  const depth = 0.094;
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.009,
    bevelSegments: 10,
    curveSegments: 36,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

function loadRepeatTexture(loader, url, repeatX, repeatY, isColor = false) {
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a bold Black + Signal Yellow woven graphic lanyard texture layered over
 * the Poly Haven CC0 woven fabric diffuse map.
 */
function createGraphicStrapTexture(fabricImg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Deep architectural carbon nylon base
  ctx.fillStyle = '#14171F';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven fabric grain from Poly Haven CC0 denim_fabric_04
  if (fabricImg) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(fabricImg, 0, 0, 512, 512);
    ctx.restore();
  }

  // Crisp Bauhaus Signal Yellow edge pinstripes + bold asymmetric center weave band
  ctx.fillStyle = '#FFD200';
  ctx.fillRect(36, 0, 14, 512);
  ctx.fillRect(462, 0, 14, 512);
  ctx.fillRect(228, 0, 56, 512);

  // Subtle dark woven cross-threads over yellow stripes so fabric weave stays physical
  if (fabricImg) {
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(fabricImg, 0, 0, 512, 512);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 7);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function getBadgeFontStack(lang = 'en', kind = 'display') {
  const latin = kind === 'body' ? '"DM Sans Variable"' : '"Bricolage Grotesque Variable"';
  if (lang === 'zh-TW') {
    return `${latin}, "Noto Sans TC Variable", "PingFang TC", "Microsoft JhengHei", sans-serif`;
  }
  if (lang === 'zh-CN') {
    return `${latin}, "Noto Sans SC Variable", "PingFang SC", "Microsoft YaHei", sans-serif`;
  }
  return `${latin}, sans-serif`;
}

/**
 * Bold Black & Signal Yellow Tokyo-Swiss Graphic Pass — Front
 * Distinct graphic layout per member while preserving unified studio identity.
 */
function paintCardFrontCanvas(member, portraitImg, lang = 'en') {
  const W = 1024;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const isBlackPrimary = member.badgePalette === 'black-yellow-cobalt';
  const isCJK = lang !== 'en';
  const displayFont = getBadgeFontStack(lang, 'display');
  const bodyFont = getBadgeFontStack(lang, 'body');
  const pad = 64;

  // Base surface
  ctx.fillStyle = isBlackPrimary ? '#0D1016' : '#FFD200';
  ctx.fillRect(0, 0, W, H);

  // Novel flat graphic-design geometric cut in background
  if (isBlackPrimary) {
    // Bold Signal Yellow upper-right quarter-arch + diagonal graphic block
    ctx.fillStyle = '#FFD200';
    ctx.beginPath();
    ctx.moveTo(W * 0.62, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 138);
    ctx.lineTo(W * 0.52, 138);
    ctx.closePath();
    ctx.fill();
  } else {
    // Deep Carbon Black bold lower half + crisp upper graphic bar
    ctx.fillStyle = '#0D1016';
    ctx.fillRect(0, 810, W, H - 810);
    ctx.fillRect(W * 0.56, 0, W * 0.44, 132);
  }

  // Top Header Row
  ctx.textBaseline = 'top';
  ctx.fillStyle = isBlackPrimary ? '#F4F5F7' : '#0A0C10';
  ctx.font = `800 36px ${displayFont}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-1px';
  ctx.fillText('NekoDevWorks', pad, 46);

  // Role graphic callout on top-right
  ctx.fillStyle = isBlackPrimary ? '#0A0C10' : '#FFD200';
  ctx.font = `800 ${isCJK ? 32 : 30}px ${displayFont}`;
  ctx.textAlign = 'right';
  if ('letterSpacing' in ctx) ctx.letterSpacing = isCJK ? '1.5px' : '1.2px';
  ctx.fillText(isCJK ? member.role : member.role.toUpperCase(), W - pad, isCJK ? 48 : 50);
  ctx.textAlign = 'left';

  // Graphic Portrait Stage — Bold Signal Yellow / Pure White with Bauhaus Geometry
  const pX = pad;
  const pY = 148;
  const pW = W - pad * 2;
  const pH = 626;

  ctx.save();
  drawRoundedRectPath(ctx, pX, pY, pW, pH, 22);
  ctx.clip();

  if (isBlackPrimary) {
    // Pure Signal Yellow plate with crisp oversized white graphic half-disc & Cobalt dot
    ctx.fillStyle = '#FFD200';
    ctx.fillRect(pX, pY, pW, pH);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(pX + pW * 0.84, pY + pH * 0.24, 240, 0, Math.PI * 2);
    ctx.fill();

    // Bold diagonal black graphic slash in lower-left corner
    ctx.fillStyle = '#0D1016';
    ctx.beginPath();
    ctx.moveTo(pX, pY + pH - 130);
    ctx.lineTo(pX + 185, pY + pH);
    ctx.lineTo(pX, pY + pH);
    ctx.closePath();
    ctx.fill();

    // Pure Klein Blue geometric focal circle
    ctx.fillStyle = member.accent;
    ctx.beginPath();
    ctx.arc(pX + 74, pY + 74, 28, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Crisp Gallery White plate with bold Signal Yellow offset block & Vermilion circle
    ctx.fillStyle = '#F7F8FA';
    ctx.fillRect(pX, pY, pW, pH);

    ctx.fillStyle = '#FFD200';
    ctx.fillRect(pX, pY, pW * 0.36, pH);

    ctx.fillStyle = member.accent;
    ctx.beginPath();
    ctx.arc(pX + pW - 84, pY + 84, 34, 0, Math.PI * 2);
    ctx.fill();

    // Graphic bold black vertical stripe motif
    ctx.fillStyle = '#0D1016';
    ctx.fillRect(pX + pW * 0.36, pY, 10, pH);
  }

  // Subtle architectural graphic ticks along right portrait edge (pure geometry, zero text noise)
  ctx.fillStyle = 'rgba(10, 12, 16, 0.22)';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(pX + pW - 36, pY + pH - 44 - i * 24, i % 2 === 0 ? 18 : 10, 4);
  }

  // Monochrome black half-body nekomimi portrait
  if (portraitImg) {
    const imgRatio = portraitImg.width / portraitImg.height;
    const drawH = pH * 0.96;
    const drawW = drawH * imgRatio;
    const dx = pX + (pW - drawW) * 0.5;
    const dy = pY + pH - drawH + 10;
    ctx.drawImage(portraitImg, dx, dy, drawW, drawH);
  }
  ctx.restore();

  // Lower Carbon-Black Typography Block (Stark white + Signal Yellow + primary accent)
  const nameY = 828;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 88px "Bricolage Grotesque Variable", sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-3px';
  ctx.fillText(member.name, pad, nameY);

  let specStartY = 978;
  if (member.alias) {
    ctx.fillStyle = '#FFD200';
    ctx.font = '700 40px "Bricolage Grotesque Variable", sans-serif';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '-0.6px';
    ctx.fillText(member.alias, pad, nameY + 96);
    specStartY = 1044;
  } else {
    // Crisp primary accent graphic dash for Uki to balance visual rhythm
    ctx.fillStyle = member.accent;
    drawRoundedRectPath(ctx, pad, nameY + 108, 72, 10, 5);
    ctx.fill();
    specStartY = 1044;
  }

  // Clean aligned spec lines (Skip Role since it's showcased prominently in header + graphic band)
  const displayFields = member.fields.filter((f) => f.key !== 'role' && f.label !== 'Role');
  const rowGap = 94;
  displayFields.forEach((field, idx) => {
    const y = specStartY + idx * rowGap;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, y - 16);
    ctx.lineTo(W - pad, y - 16);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.54)';
    ctx.font = `500 32px ${bodyFont}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = isCJK ? '0.6px' : '0px';
    ctx.textAlign = 'left';
    ctx.fillText(field.label, pad, y + 10);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isCJK ? 35 : 36}px ${displayFont}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.textAlign = 'right';
    ctx.fillText(field.value, W - pad, y + 8);
  });

  // Bottom corner bold yellow graphic accent bar
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFD200';
  ctx.fillRect(0, H - 18, W * 0.42, 18);
  ctx.fillStyle = member.accent;
  ctx.fillRect(W * 0.42, H - 18, W * 0.14, 18);

  return canvas;
}

/**
 * High-Impact Graphic Design Pass — Back (Yellow/Black bold poster contrast)
 */
function paintCardBackCanvas(member, lang = 'en') {
  const W = 1024;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const isYellowBack = member.badgePalette === 'black-yellow-cobalt';
  const isCJK = lang !== 'en';
  const displayFont = getBadgeFontStack(lang, 'display');
  const pad = 70;

  ctx.fillStyle = isYellowBack ? '#FFD200' : '#0D1016';
  ctx.fillRect(0, 0, W, H);

  // Oversized Bauhaus graphic circle cutting cleanly across upper-right
  ctx.fillStyle = isYellowBack ? '#0D1016' : '#FFD200';
  ctx.beginPath();
  ctx.arc(W - 80, 220, 210, 0, Math.PI * 2);
  ctx.fill();

  // Primary Red / Blue graphic accent sphere overlapping cleanly
  ctx.fillStyle = member.accent;
  ctx.beginPath();
  ctx.arc(W - 220, 320, 66, 0, Math.PI * 2);
  ctx.fill();

  // Monumental cropped studio display type
  ctx.textBaseline = 'top';
  ctx.fillStyle = isYellowBack ? 'rgba(10, 12, 16, 0.92)' : 'rgba(255, 255, 255, 0.12)';
  ctx.font = '800 228px "Bricolage Grotesque Variable", sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-11px';
  ctx.fillText('NEKO', 52, 410);
  ctx.fillText('DEV', 52, 608);
  ctx.fillText('WORKS', 52, 806);

  // Clean bottom identity band
  ctx.fillStyle = isYellowBack ? '#0A0C10' : '#FFD200';
  drawRoundedRectPath(ctx, pad, H - 278, 86, 10, 5);
  ctx.fill();

  ctx.fillStyle = isYellowBack ? '#0A0C10' : '#FFFFFF';
  ctx.font = '800 58px "Bricolage Grotesque Variable", sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-1.8px';
  ctx.fillText(member.name, pad, H - 242);

  ctx.fillStyle = isYellowBack ? 'rgba(10, 12, 16, 0.72)' : '#FFD200';
  ctx.font = `700 ${isCJK ? 34 : 32}px ${displayFont}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = isCJK ? '1px' : '0.4px';
  const roleLabel = isCJK ? member.role : member.role.toUpperCase();
  const sub = member.alias ? `${roleLabel}  /  ${member.alias}` : roleLabel;
  ctx.fillText(sub, pad, H - 166);

  return canvas;
}

/**
 * Single Giant Ultra-Smooth Interactive 3D Member Badge with Gravity-Simulated Woven Strap.
 * Engineered with decoupled smooth drag targeting, critically damped 4-way angular springs,
 * and continuous periodic ribbon twist — 100% immune to tremor, snapping, or explosion.
 */
export class LanyardScene {
  constructor({ canvas, stageEl, members, lang = 'en', reduceMotion = false }) {
    this.canvas = canvas;
    this.stageEl = stageEl;
    this.members = members;
    this.lang = lang;
    this.reduceMotion = reduceMotion;
    this.activeIndex = 0;

    this.width = this.canvas.clientWidth || stageEl.clientWidth || 640;
    this.height = this.canvas.clientHeight || stageEl.clientHeight || 680;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.scene = new THREE.Scene();

    // Close-up Hero Badge framing — badge reads MASSIVE and sculptural
    this.camera = new THREE.PerspectiveCamera(29, this.width / this.height, 0.1, 30);
    this.camera.position.set(0, -0.05, 5.85);
    this.camera.lookAt(0, -0.1, 0);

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
    this.renderer.toneMappingExposure = 1.08;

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
    this.materials = this.createSharedCC0Materials();

    // Pre-build textures for all members so switching has ZERO frame drop
    this.memberTextures = this.members.map((m) => ({
      portraitImg: null,
      front: this.makeCardTexture(paintCardFrontCanvas(m, null, this.lang)),
      back: this.makeCardTexture(paintCardBackCanvas(m, this.lang)),
    }));
    this.loadAllPortraits();

    this.buildPhysicsRig();
    this.buildBadgeMesh();

    // Pointer & ultra-smooth drag state
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.intersectPt = new THREE.Vector3();

    this.isDragging = false;
    this.dragMoved = false;
    this.downPos = { x: 0, y: 0 };
    this.prevPos = { x: 0, y: 0 };
    this.dragRawPos = new THREE.Vector3();
    this.dragSmoothPos = new THREE.Vector3();
    this.prevSmoothPos = new THREE.Vector3();
    this.dragVelocity = new THREE.Vector3();
    this.grabSideX = 0;
    this.grabSideY = 0;

    // 4-Way critically-damped angular spring state (Zero tremor!)
    this.yaw = 0;
    this.yawVel = 0;
    this.yawTarget = 0;

    this.pitch = 0;
    this.pitchVel = 0;
    this.pitchTarget = 0;

    this.roll = 0;
    this.rollVel = 0;
    this.smoothStrapDir = new THREE.Vector3(0, -1, 0);

    this.pendingSwapTimer = null;

    this.isVisible = false;
    this.hasEntered = false;
    this.disposed = false;
    this.elapsed = 0;
    this.lastTime = performance.now();
    this.rafId = 0;

    this.updateResponsiveLayout();
    this.bindEvents();
    this.syncCardTransform();
    this.updateRibbonMesh();
    this.renderer.render(this.scene, this.camera);
  }

  makeCardTexture(canvas) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  loadAllPortraits() {
    this.members.forEach((member, idx) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (this.disposed) return;
        this.memberTextures[idx].portraitImg = img;
        this.memberTextures[idx].front.image = paintCardFrontCanvas(this.members[idx], img, this.lang);
        this.memberTextures[idx].front.needsUpdate = true;
      };
      img.src = member.portrait;
    });
  }

  refreshTypography() {
    this.members.forEach((member, idx) => {
      const entry = this.memberTextures[idx];
      if (!entry) return;
      entry.front.image = paintCardFrontCanvas(member, entry.portraitImg, this.lang);
      entry.front.needsUpdate = true;
      entry.back.image = paintCardBackCanvas(member, this.lang);
      entry.back.needsUpdate = true;
    });
    if (!this.disposed) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  async setLocale(members, lang) {
    this.members = members;
    this.lang = lang;
    this.refreshTypography();

    // Ensure unicode-range CJK variable font chunks are loaded before final crisp canvas repaint
    if (lang !== 'en' && document.fonts && document.fonts.load) {
      const sample = members
        .map((m) => `${m.role}${m.fields.map((f) => `${f.label}${f.value}`).join('')}`)
        .join('');
      const cjkFamily = lang === 'zh-TW' ? '"Noto Sans TC Variable"' : '"Noto Sans SC Variable"';
      try {
        await Promise.all([
          document.fonts.load(`500 32px ${cjkFamily}`, sample),
          document.fonts.load(`700 36px ${cjkFamily}`, sample),
          document.fonts.load(`800 32px ${cjkFamily}`, sample),
        ]);
      } catch {
        // Fallback already painted cleanly above
      }
      if (!this.disposed && this.lang === lang) {
        this.refreshTypography();
      }
    }
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8dee8, 0.9);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.85);
    key.position.set(-3.6, 5.2, 6.2);
    this.scene.add(key);

    const glare = new THREE.DirectionalLight(0xf6f9ff, 1.75);
    glare.position.set(4.5, 4.0, 5.0);
    this.scene.add(glare);

    const underFill = new THREE.DirectionalLight(0xeef2f7, 0.52);
    underFill.position.set(0, -4.2, 3.6);
    this.scene.add(underFill);
  }

  createSharedCC0Materials() {
    const loader = new THREE.TextureLoader();

    // Poly Haven CC0 Woven Fabric PBR (denim_fabric_04)
    const fabricNormal = loadRepeatTexture(loader, './textures/lanyard_fabric_nor_gl.jpg', 1, 7, false);
    const fabricRough = loadRepeatTexture(loader, './textures/lanyard_fabric_Rough.jpg', 1, 7, false);

    // Graphic Black + Signal Yellow woven strap blended over CC0 fabric weave
    const strapDiffuse = createGraphicStrapTexture(null);
    const fabricImg = new Image();
    fabricImg.crossOrigin = 'anonymous';
    fabricImg.onload = () => {
      if (this.disposed) return;
      const upgraded = createGraphicStrapTexture(fabricImg);
      this.materials.lanyard.map = upgraded;
      this.materials.lanyard.needsUpdate = true;
      this.materials.disposables.push(upgraded);
    };
    fabricImg.src = './textures/lanyard_fabric_Diffuse.jpg';

    // Poly Haven CC0 Brushed Metal PBR (metal_plate_02) — Dark Anodized Gunmetal CNC Frame
    const metalNormal = loadRepeatTexture(loader, './textures/badge_metal_nor_gl.jpg', 1.4, 1.4, false);
    const metalRough = loadRepeatTexture(loader, './textures/badge_metal_Rough.jpg', 1.4, 1.4, false);

    // Poly Haven CC0 Matte Cotton/Plaster Micro-Grain PBR (grey_plaster)
    const paperNormal = loadRepeatTexture(loader, './textures/badge_paper_nor_gl.jpg', 2.4, 3.2, false);
    const paperRoughness = loadRepeatTexture(loader, './textures/badge_paper_Rough.jpg', 2.4, 3.2, false);

    const lanyard = new THREE.MeshStandardMaterial({
      map: strapDiffuse,
      normalMap: fabricNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: fabricRough,
      roughness: 0.84,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });

    const metalDark = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#2E3440'),
      normalMap: metalNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughnessMap: metalRough,
      roughness: 0.25,
      metalness: 0.88,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.65,
    });

    const metalClasp = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D8DEE8'),
      normalMap: metalNormal,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughnessMap: metalRough,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.4,
      envMapIntensity: 1.7,
    });

    const glass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      transparent: true,
      opacity: 0.032,
      roughness: 0.018,
      metalness: 0.05,
      ior: 1.52,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.012,
      envMapIntensity: 2.8,
      depthWrite: false,
    });

    // Crisp Fresnel + sweeping diagonal studio softbox optical glass glare
    const glassGlare = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float ndotv = max(dot(N, V), 0.0);

          float fresnel = pow(1.0 - ndotv, 3.0) * 0.45;

          vec3 R = reflect(-V, N);
          float sweepCoord = vUv.x * 0.72 + vUv.y * 0.68 + R.x * 0.85 + R.y * 0.55;
          float mainBand = smoothstep(0.52, 0.72, sweepCoord) * (1.0 - smoothstep(0.84, 1.12, sweepCoord));
          float crispEdge = smoothstep(0.43, 0.48, sweepCoord) * (1.0 - smoothstep(0.5, 0.55, sweepCoord));
          float glare = (mainBand * 0.34 + crispEdge * 0.24) * (0.52 + 0.48 * (1.0 - ndotv));

          float intensity = clamp(fresnel + glare, 0.0, 0.66);
          gl_FragColor = vec4(vec3(0.96, 0.98, 1.0) * intensity, intensity);
        }
      `,
    });

    return {
      lanyard,
      metalDark,
      metalClasp,
      glass,
      glassGlare,
      paperNormal,
      paperRoughness,
      disposables: [
        strapDiffuse,
        fabricNormal,
        fabricRough,
        metalNormal,
        metalRough,
        paperNormal,
        paperRoughness,
        glassGlare,
      ],
    };
  }

  buildPhysicsRig() {
    this.nodeCount = 16;
    // Anchored cleanly ABOVE the top frustum edge on all desktop & mobile ratios
    // so the woven Black & Yellow lanyard descends seamlessly from the section seam!
    this.anchorY = 2.74;
    this.strapLength = 1.76;
    this.segLen = this.strapLength / (this.nodeCount - 1);

    this.nodes = [];
    for (let i = 0; i < this.nodeCount; i++) {
      const p = new THREE.Vector3(0, this.anchorY - i * this.segLen, 0);
      this.nodes.push({
        pos: p.clone(),
        prev: p.clone(),
        pinned: i === 0,
      });
    }

    // Dynamic 42-segment flat woven nylon ribbon
    this.ribbonSegs = 42;
    this.ribbonHalfWidth = 0.095;
    const vertCount = (this.ribbonSegs + 1) * 2;
    const positions = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = [];

    for (let i = 0; i <= this.ribbonSegs; i++) {
      const v = i / this.ribbonSegs;
      uvs[i * 4 + 0] = 0;
      uvs[i * 4 + 1] = v;
      uvs[i * 4 + 2] = 1;
      uvs[i * 4 + 3] = v;
      if (i < this.ribbonSegs) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }

    this.ribbonGeo = new THREE.BufferGeometry();
    this.ribbonGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.ribbonGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.ribbonGeo.setIndex(indices);

    this.ribbonMesh = new THREE.Mesh(this.ribbonGeo, this.materials.lanyard);
    this.ribbonMesh.frustumCulled = false;
    this.scene.add(this.ribbonMesh);

    // Scratch vectors (zero GC)
    this._curvePts = [];
    for (let i = 0; i < this.nodeCount; i++) this._curvePts.push(new THREE.Vector3());
    this._p = new THREE.Vector3();
    this._tan = new THREE.Vector3();
    this._side = new THREE.Vector3();
    this._fwd = new THREE.Vector3(0, 0, 1);
  }

  buildBadgeMesh() {
    this.cardPivot = new THREE.Group();
    this.scene.add(this.cardPivot);

    // Precision brushed metal clasp assembly
    const claspGroup = new THREE.Group();
    const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.12, 0.056), this.materials.metalClasp);
    crimp.position.set(0, 0.055, 0);
    const swivelBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.052, 0.15, 28),
      this.materials.metalClasp
    );
    swivelBarrel.position.set(0, -0.058, 0);
    const jumpRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.08, 0.016, 24, 48),
      this.materials.metalClasp
    );
    jumpRing.position.set(0, -0.162, 0);
    claspGroup.add(crimp, swivelBarrel, jumpRing);
    this.cardPivot.add(claspGroup);

    // Large, bold studio ID pass dimensions
    this.cardW = 1.72;
    this.cardH = 2.44;
    const chassisDepth = 0.038;
    const cardCenterY = -0.22 - this.cardH * 0.5;

    this.cardAssembly = new THREE.Group();
    this.cardAssembly.position.set(0, cardCenterY, 0);
    this.cardPivot.add(this.cardAssembly);

    // Dark anodized gunmetal titanium inner chassis
    const chassisMesh = new THREE.Mesh(
      createChassisGeometry(this.cardW, this.cardH, 0.115, chassisDepth),
      this.materials.metalDark
    );
    this.cardAssembly.add(chassisMesh);

    const winW = this.cardW - 0.11;
    const winH = this.cardH - 0.265;
    const winOffsetY = -0.084;
    const winR = 0.078;

    // Machined raised outer CNC rim framing recessed card & optical glass
    const outerRimMesh = new THREE.Mesh(
      createOuterRimGeometry(this.cardW, this.cardH, 0.115, winW, winH, winR, winOffsetY),
      this.materials.metalDark
    );
    this.cardAssembly.add(outerRimMesh);

    // Printed CC0 fine paper Front & Back cards
    const cardPlaneGeo = createNormalizedRoundedPlane(winW + 0.008, winH + 0.008, winR);

    this.frontCardMat = new THREE.MeshPhysicalMaterial({
      map: this.memberTextures[0].front,
      normalMap: this.materials.paperNormal,
      normalScale: new THREE.Vector2(0.06, 0.06),
      roughnessMap: this.materials.paperRoughness,
      roughness: 0.72,
      metalness: 0.02,
      envMapIntensity: 0.38,
    });
    const frontCard = new THREE.Mesh(cardPlaneGeo, this.frontCardMat);
    frontCard.position.set(0, winOffsetY, 0.037);
    this.cardAssembly.add(frontCard);

    this.backCardMat = new THREE.MeshPhysicalMaterial({
      map: this.memberTextures[0].back,
      normalMap: this.materials.paperNormal,
      normalScale: new THREE.Vector2(0.065, 0.065),
      roughnessMap: this.materials.paperRoughness,
      roughness: 0.62,
      metalness: 0.06,
      envMapIntensity: 0.55,
    });
    const backCard = new THREE.Mesh(cardPlaneGeo, this.backCardMat);
    backCard.rotation.y = Math.PI;
    backCard.position.set(0, winOffsetY, -0.037);
    this.cardAssembly.add(backCard);

    // Dual-layer Protective Optical Glass Covers (Front & Back)
    const glassGeo = createNormalizedRoundedPlane(winW + 0.004, winH + 0.004, winR);
    const frontGlass = new THREE.Mesh(glassGeo, this.materials.glass);
    frontGlass.position.set(0, winOffsetY, 0.047);
    const frontGlare = new THREE.Mesh(glassGeo, this.materials.glassGlare);
    frontGlare.position.set(0, winOffsetY, 0.0485);

    const backGlass = new THREE.Mesh(glassGeo, this.materials.glass);
    backGlass.rotation.y = Math.PI;
    backGlass.position.set(0, winOffsetY, -0.047);
    const backGlare = new THREE.Mesh(glassGeo, this.materials.glassGlare);
    backGlare.rotation.y = Math.PI;
    backGlare.position.set(0, winOffsetY, -0.0485);
    this.cardAssembly.add(frontGlass, frontGlare, backGlass, backGlare);

    // Generous hit box
    this.hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(this.cardW + 0.25, this.cardH + 0.28, 0.45),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.cardAssembly.add(this.hitMesh);
  }

  /**
   * Fluidly swaps the huge 3D badge to another member with a physical 360° spin & pendulum kick,
   * changing card artwork seamlessly at the edge-on peak!
   */
  switchToMember(index, direction = 1) {
    if (index < 0 || index >= this.members.length) return;
    this.activeIndex = index;

    if (this.pendingSwapTimer) {
      clearTimeout(this.pendingSwapTimer);
      this.pendingSwapTimer = null;
    }

    const applyTextures = () => {
      const texSet = this.memberTextures[index];
      this.frontCardMat.map = texSet.front;
      this.frontCardMat.needsUpdate = true;
      this.backCardMat.map = texSet.back;
      this.backCardMat.needsUpdate = true;
    };

    if (this.reduceMotion) {
      applyTextures();
      this.yawTarget = Math.round(this.yawTarget / (Math.PI * 2)) * (Math.PI * 2);
      return;
    }

    // Snap cleanly to front face after a crisp 360° spin so new member always arrives face-forward!
    const currentBase = Math.round(this.yawTarget / (Math.PI * 2)) * (Math.PI * 2);
    this.yawTarget = currentBase + Math.PI * 2 * direction;
    this.yawVel = 13.5 * direction;
    this.pitchTarget = 0;
    this.pitchVel += 1.6;

    // Gentle pendulum sway impulse on the strap
    const tip = this.nodes[this.nodeCount - 1];
    tip.prev.x -= 0.036 * direction;

    this.pendingSwapTimer = setTimeout(() => {
      applyTextures();
      this.pendingSwapTimer = null;
    }, 145);
  }

  triggerFlip(direction = 1) {
    this.yawTarget = Math.round(this.yawTarget / Math.PI) * Math.PI + Math.PI * direction;
    this.yawVel += 9.5 * direction;
    this.pitchVel += 1.25;
    const tip = this.nodes[this.nodeCount - 1];
    tip.prev.x -= 0.022 * direction;
  }

  applyGentleImpulse(dir = 1) {
    if (this.reduceMotion) return;
    const tip = this.nodes[this.nodeCount - 1];
    tip.prev.x -= 0.028 * dir;
    this.yawVel += 2.6 * dir;
  }

  updateResponsiveLayout() {
    const isNarrow = this.width < 560;
    this.camera.fov = isNarrow ? 34 : 32;
    this.camera.position.set(0, isNarrow ? 0.02 : -0.02, isNarrow ? 6.65 : 6.72);
    this.camera.lookAt(0, isNarrow ? -0.04 : -0.06, 0);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  raycastBadge(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -(((clientY - rect.top) / rect.height) * 2 - 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObject(this.hitMesh, false);
    if (!hits.length) return null;
    return {
      worldPoint: hits[0].point.clone(),
      localPoint: this.hitMesh.worldToLocal(hits[0].point.clone()),
    };
  }

  clampTipTarget(targetVec) {
    const desiredX = targetVec.x;
    const desiredY = targetVec.y + this.cardH * 0.44;
    const desiredZ = THREE.MathUtils.clamp(targetVec.z + 0.18, -0.42, 0.52);

    const dx = desiredX;
    const dy = desiredY - this.anchorY;
    const dz = desiredZ;
    const dist = Math.hypot(dx, dy, dz) || 0.0001;
    const maxReach = this.strapLength * 0.992;

    if (dist <= maxReach) {
      return new THREE.Vector3(desiredX, desiredY, desiredZ);
    }
    // Smooth rubber-band soft boundary without overstretching constraints
    const ratio = maxReach / dist;
    return new THREE.Vector3(dx * ratio, this.anchorY + dy * ratio, dz * ratio);
  }

  bindEvents() {
    this.onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const hit = this.raycastBadge(e.clientX, e.clientY);
      if (!hit) return;

      this.isDragging = true;
      this.dragMoved = false;
      this.downPos = { x: e.clientX, y: e.clientY };
      this.prevPos = { x: e.clientX, y: e.clientY };
      this.grabSideX = THREE.MathUtils.clamp(hit.localPoint.x / (this.cardW * 0.5), -1, 1);
      this.grabSideY = THREE.MathUtils.clamp(hit.localPoint.y / (this.cardH * 0.5), -1, 1);

      this.dragPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), hit.worldPoint);

      const tip = this.nodes[this.nodeCount - 1];
      this.dragRawPos.copy(tip.pos);
      this.dragSmoothPos.copy(tip.pos);
      this.prevSmoothPos.copy(tip.pos);
      this.dragVelocity.set(0, 0, 0);

      // Sync angular spring targets to live presentation angles (interruptible zero-jump!)
      this.yawTarget = this.yaw;
      this.pitchTarget = this.pitch;

      this.canvas.setPointerCapture(e.pointerId);
      this.canvas.classList.add('is-dragging-badge');
    };

    this.onPointerMove = (e) => {
      if (this.isDragging) {
        const dx = THREE.MathUtils.clamp(e.clientX - this.prevPos.x, -48, 48);
        const dy = THREE.MathUtils.clamp(e.clientY - this.prevPos.y, -48, 48);
        this.prevPos = { x: e.clientX, y: e.clientY };

        if (Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) > 5) {
          this.dragMoved = true;
        }

        const rect = this.canvas.getBoundingClientRect();
        this.ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.ndc.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        this.raycaster.setFromCamera(this.ndc, this.camera);

        if (this.raycaster.ray.intersectPlane(this.dragPlane, this.intersectPt)) {
          this.dragRawPos.copy(this.clampTipTarget(this.intersectPt));
        }

        // Smoothly drive 4-way rotation targets (up/down/left/right) through critically damped spring
        const yawGain = 0.015 + Math.abs(this.grabSideX) * 0.005;
        const pitchGain = 0.013 + Math.abs(this.grabSideY) * 0.004;
        this.yawTarget += dx * yawGain;
        this.pitchTarget += dy * pitchGain;
        return;
      }

      if (e.pointerType === 'mouse') {
        const hit = this.raycastBadge(e.clientX, e.clientY);
        this.canvas.classList.toggle('is-hovering-badge', Boolean(hit));
      }
    };

    this.onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.classList.remove('is-dragging-badge');

      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }

      if (!this.dragMoved) {
        this.triggerFlip(1);
        return;
      }

      // Silky velocity handoff into the gravity strap pendulum (strictly clamped against spikes)
      const tip = this.nodes[this.nodeCount - 1];
      const vx = THREE.MathUtils.clamp(this.dragVelocity.x * 0.009, -0.055, 0.055);
      const vy = THREE.MathUtils.clamp(this.dragVelocity.y * 0.009, -0.055, 0.055);
      const vz = THREE.MathUtils.clamp(this.dragVelocity.z * 0.009, -0.035, 0.035);
      tip.prev.set(tip.pos.x - vx, tip.pos.y - vy, tip.pos.z - vz);

      // Project angular resting face (front 0° or back 180° around Y, upright around X)
      const projectedYaw = this.yaw + THREE.MathUtils.clamp(this.yawVel, -12, 12) * 0.14;
      this.yawTarget = Math.round(projectedYaw / Math.PI) * Math.PI;

      const projectedPitch = this.pitch + THREE.MathUtils.clamp(this.pitchVel, -10, 10) * 0.1;
      this.pitchTarget = Math.round(projectedPitch / (Math.PI * 2)) * (Math.PI * 2);
    };

    this.onResize = () => {
      if (this.disposed) return;
      this.width = this.canvas.clientWidth || this.stageEl.clientWidth || 640;
      this.height = this.canvas.clientHeight || this.stageEl.clientHeight || 680;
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
        const visible = entries[0]?.isIntersecting ?? false;
        this.isVisible = visible;
        if (visible && !this.hasEntered) {
          this.hasEntered = true;
          this.applyGentleImpulse(1);
        }
        if (visible && !this.rafId && !this.disposed) {
          this.lastTime = performance.now();
          this.loop();
        }
      },
      { threshold: 0.02 }
    );
    this.observer.observe(this.stageEl);
  }

  stepPhysics(dt) {
    const safeDt = Math.min(dt, 0.025);
    const subSteps = 4;
    const subDt = safeDt / subSteps;
    const gravity = -16.5;
    const damping = 0.988;

    const tip = this.nodes[this.nodeCount - 1];

    // Smoothly track raw cursor target cleanly outside the Verlet substep loop
    if (this.isDragging) {
      const followAlpha = 1 - Math.exp(-20 * safeDt);
      this.prevSmoothPos.copy(this.dragSmoothPos);
      this.dragSmoothPos.lerp(this.dragRawPos, followAlpha);
      if (safeDt > 0.0001) {
        this.dragVelocity
          .subVectors(this.dragSmoothPos, this.prevSmoothPos)
          .divideScalar(safeDt);
      }
    }

    for (let s = 0; s < subSteps; s++) {
      // 1) Verlet step for interior nodes (and tip when free)
      const endIdx = this.isDragging ? this.nodeCount - 1 : this.nodeCount;
      for (let i = 1; i < endIdx; i++) {
        const n = this.nodes[i];
        const vx = THREE.MathUtils.clamp((n.pos.x - n.prev.x) * damping, -0.075, 0.075);
        const vy = THREE.MathUtils.clamp((n.pos.y - n.prev.y) * damping, -0.075, 0.075);
        const vz = THREE.MathUtils.clamp((n.pos.z - n.prev.z) * damping, -0.055, 0.055);

        n.prev.copy(n.pos);

        const massWeight = i === this.nodeCount - 1 ? 1.4 : 1.0;
        const gentleDrift =
          !this.reduceMotion && !this.isDragging
            ? Math.sin(this.elapsed * 1.1 + i * 0.25) * 0.14
            : 0;

        n.pos.x += vx + gentleDrift * subDt * subDt;
        n.pos.y += vy + gravity * massWeight * subDt * subDt;
        n.pos.z += vz - n.pos.z * 2.6 * subDt * subDt;
      }

      // When dragged, smoothly pin tip to damped cursor follower -> ZERO constraint fighting / jitter!
      if (this.isDragging) {
        tip.pos.copy(this.dragSmoothPos);
        tip.prev.copy(this.dragSmoothPos);
      }

      // 2) Constraint relaxation (inextensible woven nylon + cloth bending stiffness)
      const iterations = 10;
      for (let iter = 0; iter < iterations; iter++) {
        this.nodes[0].pos.set(0, this.anchorY, 0);
        if (this.isDragging) {
          tip.pos.copy(this.dragSmoothPos);
        }

        for (let i = 0; i < this.nodeCount - 1; i++) {
          const a = this.nodes[i];
          const b = this.nodes[i + 1];
          const bPinned = this.isDragging && i + 1 === this.nodeCount - 1;

          const dx = b.pos.x - a.pos.x;
          const dy = b.pos.y - a.pos.y;
          const dz = b.pos.z - a.pos.z;
          const dist = Math.hypot(dx, dy, dz) || 0.0001;
          const diff = (dist - this.segLen) / dist;

          if (a.pinned && !bPinned) {
            b.pos.x -= dx * diff;
            b.pos.y -= dy * diff;
            b.pos.z -= dz * diff;
          } else if (bPinned && !a.pinned) {
            a.pos.x += dx * diff;
            a.pos.y += dy * diff;
            a.pos.z += dz * diff;
          } else if (!a.pinned && !bPinned) {
            const wA = i === this.nodeCount - 2 ? 0.62 : 0.5;
            const wB = 1 - wA;
            a.pos.x += dx * diff * wA;
            a.pos.y += dy * diff * wA;
            a.pos.z += dz * diff * wA;
            b.pos.x -= dx * diff * wB;
            b.pos.y -= dy * diff * wB;
            b.pos.z -= dz * diff * wB;
          }
        }

        // Woven nylon fabric bending smoothness
        const bendStiff = 0.09;
        for (let i = 1; i < this.nodeCount - 1; i++) {
          const prevN = this.nodes[i - 1];
          const midN = this.nodes[i];
          const nextN = this.nodes[i + 1];
          midN.pos.x += ((prevN.pos.x + nextN.pos.x) * 0.5 - midN.pos.x) * bendStiff;
          midN.pos.y += ((prevN.pos.y + nextN.pos.y) * 0.5 - midN.pos.y) * bendStiff;
          midN.pos.z += ((prevN.pos.z + nextN.pos.z) * 0.5 - midN.pos.z) * bendStiff;
        }
      }
    }

    // 3) Smooth low-pass filtered strap tangent for buttery pendulum roll (never spikes!)
    const tipPrev = this.nodes[this.nodeCount - 2].pos;
    const rawDirX = tip.pos.x - tipPrev.x;
    const rawDirY = Math.min(-0.04, tip.pos.y - tipPrev.y);
    const rawDirZ = tip.pos.z - tipPrev.z;
    const dirAlpha = 1 - Math.exp(-14 * safeDt);
    this.smoothStrapDir.x += (rawDirX - this.smoothStrapDir.x) * dirAlpha;
    this.smoothStrapDir.y += (rawDirY - this.smoothStrapDir.y) * dirAlpha;
    this.smoothStrapDir.z += (rawDirZ - this.smoothStrapDir.z) * dirAlpha;

    const targetRoll = THREE.MathUtils.clamp(
      Math.atan2(this.smoothStrapDir.x, -this.smoothStrapDir.y) * 0.82,
      -0.68,
      0.68
    );
    const rollAcc = (targetRoll - this.roll) * 34 - this.rollVel * 11.2;
    this.rollVel += rollAcc * safeDt;
    this.roll += this.rollVel * safeDt;

    // 4) Critically damped 4-way Pitch & Yaw Springs (silky during drag AND on release!)
    if (this.isDragging) {
      const dragK = 56;
      const dragD = 15.0; // Critically damped -> zero overshoot tremor while held!
      const yawAcc = (this.yawTarget - this.yaw) * dragK - this.yawVel * dragD;
      this.yawVel += yawAcc * safeDt;
      this.yaw += this.yawVel * safeDt;

      const pitchAcc = (this.pitchTarget - this.pitch) * dragK - this.pitchVel * dragD;
      this.pitchVel += pitchAcc * safeDt;
      this.pitch += this.pitchVel * safeDt;
    } else {
      const yawIdle = this.reduceMotion ? 0 : Math.sin(this.elapsed * 0.82) * 0.085;
      const yawAcc = (this.yawTarget + yawIdle - this.yaw) * 24 - this.yawVel * 6.4;
      this.yawVel += yawAcc * safeDt;
      this.yaw += this.yawVel * safeDt;

      const pendPitch = THREE.MathUtils.clamp(
        Math.atan2(this.smoothStrapDir.z, -this.smoothStrapDir.y) * 0.5,
        -0.45,
        0.45
      );
      const pitchIdle = this.reduceMotion ? 0 : Math.cos(this.elapsed * 0.7) * 0.035;
      const pitchAcc = (this.pitchTarget + pendPitch + pitchIdle - this.pitch) * 22 - this.pitchVel * 6.2;
      this.pitchVel += pitchAcc * safeDt;
      this.pitch += this.pitchVel * safeDt;
    }

    this.syncCardTransform();
    this.updateRibbonMesh();
  }

  syncCardTransform() {
    const tip = this.nodes[this.nodeCount - 1].pos;
    this.cardPivot.position.copy(tip);
    this.cardPivot.rotation.set(this.pitch, this.yaw, this.roll, 'YXZ');
  }

  updateRibbonMesh() {
    for (let i = 0; i < this.nodeCount; i++) {
      this._curvePts[i].copy(this.nodes[i].pos);
    }
    const curve = new THREE.CatmullRomCurve3(this._curvePts);
    const posAttr = this.ribbonGeo.attributes.position;

    // Continuous smooth C-infinity bounded twist — ZERO ±180° branch-cut snap EVER!
    const smoothTwist = Math.sin(this.yaw) * 0.62 + Math.sin(this.yaw * 0.5) * 0.25;

    for (let i = 0; i <= this.ribbonSegs; i++) {
      const t = i / this.ribbonSegs;
      curve.getPoint(t, this._p);
      curve.getTangent(t, this._tan).normalize();

      const angle = smoothTwist * Math.pow(t, 1.3);
      this._fwd.set(Math.sin(angle), 0, Math.cos(angle));
      this._side.crossVectors(this._tan, this._fwd);
      if (this._side.lengthSq() < 0.0001) {
        this._side.set(1, 0, 0);
      } else {
        this._side.normalize();
      }

      const hw = this.ribbonHalfWidth;
      const idx = i * 2;
      posAttr.setXYZ(
        idx,
        this._p.x - this._side.x * hw,
        this._p.y - this._side.y * hw,
        this._p.z - this._side.z * hw
      );
      posAttr.setXYZ(
        idx + 1,
        this._p.x + this._side.x * hw,
        this._p.y + this._side.y * hw,
        this._p.z + this._side.z * hw
      );
    }

    posAttr.needsUpdate = true;
    this.ribbonGeo.computeVertexNormals();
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
    this.elapsed += dt;

    this.stepPhysics(dt);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    if (this.pendingSwapTimer) clearTimeout(this.pendingSwapTimer);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    if (this.observer) this.observer.disconnect();
    this.ribbonGeo.dispose();
    this.memberTextures.forEach((t) => {
      t.front.dispose();
      t.back.dispose();
    });
    this.frontCardMat.dispose();
    this.backCardMat.dispose();
    this.materials.disposables.forEach((d) => d.dispose());
    this.materials.lanyard.dispose();
    this.materials.metalDark.dispose();
    this.materials.metalClasp.dispose();
    this.materials.glass.dispose();
    if (this.envRT) this.envRT.dispose();
    this.renderer.dispose();
  }
}
