import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const smooth = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const easeOutCubic = (t) => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
};

const easeOutBack = (t) => {
  const x = clamp01(t);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const lerp = (a, b, t) => a + (b - a) * t;

const sampleKeyframes = (keys, p) => {
  const t = clamp01(p);
  if (t <= keys[0].p) return keys[0];
  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b.p) {
      const local = smooth(a.p, b.p, t);
      return {
        theta: lerp(a.theta, b.theta, local),
        phi: lerp(a.phi, b.phi, local),
        dist: lerp(a.dist, b.dist, local),
        targetY: lerp(a.targetY, b.targetY, local),
      };
    }
  }
  return keys[keys.length - 1];
};

const CAMERA_KEYS = [
  { p: 0.0, theta: 0.62, phi: 1.12, dist: 24.8, targetY: 2.85 },
  { p: 0.28, theta: -0.32, phi: 1.18, dist: 24.6, targetY: 3.1 },
  { p: 0.56, theta: 0.68, phi: 1.24, dist: 23.4, targetY: 3.25 },
  { p: 0.82, theta: 0.44, phi: 1.27, dist: 22.6, targetY: 3.25 },
  { p: 1.0, theta: 0.34, phi: 1.28, dist: 22.0, targetY: 3.2 },
];

/**
 * Generates seamless procedural canvas textures so the 3D house has genuine
 * architectural surface detail (plaster, stone cladding, pavers, wood, grass)
 * with zero external image downloads.
 */
function makeCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createTextures() {
  const plaster = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f3f0e8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const a = Math.random() * 0.045;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(110,102,88,${a})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }, 2, 2);

  const stone = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7f7a70';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rowH = h / rows;
    const tones = ['#969085', '#8c867b', '#a29c91', '#857f75', '#9a948a'];
    for (let r = 0; r < rows; r += 1) {
      let x = (r % 2) * -32;
      while (x < w) {
        const bw = 42 + Math.floor(Math.random() * 44);
        ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
        ctx.fillRect(x + 2, r * rowH + 2, bw - 3, rowH - 3);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(x + 2, r * rowH + 2, bw - 3, 4);
        x += bw;
      }
    }
  }, 2, 2);

  const clay = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9c6e52';
    ctx.fillRect(0, 0, w, h);
    const rows = 10;
    const rowH = h / rows;
    const tones = ['#ad6b48', '#b87650', '#9f6142', '#b2704c', '#a66846'];
    for (let r = 0; r < rows; r += 1) {
      let x = (r % 2) * -28;
      while (x < w) {
        const bw = 56;
        ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
        ctx.fillRect(x + 2, r * rowH + 2, bw - 3, rowH - 3);
        x += bw;
      }
    }
  }, 1.5, 2.5);

  const wood = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b5c38';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const shade = Math.sin(y * 0.19) * 10 + (Math.random() - 0.5) * 14;
      ctx.fillStyle = `rgb(${139 + shade}, ${92 + shade * 0.7}, ${56 + shade * 0.5})`;
      ctx.fillRect(0, y, w, 2);
    }
  }, 1, 2);

  const pavers = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#beb7aa';
    ctx.fillRect(0, 0, w, h);
    const cols = 4;
    const rows = 6;
    const cw = w / cols;
    const rh = h / rows;
    const tones = ['#d9d2c5', '#d0c8b9', '#dfd9cd', '#c9c1b2'];
    for (let r = 0; r < rows; r += 1) {
      const offset = (r % 2) * (cw / 2);
      for (let c = -1; c <= cols; c += 1) {
        ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
        ctx.fillRect(c * cw + offset + 3, r * rh + 3, cw - 6, rh - 6);
      }
    }
  }, 2, 3);

  const grass = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7e9368';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const tones = ['#6e8558', '#879c70', '#778d61', '#90a477', '#677d52'];
      ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
      ctx.fillRect(x, y, 2, 3);
    }
  }, 4, 4);

  const sandyPlot = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8b698';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const tones = ['#bfaa89', '#d2c2a7', '#b59f7e', '#d8c9b0', '#c4b192'];
      ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
      ctx.fillRect(x, y, 2, 2);
    }
  }, 3, 3);

  return { plaster, stone, clay, wood, pavers, grass, sandyPlot };
}

/**
 * Scroll-driven 3D architectural residence built purely with Three.js:
 * - Transparent canvas so giant stage typography sits cleanly behind the house
 * - 4 construction stages driven smoothly by progressRef (0 → 1) with zero React re-renders
 * - Horizontal drag-to-rotate with native touch-action: pan-y (never fights vertical scroll)
 * - Caps DPR (2 desktop / 1.5 small screens) and pauses render loop when off-screen
 */
export default function House3D({ progressRef, reducedMotion = false }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const textures = createTextures();

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 140);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const getMaxDpr = () => (window.innerWidth < 768 ? 1.5 : 2);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    // Image-based reflections for crisp glass, metal & wood
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.58;

    // ── Architectural lighting ──────────────────────────────
    const hemi = new THREE.HemisphereLight(0xfafcff, 0xc4b8a4, 1.05);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 2.55);
    sun.position.set(11, 15, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -12;
    sun.shadow.camera.right = 12;
    sun.shadow.camera.top = 12;
    sun.shadow.camera.bottom = -12;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 42;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0xd4e6f5, 0.85);
    rim.position.set(-10, 8, -10);
    scene.add(rim);

    // Warm recessed porch glow (ramps up at Stage 4 handover)
    const porchLight = new THREE.PointLight(0xffcf82, 0, 7, 2);
    porchLight.position.set(-0.3, 2.32, 2.85);
    scene.add(porchLight);

    // ── PBR Materials ───────────────────────────────────────
    const mat = {
      wall: new THREE.MeshStandardMaterial({
        map: textures.plaster,
        bumpMap: textures.plaster,
        bumpScale: 0.015,
        roughness: 0.88,
      }),
      wallWarm: new THREE.MeshStandardMaterial({
        map: textures.plaster,
        color: 0xeae2d3,
        bumpMap: textures.plaster,
        bumpScale: 0.015,
        roughness: 0.88,
      }),
      stone: new THREE.MeshStandardMaterial({
        map: textures.stone,
        bumpMap: textures.stone,
        bumpScale: 0.035,
        roughness: 0.92,
      }),
      clay: new THREE.MeshStandardMaterial({
        map: textures.clay,
        bumpMap: textures.clay,
        bumpScale: 0.028,
        roughness: 0.84,
      }),
      wood: new THREE.MeshStandardMaterial({
        map: textures.wood,
        bumpMap: textures.wood,
        bumpScale: 0.02,
        roughness: 0.62,
      }),
      pine: new THREE.MeshStandardMaterial({ color: 0x1e3a34, roughness: 0.45, metalness: 0.1 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: 0x262a29, roughness: 0.35, metalness: 0.68 }),
      slab: new THREE.MeshStandardMaterial({ color: 0x454947, roughness: 0.78 }),
      rcc: new THREE.MeshStandardMaterial({ color: 0x8f8e88, roughness: 0.88 }),
      coping: new THREE.MeshStandardMaterial({ color: 0xd8d3c9, roughness: 0.82 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xc29352, roughness: 0.28, metalness: 0.86 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x9ab3bd,
        metalness: 0.08,
        roughness: 0.08,
        transmission: 0.35,
        transparent: true,
        opacity: 0.8,
        reflectivity: 0.9,
      }),
      glassRail: new THREE.MeshPhysicalMaterial({
        color: 0xdbe8ec,
        metalness: 0.0,
        roughness: 0.05,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      }),
      interiorWarm: new THREE.MeshStandardMaterial({
        color: 0xf4dfbd,
        emissive: 0xe8ae54,
        emissiveIntensity: 0.08,
        roughness: 0.9,
      }),
      bulb: new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0xffd073,
        emissiveIntensity: 0.1,
      }),
      paver: new THREE.MeshStandardMaterial({
        map: textures.pavers,
        bumpMap: textures.pavers,
        bumpScale: 0.025,
        roughness: 0.92,
      }),
      sandyPlot: new THREE.MeshStandardMaterial({
        map: textures.sandyPlot,
        roughness: 0.98,
      }),
      grass: new THREE.MeshStandardMaterial({
        map: textures.grass,
        roughness: 0.98,
        transparent: true,
        opacity: 0,
      }),
      earth: new THREE.MeshStandardMaterial({ color: 0x7a6956, roughness: 1 }),
      bark: new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.94 }),
      leaf1: new THREE.MeshStandardMaterial({ color: 0x3b633d, roughness: 0.86 }),
      leaf2: new THREE.MeshStandardMaterial({ color: 0x4f7a4b, roughness: 0.84 }),
      leaf3: new THREE.MeshStandardMaterial({ color: 0x628c59, roughness: 0.85 }),
      solarPanel: new THREE.MeshStandardMaterial({ color: 0x1e2c3d, roughness: 0.22, metalness: 0.65 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xc8cccb, roughness: 0.25, metalness: 0.85 }),
      craneAccent: new THREE.MeshStandardMaterial({ color: 0xd47128, roughness: 0.45, metalness: 0.25 }),
      craneSteel: new THREE.MeshStandardMaterial({ color: 0x4f5654, roughness: 0.48, metalness: 0.62 }),
      vasthuLine: new THREE.LineBasicMaterial({
        color: 0xb86424,
        transparent: true,
        opacity: 0.65,
      }),
      scaffoldLine: new THREE.MeshStandardMaterial({
        color: 0x7b867d,
        roughness: 0.45,
        metalness: 0.6,
        transparent: true,
        opacity: 0.9,
      }),
    };

    const root = new THREE.Group();
    scene.add(root);

    const addBox = (w, h, d, material, x, y, z, parent = root, ry = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      m.position.set(x, y, z);
      if (ry) m.rotation.y = ry;
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    const makeWindow = (w, h, x, y, z, ry = 0) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      const back = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), mat.interiorWarm);
      back.position.z = -0.05;
      g.add(back);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), mat.glass);
      pane.position.z = 0.015;
      g.add(pane);
      const f = 0.07;
      addBox(w, f, 0.14, mat.darkMetal, 0, h / 2 - f / 2, -0.02, g);
      addBox(w, f, 0.14, mat.darkMetal, 0, -h / 2 + f / 2, -0.02, g);
      addBox(f, h, 0.14, mat.darkMetal, -w / 2 + f / 2, 0, -0.02, g);
      addBox(f, h, 0.14, mat.darkMetal, w / 2 - f / 2, 0, -0.02, g);
      addBox(0.04, h - f * 2, 0.09, mat.darkMetal, 0, 0, 0, g);
      addBox(w + 0.14, 0.06, 0.22, mat.coping, 0, -h / 2 - 0.03, 0.05, g);
      return g;
    };

    // ════════════════════════════════════════════════════════
    // STAGE 1: FOUNDATION (plot, plinth, steps, Vasthu grid)
    // ════════════════════════════════════════════════════════
    const siteBase = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.8, 0.36, 48), mat.coping);
    siteBase.position.y = -0.18;
    siteBase.receiveShadow = true;
    root.add(siteBase);

    const plotEarth = new THREE.Mesh(new THREE.CircleGeometry(9.42, 48), mat.sandyPlot);
    plotEarth.rotation.x = -Math.PI / 2;
    plotEarth.position.y = 0.006;
    plotEarth.receiveShadow = true;
    root.add(plotEarth);

    const lawn = new THREE.Mesh(new THREE.CircleGeometry(9.46, 48), mat.grass);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = 0.015;
    lawn.receiveShadow = true;
    root.add(lawn);

    // Subtle Vasthu plot layout lines (visible on Stage 1, fades as compound finishes)
    const vasthuLines = new THREE.Group();
    const gridPts = [];
    const gx0 = -3.85;
    const gx1 = 3.35;
    const gz0 = -3.0;
    const gz1 = 3.0;
    const gy = 0.03;
    const pushSeg = (x1, z1, x2, z2) => {
      gridPts.push(new THREE.Vector3(x1, gy, z1), new THREE.Vector3(x2, gy, z2));
    };
    pushSeg(gx0, gz0, gx1, gz0);
    pushSeg(gx1, gz0, gx1, gz1);
    pushSeg(gx1, gz1, gx0, gz1);
    pushSeg(gx0, gz1, gx0, gz0);
    // Vasthu 3x3 division lines
    for (let i = 1; i <= 2; i += 1) {
      const ix = lerp(gx0, gx1, i / 3);
      const iz = lerp(gz0, gz1, i / 3);
      pushSeg(ix, gz0, ix, gz1);
      pushSeg(gx0, iz, gx1, iz);
    }
    const vasthuGeo = new THREE.BufferGeometry().setFromPoints(gridPts);
    vasthuLines.add(new THREE.LineSegments(vasthuGeo, mat.vasthuLine));
    // Corner stake pegs
    [[gx0, gz0], [gx1, gz0], [gx1, gz1], [gx0, gz1]].forEach(([px, pz]) => {
      addBox(0.11, 0.34, 0.11, mat.craneAccent, px, 0.17, pz, vasthuLines);
    });
    root.add(vasthuLines);

    // Rising plinth & entry steps
    const plinthGroup = new THREE.Group();
    addBox(6.6, 0.44, 5.4, mat.stone, -0.25, 0.22, 0, plinthGroup);
    addBox(2.1, 0.14, 0.5, mat.coping, -0.35, 0.07, 3.15, plinthGroup);
    addBox(2.1, 0.28, 0.45, mat.coping, -0.35, 0.14, 2.82, plinthGroup);
    // Subtle RCC foundation grade beam pads visible on Stage 1
    [[-3.05, -2.2], [-0.25, -2.2], [2.55, -2.2], [-3.05, 2.2], [2.55, 2.2]].forEach(([cx, cz]) => {
      addBox(0.54, 0.12, 0.54, mat.rcc, cx, 0.48, cz, plinthGroup);
    });
    root.add(plinthGroup);

    // ════════════════════════════════════════════════════════
    // STAGE 2: STRUCTURE (RCC columns, walls, slabs, crane)
    // ════════════════════════════════════════════════════════
    // Ground floor RCC structural columns (anchored at plinth top y = 0.44)
    const gfColsGroup = new THREE.Group();
    gfColsGroup.position.y = 0.44;
    [
      [-3.12, -2.22], [-0.25, -2.22], [2.62, -2.22],
      [-3.12, 2.22], [-0.25, 2.22], [2.62, 2.22],
    ].forEach(([cx, cz]) => {
      addBox(0.28, 2.4, 0.28, mat.rcc, cx, 1.2, cz, gfColsGroup);
    });
    // Side carport steel columns
    addBox(0.14, 2.36, 0.14, mat.darkMetal, 5.0, 1.18, 2.35, gfColsGroup);
    addBox(0.14, 2.36, 0.14, mat.darkMetal, 5.0, 1.18, -1.55, gfColsGroup);
    root.add(gfColsGroup);

    // Ground floor walls (anchored at y = 0.44)
    const gfWallsGroup = new THREE.Group();
    gfWallsGroup.position.y = 0.44;
    addBox(6.0, 2.35, 4.7, mat.wallWarm, -0.25, 1.175, 0, gfWallsGroup);
    addBox(1.9, 2.35, 0.16, mat.stone, 1.78, 1.175, 2.41, gfWallsGroup);
    root.add(gfWallsGroup);

    // Mid-floor slab + side carport canopy
    const midSlabGroup = new THREE.Group();
    addBox(6.8, 0.26, 5.5, mat.slab, -0.2, 2.91, 0.1, midSlabGroup);
    addBox(2.7, 0.16, 4.4, mat.slab, 3.85, 2.75, 0.4, midSlabGroup);
    root.add(midSlabGroup);

    // First floor RCC columns (anchored at mid-slab top y = 3.04)
    const ffColsGroup = new THREE.Group();
    ffColsGroup.position.y = 3.04;
    [
      [-3.22, -2.2], [-0.45, -2.2], [2.32, -2.2],
      [-3.22, 2.1], [-0.45, 2.1], [2.32, 2.1],
    ].forEach(([cx, cz]) => {
      addBox(0.26, 2.32, 0.26, mat.rcc, cx, 1.16, cz, ffColsGroup);
    });
    root.add(ffColsGroup);

    // First floor walls (anchored at y = 3.04)
    const ffWallsGroup = new THREE.Group();
    ffWallsGroup.position.y = 3.04;
    addBox(5.8, 2.3, 4.6, mat.wall, -0.45, 1.15, -0.05, ffWallsGroup);
    root.add(ffWallsGroup);

    // Clean architectural tower crane (appears during Stage 2, retracts in Stage 3)
    const craneGroup = new THREE.Group();
    craneGroup.position.set(-5.1, 0, -3.2);
    // Pad & mast
    addBox(1.4, 0.22, 1.4, mat.rcc, 0, 0.11, 0, craneGroup);
    [[-0.22, -0.22], [0.22, -0.22], [0.22, 0.22], [-0.22, 0.22]].forEach(([mx, mz]) => {
      addBox(0.08, 9.2, 0.08, mat.craneSteel, mx, 4.7, mz, craneGroup);
    });
    for (let y = 1.0; y <= 8.8; y += 1.3) {
      addBox(0.52, 0.06, 0.52, mat.craneSteel, 0, y, 0, craneGroup);
    }
    const craneJib = new THREE.Group();
    craneJib.position.y = 9.3;
    // Cab
    addBox(0.66, 0.62, 0.66, mat.craneAccent, 0, -0.1, 0, craneJib);
    // Long boom + counter jib
    addBox(7.2, 0.24, 0.34, mat.craneSteel, 2.3, 0.24, 0, craneJib);
    addBox(0.7, 0.45, 0.46, mat.rcc, -1.55, 0.22, 0, craneJib);
    addBox(0.18, 1.1, 0.18, mat.craneAccent, 0, 0.85, 0, craneJib);
    // Hanging hoist cable + block
    addBox(0.03, 2.2, 0.03, mat.darkMetal, 4.6, -0.95, 0, craneJib);
    addBox(0.32, 0.2, 0.24, mat.craneAccent, 4.6, -2.1, 0, craneJib);
    craneGroup.add(craneJib);
    root.add(craneGroup);

    // Subtle steel scaffolding accents along front-left edge during Stage 2
    const scaffoldGroup = new THREE.Group();
    [-3.75, -2.0, -0.25].forEach((sx) => {
      addBox(0.05, 5.4, 0.05, mat.scaffoldLine, sx, 2.7, 2.88, scaffoldGroup);
    });
    [1.6, 3.3, 4.9].forEach((sy) => {
      addBox(3.65, 0.05, 0.05, mat.scaffoldLine, -2.0, sy, 2.88, scaffoldGroup);
    });
    root.add(scaffoldGroup);

    // ════════════════════════════════════════════════════════
    // STAGE 3: ELEVATION (roof, fins, windows, balcony, gate)
    // ════════════════════════════════════════════════════════
    const roofGroup = new THREE.Group();
    addBox(6.55, 0.26, 5.45, mat.slab, -0.35, 5.47, 0.05, roofGroup);
    addBox(6.4, 0.56, 0.18, mat.wall, -0.35, 5.88, 2.66, roofGroup);
    addBox(6.4, 0.56, 0.18, mat.wall, -0.35, 5.88, -2.56, roofGroup);
    addBox(0.18, 0.56, 5.4, mat.wall, -3.46, 5.88, 0.05, roofGroup);
    addBox(0.18, 0.56, 5.4, mat.wall, 2.76, 5.88, 0.05, roofGroup);
    addBox(6.52, 0.06, 0.26, mat.coping, -0.35, 6.18, 2.66, roofGroup);
    addBox(6.52, 0.06, 0.26, mat.coping, -0.35, 6.18, -2.56, roofGroup);
    addBox(0.26, 0.06, 5.5, mat.coping, -3.46, 6.18, 0.05, roofGroup);
    addBox(0.26, 0.06, 5.5, mat.coping, 2.76, 6.18, 0.05, roofGroup);
    // Terrace staircase room + terracotta roof overhang
    addBox(3.15, 1.8, 2.9, mat.wallWarm, -1.45, 6.5, -0.65, roofGroup);
    addBox(3.75, 0.2, 3.5, mat.clay, -1.45, 7.5, -0.65, roofGroup);
    addBox(0.95, 1.8, 0.1, mat.pine, -0.05, 6.45, 0.82, roofGroup);
    // Terrace teak pergola
    for (let i = 0; i < 8; i += 1) {
      addBox(0.1, 0.12, 2.7, mat.wood, 0.35 + i * 0.32, 6.72, 1.05, roofGroup);
    }
    addBox(2.55, 0.14, 0.12, mat.darkMetal, 1.48, 6.62, 2.25, roofGroup);
    addBox(2.55, 0.14, 0.12, mat.darkMetal, 1.48, 6.62, -0.15, roofGroup);
    addBox(0.12, 1.15, 0.12, mat.darkMetal, 2.65, 6.08, 2.25, roofGroup);
    addBox(0.12, 1.15, 0.12, mat.darkMetal, 2.65, 6.08, -0.15, roofGroup);
    // Rooftop solar water heater
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.15, 16), mat.steel);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(1.4, 6.15, -1.45);
    tank.castShadow = true;
    roofGroup.add(tank);
    const panel = addBox(1.2, 0.06, 0.85, mat.solarPanel, 1.4, 5.9, -0.9, roofGroup);
    panel.rotation.x = 0.42;
    root.add(roofGroup);

    // Front terracotta fins, porch canopy & teak louvers
    const finsGroup = new THREE.Group();
    addBox(2.3, 0.18, 1.35, mat.clay, -0.35, 2.92, 2.85, finsGroup);
    [-0.95, 0.25].forEach((lx) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), mat.bulb);
      b.position.set(lx, 2.82, 2.95);
      finsGroup.add(b);
    });
    addBox(0.55, 5.15, 0.48, mat.clay, 2.55, 3.0, 2.25, finsGroup);
    addBox(0.5, 5.15, 0.45, mat.clay, -3.28, 3.0, 2.2, finsGroup);
    for (let i = 0; i < 7; i += 1) {
      addBox(0.07, 2.3, 0.24, mat.wood, 1.55 + i * 0.14, 4.19, 2.32, finsGroup);
    }
    root.add(finsGroup);

    // Recessed windows on all four sides
    const windows = [
      // Front
      makeWindow(1.38, 1.32, -1.98, 1.65, 2.4),
      makeWindow(1.05, 1.25, 1.78, 1.68, 2.52),
      makeWindow(1.5, 1.38, -2.05, 4.25, 2.3),
      makeWindow(1.32, 1.38, -0.15, 4.25, 2.3),
      makeWindow(0.92, 0.85, -1.45, 6.55, 0.84),
      // Right side
      makeWindow(1.25, 1.25, 2.78, 1.68, -0.65, Math.PI / 2),
      makeWindow(1.35, 1.35, 2.48, 4.25, 0.2, Math.PI / 2),
      // Left side
      makeWindow(1.3, 1.28, -3.28, 1.68, -0.45, -Math.PI / 2),
      makeWindow(1.3, 1.35, -3.38, 4.25, 0.1, -Math.PI / 2),
      // Rear
      makeWindow(1.35, 1.28, -1.55, 1.68, -2.38, Math.PI),
      makeWindow(1.15, 1.28, 1.05, 1.68, -2.38, Math.PI),
      makeWindow(1.4, 1.35, -1.45, 4.25, -2.38, Math.PI),
      makeWindow(1.1, 1.2, 0.95, 4.25, -2.38, Math.PI),
    ];
    windows.forEach((w) => root.add(w));

    // Balcony deck & tempered glass railing
    const balconyGroup = new THREE.Group();
    addBox(4.45, 0.2, 1.35, mat.coping, -1.02, 3.08, 2.9, balconyGroup);
    const railGlass = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.86, 0.04), mat.glassRail);
    railGlass.position.set(-1.02, 3.61, 3.52);
    balconyGroup.add(railGlass);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.86, 1.24), mat.glassRail);
    railL.position.set(-3.16, 3.61, 2.9);
    balconyGroup.add(railL);
    addBox(4.38, 0.05, 0.07, mat.darkMetal, -1.02, 4.05, 3.52, balconyGroup);
    addBox(0.07, 0.05, 1.3, mat.darkMetal, -3.16, 4.05, 2.9, balconyGroup);
    [-3.16, -2.08, -1.0, 0.08, 1.14].forEach((px) => {
      addBox(0.05, 0.9, 0.05, mat.darkMetal, px, 3.61, 3.52, balconyGroup);
    });
    root.add(balconyGroup);

    // Compound wall, pillars, gate, walkway & driveway
    const compoundGroup = new THREE.Group();
    addBox(1.8, 0.04, 5.2, mat.paver, -0.35, 0.025, 4.9, compoundGroup);
    addBox(2.8, 0.04, 5.5, mat.paver, 3.0, 0.025, 4.2, compoundGroup);
    addBox(3.5, 1.05, 0.2, mat.wall, -3.7, 0.53, 6.6, compoundGroup);
    addBox(1.2, 1.05, 0.2, mat.wall, 5.1, 0.53, 6.6, compoundGroup);
    addBox(3.58, 0.08, 0.28, mat.coping, -3.7, 1.08, 6.6, compoundGroup);
    addBox(1.28, 0.08, 0.28, mat.coping, 5.1, 1.08, 6.6, compoundGroup);
    [[-5.5, 6.6], [-1.9, 6.6], [1.45, 6.6], [4.55, 6.6], [5.7, 6.6]].forEach(([px, pz]) => {
      addBox(0.38, 1.32, 0.38, mat.stone, px, 0.66, pz, compoundGroup);
      addBox(0.46, 0.08, 0.46, mat.coping, px, 1.36, pz, compoundGroup);
      addBox(0.18, 0.07, 0.18, mat.bulb, px, 1.43, pz, compoundGroup);
    });
    addBox(2.8, 1.12, 0.06, mat.darkMetal, 3.0, 0.6, 6.6, compoundGroup);
    for (let i = 0; i < 8; i += 1) {
      addBox(2.65, 0.08, 0.09, mat.wood, 3.0, 0.18 + i * 0.125, 6.6, compoundGroup);
    }
    addBox(1.2, 1.12, 0.07, mat.pine, -0.35, 0.6, 6.6, compoundGroup);
    root.add(compoundGroup);

    // ════════════════════════════════════════════════════════
    // STAGE 4: HANDOVER (door, glowing lights, trees & garden)
    // ════════════════════════════════════════════════════════
    const doorGroup = new THREE.Group();
    addBox(1.22, 2.08, 0.14, mat.wood, -0.35, 1.48, 2.42, doorGroup);
    addBox(0.06, 0.58, 0.06, mat.brass, -0.14, 1.46, 2.52, doorGroup);
    addBox(0.06, 0.58, 0.06, mat.brass, -0.56, 1.46, 2.52, doorGroup);
    addBox(1.38, 0.08, 0.2, mat.darkMetal, -0.35, 2.56, 2.43, doorGroup);
    root.add(doorGroup);

    const leafMats = [mat.leaf1, mat.leaf2, mat.leaf3];
    const makeTree = (x, z, targetScale = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.userData.targetScale = targetScale;

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.17, 1.85, 10), mat.bark);
      trunk.position.y = 0.92;
      trunk.castShadow = true;
      g.add(trunk);

      [[-0.3, 1.55, 0.2, 0.48], [0.35, 1.65, -0.2, -0.44]].forEach(([bx, by, bz, rz]) => {
        const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.95, 7), mat.bark);
        limb.position.set(bx, by, bz);
        limb.rotation.z = rz;
        limb.castShadow = true;
        g.add(limb);
      });

      const clusters = [
        [0, 2.35, 0, 0.72],
        [-0.58, 2.1, 0.26, 0.56],
        [0.62, 2.18, -0.18, 0.58],
        [-0.22, 2.12, -0.52, 0.52],
        [0.24, 2.08, 0.54, 0.5],
        [-0.32, 2.75, -0.1, 0.5],
        [0.34, 2.68, 0.2, 0.48],
        [0.0, 2.95, 0.05, 0.42],
        [-0.78, 1.92, -0.12, 0.42],
        [0.75, 1.95, 0.3, 0.4],
      ];
      clusters.forEach(([cx, cy, cz, r], idx) => {
        const geo = new THREE.DodecahedronGeometry(r, 1);
        const s = new THREE.Mesh(geo, leafMats[idx % leafMats.length]);
        s.position.set(cx, cy, cz);
        s.scale.set(1.08, 0.86, 1.04);
        s.rotation.set(idx * 0.6, idx * 1.1, 0);
        s.castShadow = true;
        s.receiveShadow = true;
        g.add(s);
      });
      return g;
    };

    const trees = [
      makeTree(-5.9, 3.0, 1.18),
      makeTree(6.2, 1.2, 1.05),
      makeTree(5.4, -4.4, 1.28),
      makeTree(-5.6, -4.0, 1.0),
    ];
    trees.forEach((tr) => root.add(tr));

    const gardenGroup = new THREE.Group();
    addBox(3.4, 0.05, 0.9, mat.earth, -2.9, 0.025, 5.7, gardenGroup);
    const shrubs = [];
    [
      [-4.1, 5.7, 0.38], [-3.2, 5.65, 0.44], [-2.2, 5.72, 0.36],
      [-4.2, 1.6, 0.42], [-4.15, -0.6, 0.38], [5.4, -1.2, 0.4],
      [-2.5, 3.45, 0.3], [-1.75, 3.45, 0.26],
    ].forEach(([sx, sz, r], i) => {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMats[i % leafMats.length]);
      bush.position.set(sx, r * 0.58, sz);
      bush.scale.set(1.2, 0.72, 1.1);
      bush.castShadow = true;
      bush.receiveShadow = true;
      bush.userData.baseScale = [1.2, 0.72, 1.1];
      gardenGroup.add(bush);
      shrubs.push(bush);
    });
    const planters = [];
    [-2.4, 0.4].forEach((px) => {
      const pg = new THREE.Group();
      addBox(0.95, 0.28, 0.34, mat.coping, px, 3.32, 3.32, pg);
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), mat.leaf2);
      plant.position.set(px - 0.18, 3.6, 3.32);
      plant.scale.set(1.2, 0.78, 0.9);
      pg.add(plant);
      const plant2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 1), mat.leaf1);
      plant2.position.set(px + 0.22, 3.58, 3.32);
      plant2.scale.set(1.1, 0.75, 0.9);
      pg.add(plant2);
      gardenGroup.add(pg);
      planters.push(pg);
    });
    root.add(gardenGroup);

    // ── Apply animation state for progress p (0 → 1) ────────
    const applyStageState = (p, timeSec) => {
      // Stage 1: Foundation
      const plinthT = easeOutCubic(smooth(-0.08, 0.18, p));
      plinthGroup.position.y = lerp(-0.36, 0, plinthT);
      plinthGroup.scale.y = lerp(0.45, 1, plinthT);
      const vasthuVis = (1 - smooth(0.62, 0.78, p));
      mat.vasthuLine.opacity = 0.65 * vasthuVis;
      vasthuLines.visible = vasthuVis > 0.02;

      // Stage 2: Structure
      const gfColT = easeOutCubic(smooth(0.18, 0.30, p));
      gfColsGroup.visible = gfColT > 0.005;
      gfColsGroup.scale.y = Math.max(0.001, gfColT);

      const gfWallT = easeOutCubic(smooth(0.25, 0.36, p));
      gfWallsGroup.visible = gfWallT > 0.005;
      gfWallsGroup.scale.y = Math.max(0.001, gfWallT);

      const midSlabT = easeOutCubic(smooth(0.32, 0.40, p));
      midSlabGroup.visible = midSlabT > 0.005;
      midSlabGroup.position.y = lerp(0.95, 0, midSlabT);
      midSlabGroup.scale.set(lerp(0.92, 1, midSlabT), Math.max(0.001, midSlabT), lerp(0.92, 1, midSlabT));

      const ffColT = easeOutCubic(smooth(0.37, 0.45, p));
      ffColsGroup.visible = ffColT > 0.005;
      ffColsGroup.scale.y = Math.max(0.001, ffColT);

      const ffWallT = easeOutCubic(smooth(0.41, 0.50, p));
      ffWallsGroup.visible = ffWallT > 0.005;
      ffWallsGroup.scale.y = Math.max(0.001, ffWallT);

      // Crane rises in Stage 2, gently rotates, retracts in Stage 3
      const craneIn = easeOutCubic(smooth(0.17, 0.28, p));
      const craneOut = smooth(0.50, 0.62, p);
      const cranePresence = craneIn * (1 - craneOut);
      craneGroup.visible = cranePresence > 0.01;
      craneGroup.scale.y = Math.max(0.001, cranePresence);
      craneJib.rotation.y = lerp(-0.5, 0.45, smooth(0.22, 0.56, p)) + Math.sin(timeSec * 0.4) * 0.04;

      // Subtle scaffolding rises in Stage 2 and drops away in Stage 3
      const scafPresence = easeOutCubic(smooth(0.24, 0.34, p)) * (1 - smooth(0.49, 0.58, p));
      scaffoldGroup.visible = scafPresence > 0.01;
      scaffoldGroup.scale.y = Math.max(0.001, scafPresence);

      // Stage 3: Elevation
      const roofT = easeOutCubic(smooth(0.49, 0.62, p));
      roofGroup.visible = roofT > 0.005;
      roofGroup.position.y = lerp(1.5, 0, roofT);
      roofGroup.scale.setScalar(lerp(0.94, 1, roofT));

      const finsT = easeOutCubic(smooth(0.54, 0.65, p));
      finsGroup.visible = finsT > 0.005;
      finsGroup.position.z = lerp(0.5, 0, finsT);
      finsGroup.scale.y = Math.max(0.001, finsT);

      windows.forEach((win, i) => {
        const start = 0.56 + (i % 5) * 0.022;
        const wt = easeOutCubic(smooth(start, start + 0.08, p));
        win.visible = wt > 0.005;
        win.scale.setScalar(Math.max(0.001, wt));
      });

      const balcT = easeOutCubic(smooth(0.60, 0.72, p));
      balconyGroup.visible = balcT > 0.005;
      balconyGroup.position.z = lerp(-0.4, 0, balcT);
      balconyGroup.scale.setScalar(lerp(0.9, 1, balcT));

      const compT = easeOutCubic(smooth(0.62, 0.76, p));
      compoundGroup.visible = compT > 0.005;
      compoundGroup.position.y = lerp(-0.55, 0, compT);
      compoundGroup.scale.y = Math.max(0.001, compT);

      // Stage 4: Handover / Your Home
      const doorT = easeOutCubic(smooth(0.71, 0.81, p));
      doorGroup.visible = doorT > 0.005;
      doorGroup.position.z = lerp(-0.35, 0, doorT);
      doorGroup.scale.y = Math.max(0.001, doorT);

      const lawnT = smooth(0.72, 0.85, p);
      mat.grass.opacity = lawnT;
      lawn.visible = lawnT > 0.01;

      trees.forEach((tr, i) => {
        const start = 0.74 + i * 0.03;
        const raw = smooth(start, start + 0.12, p);
        const s = raw > 0 ? easeOutBack(raw) * tr.userData.targetScale : 0;
        tr.visible = raw > 0.005;
        tr.scale.setScalar(Math.max(0.001, s));
      });

      const gardT = smooth(0.78, 0.90, p);
      gardenGroup.visible = gardT > 0.005;
      shrubs.forEach((b, i) => {
        const st = smooth(0.78 + (i % 4) * 0.02, 0.89 + (i % 4) * 0.02, p);
        const e = st > 0 ? easeOutBack(st) : 0.001;
        const [bx, by, bz] = b.userData.baseScale;
        b.scale.set(bx * e, by * e, bz * e);
      });
      planters.forEach((pg, i) => {
        const pt = easeOutCubic(smooth(0.81 + i * 0.03, 0.91 + i * 0.03, p));
        pg.visible = pt > 0.005;
        pg.position.y = lerp(0.35, 0, pt);
      });

      // Warm lighting glow at handover
      const glowT = smooth(0.76, 0.96, p);
      porchLight.intensity = lerp(0, 6.2, glowT);
      mat.bulb.emissiveIntensity = lerp(0.08, 1.9, glowT);
      mat.interiorWarm.emissiveIntensity = lerp(0.06, 0.56, glowT);
      sun.intensity = lerp(2.45, 2.75, glowT);
      hemi.intensity = lerp(1.08, 0.98, glowT);
    };

    // ── Touch-safe horizontal drag-to-rotate ──────────────────
    let dragging = false;
    let dragMode = null; // null | 'horizontal' | 'vertical'
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let targetDragYaw = 0;
    let currentDragYaw = 0;

    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      dragMode = e.pointerType === 'mouse' ? 'horizontal' : null;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
    };

    const onPointerMove = (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      const dxTotal = e.clientX - startX;
      const dyTotal = e.clientY - startY;

      if (dragMode === null) {
        if (Math.abs(dxTotal) < 6 && Math.abs(dyTotal) < 6) return;
        dragMode = Math.abs(dxTotal) > Math.abs(dyTotal) * 1.15 ? 'horizontal' : 'vertical';
        if (dragMode === 'vertical') {
          dragging = false;
          activePointerId = null;
          return;
        }
      }

      if (dragMode === 'horizontal') {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        targetDragYaw -= dx * 0.0075;
      }
    };

    const endDrag = (e) => {
      if (activePointerId !== null && e.pointerId !== activePointerId) return;
      dragging = false;
      dragMode = null;
      activePointerId = null;
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', endDrag, { passive: true });
    window.addEventListener('pointercancel', endDrag, { passive: true });

    // ── Responsive sizing ───────────────────────────────────
    let aspect = 1;
    const resize = () => {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 420;
      aspect = w / h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
      renderer.setSize(w, h);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    // ── Camera update helper ────────────────────────────────
    const updateCamera = (p, timeSec) => {
      const kf = sampleKeyframes(CAMERA_KEYS, p);
      // Gently breathe camera angle once settled at Your Home
      const idleSway = reducedMotion ? 0 : Math.sin(timeSec * 0.32) * 0.045 * smooth(0.84, 1, p);
      const theta = kf.theta + currentDragYaw + idleSway;
      const phi = kf.phi;
      // Pull camera back on narrow portrait viewports so entire house & trees fit cleanly
      const mobileScale = aspect < 0.95 ? clamp01((0.95 - aspect) / 0.5) * 0.65 + 1.0 : 1.0;
      const r = kf.dist * mobileScale;
      const targetY = aspect < 0.95 ? kf.targetY - 0.15 : kf.targetY;

      camera.position.set(
        r * Math.sin(phi) * Math.sin(theta),
        targetY + r * Math.cos(phi),
        r * Math.sin(phi) * Math.cos(theta),
      );
      camera.lookAt(0, targetY, 0.15);
    };

    // Render initial frame immediately (finished house for reduced motion)
    const initialP = reducedMotion ? 1 : (progressRef?.current ?? 0);
    applyStageState(initialP, 0);
    updateCamera(initialP, 0);
    renderer.render(scene, camera);

    // ── Animation loop (pauses when off-screen) ─────────────
    let raf = 0;
    let visible = true;
    let smoothedP = initialP;
    const startTime = performance.now();

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(mount);

    const animate = (now) => {
      raf = requestAnimationFrame(animate);
      if (!visible) return;

      const timeSec = (now - startTime) * 0.001;
      const targetP = reducedMotion ? 1 : (progressRef?.current ?? 0);
      smoothedP += (targetP - smoothedP) * (reducedMotion ? 1 : 0.14);
      currentDragYaw += (targetDragYaw - currentDragYaw) * 0.12;

      applyStageState(smoothedP, timeSec);
      updateCamera(smoothedP, timeSec);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

    // ── Cleanup ─────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      Object.values(textures).forEach((t) => t.dispose());
      envTarget.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [progressRef, reducedMotion]);

  return (
    <div
      className="house3d"
      ref={mountRef}
      role="img"
      aria-label="Interactive 3D architectural model of a modern two-storey residence building up stage by stage as you scroll. Drag horizontally to rotate."
    />
  );
}
