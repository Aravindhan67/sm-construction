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

// Camera pulled back & aimed slightly higher so the giant stage words
// (FOUNDATION, STRUCTURE, ELEVATION, YOUR HOME) stay fully legible above the roof.
const CAMERA_KEYS = [
  { p: 0.0, theta: 0.62, phi: 1.12, dist: 25.8, targetY: 3.15 },
  { p: 0.28, theta: -0.32, phi: 1.18, dist: 25.8, targetY: 3.5 },
  { p: 0.56, theta: 0.6, phi: 1.24, dist: 24.8, targetY: 3.85 },
  { p: 0.82, theta: 0.4, phi: 1.26, dist: 24.4, targetY: 3.9 },
  { p: 1.0, theta: 0.28, phi: 1.27, dist: 24.0, targetY: 3.85 },
];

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
  // Hand-trowelled architectural lime stucco with subtle horizontal reveal grooves
  const plaster = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f2efe8';
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, 'rgba(92, 86, 78, 0.06)');
    grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.02)');
    grad.addColorStop(0.8, 'rgba(255, 255, 255, 0.0)');
    grad.addColorStop(1.0, 'rgba(72, 66, 58, 0.08)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const a = Math.random() * 0.055;
      ctx.fillStyle = Math.random() > 0.48 ? `rgba(255,255,252,${a})` : `rgba(94,88,80,${a})`;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = 'rgba(105, 98, 90, 0.14)';
    for (let y = 128; y < h; y += 128) {
      ctx.fillRect(0, y, w, 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(0, y + 2, w, 1);
      ctx.fillStyle = 'rgba(105, 98, 90, 0.14)';
    }
  }, 2, 2);

  // Flamed South Indian charcoal-grey granite with crystalline mineral speckles
  const granite = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3b3d3c';
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rowH = h / rows;
    const tones = ['#5a5d5c', '#4e5150', '#666967', '#535655', '#616362'];
    for (let r = 0; r < rows; r += 1) {
      let x = (r % 2) * -64;
      while (x < w) {
        const bw = 96 + Math.floor(Math.random() * 76);
        ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
        ctx.fillRect(x + 3, r * rowH + 3, bw - 5, rowH - 5);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(x + 3, r * rowH + 3, bw - 5, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fillRect(x + 3, r * rowH + rowH - 6, bw - 5, 3);
        x += bw;
      }
    }
    for (let i = 0; i < 14000; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(235,235,230,0.09)' : 'rgba(22,24,23,0.14)';
      ctx.fillRect(x, y, 2, 2);
    }
  }, 2, 1.5);

  // Deep kiln-aged Mangalore clay roof tiles (mahogany / burnt espresso terracotta)
  const mangaloreTile = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#471e15';
    ctx.fillRect(0, 0, w, h);
    const cols = 8;
    const rows = 8;
    const cw = w / cols;
    const rh = h / rows;
    const tones = ['#6a2b1d', '#763222', '#5f2518', '#803827', '#67291c', '#5a2216'];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = c * cw;
        const y = r * rh;
        const base = tones[(r * 3 + c * 7) % tones.length];
        const grad = ctx.createLinearGradient(x, y, x + cw, y);
        grad.addColorStop(0.0, '#36150e');
        grad.addColorStop(0.28, base);
        grad.addColorStop(0.56, '#92422e');
        grad.addColorStop(0.84, base);
        grad.addColorStop(1.0, '#2e110b');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y + 3, cw, rh - 3);
        ctx.fillStyle = (r + c) % 3 === 0 ? 'rgba(30,12,8,0.14)' : 'rgba(220,140,100,0.06)';
        ctx.fillRect(x + 6, y + 8, cw - 12, rh - 16);
        ctx.fillStyle = 'rgba(22, 8, 4, 0.5)';
        ctx.fillRect(x, y + rh - 8, cw, 8);
      }
    }
  }, 3, 2);

  // Heritage Athangudi geometric verandah tiles (deep oxblood maroon, muted gold & ivory)
  const athangudi = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const n = 4;
    const s = w / n;
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        const x = c * s;
        const y = r * s;
        ctx.fillStyle = (r + c) % 2 === 0 ? '#6e2820' : '#e6dfd0';
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = (r + c) % 2 === 0 ? '#e6dfd0' : '#b2863e';
        ctx.beginPath();
        ctx.moveTo(x + s / 2, y + 8);
        ctx.lineTo(x + s - 8, y + s / 2);
        ctx.lineTo(x + s / 2, y + s - 8);
        ctx.lineTo(x + 8, y + s / 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2d221c';
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s / 2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(38,24,18,0.34)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, s, s);
      }
    }
  }, 2.5, 1.2);

  // Rich oiled aged Burma teak / dark walnut wood grain
  const wood = makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4e2b18';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const wave = Math.sin(y * 0.17) * 9 + Math.sin(y * 0.05) * 6;
      const noise = (Math.random() - 0.5) * 14;
      const d = wave + noise;
      ctx.fillStyle = `rgb(${Math.max(40, 82 + d)}, ${Math.max(22, 46 + d * 0.6)}, ${Math.max(12, 26 + d * 0.42)})`;
      ctx.fillRect(0, y, w, 2);
    }
  }, 1, 2);

  // Natural honed ash-grey & warm taupe interlocking stone pavers
  const pavers = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#8b8880';
    ctx.fillRect(0, 0, w, h);
    const cols = 4;
    const rows = 6;
    const cw = w / cols;
    const rh = h / rows;
    const tones = ['#c8c3b8', '#bdb7ab', '#cfc9be', '#b5afa3', '#c2bcb1'];
    for (let r = 0; r < rows; r += 1) {
      const offset = (r % 2) * (cw / 2);
      for (let c = -1; c <= cols; c += 1) {
        ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
        ctx.fillRect(c * cw + offset + 4, r * rh + 4, cw - 8, rh - 8);
      }
    }
    for (let i = 0; i < 6500; i += 1) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(40,38,34,0.08)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, 2, 3);

  // Rich tropical emerald-olive lawn grass
  const grass = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5e7a48';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 7000; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const tones = ['#4e6a3a', '#688450', '#587243', '#728f57', '#486234'];
      ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
      ctx.fillRect(x, y, 2, 3);
    }
  }, 4, 4);

  const sandyPlot = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cbb694';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i += 1) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const tones = ['#c1aa86', '#d6c4a6', '#b89f7c', '#dcccb1', '#c6b18f'];
      ctx.fillStyle = tones[Math.floor(Math.random() * tones.length)];
      ctx.fillRect(x, y, 2, 2);
    }
  }, 3, 3);

  // White traditional threshold Kolam (transparent PNG canvas)
  const kolam = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.94)';
    ctx.fillStyle = 'rgba(255, 252, 244, 0.94)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      const px = cx + Math.cos(a) * 66;
      const py = cy + Math.sin(a) * 66;
      ctx.beginPath();
      ctx.arc(px, py, 28, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy - 82);
    ctx.lineTo(cx + 82, cy);
    ctx.lineTo(cx, cy + 82);
    ctx.lineTo(cx - 82, cy);
    ctx.closePath();
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-42, -42, 84, 84);
    ctx.restore();

    ctx.fillStyle = '#8e2d20';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 252, 244, 0.95)';
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1, 1);

  // Deep kiln-fired terracotta jali breeze-block screen
  const jali = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7c3423';
    ctx.fillRect(0, 0, w, h);
    const n = 4;
    const s = w / n;
    ctx.globalCompositeOperation = 'destination-out';
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        const cx = c * s + s / 2;
        const cy = r * s + s / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - s * 0.34);
        ctx.lineTo(cx + s * 0.34, cy);
        ctx.lineTo(cx, cy + s * 0.34);
        ctx.lineTo(cx - s * 0.34, cy);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(245,195,165,0.22)';
    ctx.lineWidth = 3;
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        ctx.strokeRect(c * s + 1.5, r * s + 1.5, s - 3, s - 3);
      }
    }
  }, 1.5, 2);

  return { plaster, granite, mangaloreTile, athangudi, wood, pavers, grass, sandyPlot, kolam, jali };
}

/**
 * Scroll-driven Tamil Nadu style 3D house (limestone stucco, charcoal-slate,
 * aged mahogany Mangalore clay tiles, dark Burma teak & kiln-fired jali):
 * - Thinnai portico with Athangudi patterned tiles & turned Chettinad teak pillars
 * - Carved Burma teak main door (vaasal), brass knockers, lantern & threshold kolam
 * - Wrought-iron balcony, Coconut Palms, shade trees & flowering bougainvillea shrubs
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

    const isMobile = window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;
    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const getMaxDpr = () => (window.innerWidth < 768 ? 1.25 : 2);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = isMobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.56;

    // ── Warm South Indian daylight ──────────────────────────
    const hemi = new THREE.HemisphereLight(0xfffaf0, 0xc3b096, 1.08);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffedd0, 2.65);
    sun.position.set(11, 15, 10);
    sun.castShadow = true;
    const shadowSize = isMobile ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.camera.left = -13;
    sun.shadow.camera.right = 13;
    sun.shadow.camera.top = 13;
    sun.shadow.camera.bottom = -12;
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 42;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0xd9e8f5, 0.8);
    rim.position.set(-10, 8, -10);
    scene.add(rim);

    // Warm golden portico lantern glow (ramps up in Stage 4)
    const porchLight = new THREE.PointLight(0xffc970, 0, 8, 2);
    porchLight.position.set(-0.35, 2.35, 3.35);
    scene.add(porchLight);

    // ── PBR Materials (Limestone, Slate, Aged Mahogany & Dark Teak) ──
    const mat = {
      wall: new THREE.MeshStandardMaterial({
        map: textures.plaster,
        bumpMap: textures.plaster,
        bumpScale: 0.028,
        roughness: 0.9,
      }),
      wallCream: new THREE.MeshStandardMaterial({
        map: textures.plaster,
        color: 0xdcd6cb,
        bumpMap: textures.plaster,
        bumpScale: 0.028,
        roughness: 0.9,
      }),
      trimOchre: new THREE.MeshStandardMaterial({
        color: 0x3b3e40,
        roughness: 0.72,
        metalness: 0.12,
      }),
      granite: new THREE.MeshStandardMaterial({
        map: textures.granite,
        bumpMap: textures.granite,
        bumpScale: 0.055,
        roughness: 0.86,
      }),
      clayTile: new THREE.MeshStandardMaterial({
        map: textures.mangaloreTile,
        bumpMap: textures.mangaloreTile,
        bumpScale: 0.085,
        roughness: 0.74,
      }),
      terracotta: new THREE.MeshStandardMaterial({
        color: 0x45494c,
        roughness: 0.78,
        metalness: 0.08,
      }),
      athangudi: new THREE.MeshStandardMaterial({
        map: textures.athangudi,
        roughness: 0.32,
        metalness: 0.08,
      }),
      wood: new THREE.MeshStandardMaterial({
        map: textures.wood,
        bumpMap: textures.wood,
        bumpScale: 0.04,
        roughness: 0.44,
      }),
      woodDark: new THREE.MeshStandardMaterial({
        map: textures.wood,
        color: 0x472816,
        bumpMap: textures.wood,
        bumpScale: 0.04,
        roughness: 0.42,
      }),
      darkIron: new THREE.MeshStandardMaterial({ color: 0x222526, roughness: 0.34, metalness: 0.74 }),
      slab: new THREE.MeshStandardMaterial({ color: 0x404345, roughness: 0.8 }),
      rcc: new THREE.MeshStandardMaterial({ color: 0x878580, roughness: 0.88 }),
      coping: new THREE.MeshStandardMaterial({ color: 0xd5d1c8, roughness: 0.84 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xc99c4e, roughness: 0.24, metalness: 0.88 }),
      glass: new THREE.MeshStandardMaterial({
        color: 0x6f92a0,
        metalness: 0.35,
        roughness: 0.08,
        transparent: true,
        opacity: 0.72,
      }),
      interiorWarm: new THREE.MeshStandardMaterial({
        color: 0xf4dfbd,
        emissive: 0xe6a847,
        emissiveIntensity: 0.08,
        roughness: 0.9,
      }),
      bulb: new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0xffc864,
        emissiveIntensity: 0.1,
      }),
      paver: new THREE.MeshStandardMaterial({
        map: textures.pavers,
        bumpMap: textures.pavers,
        bumpScale: 0.042,
        roughness: 0.9,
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
      kolam: new THREE.MeshStandardMaterial({
        map: textures.kolam,
        transparent: true,
        opacity: 0,
        roughness: 0.95,
        depthWrite: false,
      }),
      jali: new THREE.MeshStandardMaterial({
        map: textures.jali,
        transparent: true,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
        roughness: 0.82,
      }),
      earth: new THREE.MeshStandardMaterial({ color: 0x765f49, roughness: 1 }),
      bark: new THREE.MeshStandardMaterial({ color: 0x624936, roughness: 0.94 }),
      palmTrunk: new THREE.MeshStandardMaterial({ color: 0x7a654f, roughness: 0.95 }),
      leaf1: new THREE.MeshStandardMaterial({ color: 0x356134, roughness: 0.84 }),
      leaf2: new THREE.MeshStandardMaterial({ color: 0x487a43, roughness: 0.82 }),
      leaf3: new THREE.MeshStandardMaterial({ color: 0x5d8d52, roughness: 0.84 }),
      palmLeaf: new THREE.MeshStandardMaterial({ color: 0x42753a, roughness: 0.78, side: THREE.DoubleSide }),
      flowerPink: new THREE.MeshStandardMaterial({ color: 0xc9426b, roughness: 0.72 }),
      flowerCoral: new THREE.MeshStandardMaterial({ color: 0xd96138, roughness: 0.72 }),
      solarPanel: new THREE.MeshStandardMaterial({ color: 0x1e2c3d, roughness: 0.22, metalness: 0.65 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xc8cccb, roughness: 0.25, metalness: 0.85 }),
      craneAccent: new THREE.MeshStandardMaterial({ color: 0xcf6324, roughness: 0.45, metalness: 0.25 }),
      craneSteel: new THREE.MeshStandardMaterial({ color: 0x4f5654, roughness: 0.48, metalness: 0.62 }),
      vasthuLine: new THREE.LineBasicMaterial({
        color: 0xb85e22,
        transparent: true,
        opacity: 0.68,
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

    const addChettinadPillar = (x, baseY, z, height, parent) => {
      const g = new THREE.Group();
      g.position.set(x, baseY, z);
      addBox(0.36, 0.24, 0.36, mat.granite, 0, 0.12, 0, g);
      addBox(0.3, 0.08, 0.3, mat.coping, 0, 0.28, 0, g);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.145, 0.09, 14), mat.brass);
      collar.position.y = 0.365;
      collar.castShadow = true;
      g.add(collar);
      const shaftH = height - 0.72;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, shaftH, 14), mat.wood);
      shaft.position.y = 0.41 + shaftH / 2;
      shaft.castShadow = true;
      g.add(shaft);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 8, 16), mat.brass);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.41 + shaftH * 0.62;
      g.add(ring);
      addBox(0.28, 0.12, 0.28, mat.woodDark, 0, height - 0.25, 0, g);
      addBox(0.42, 0.1, 0.22, mat.woodDark, 0, height - 0.13, 0, g);
      addBox(0.22, 0.1, 0.42, mat.woodDark, 0, height - 0.13, 0, g);
      parent.add(g);
    };

    const addHipRoof = (w, d, h, x, baseY, z, parent) => {
      const g = new THREE.Group();
      g.position.set(x, baseY, z);
      addBox(w + 0.1, 0.1, d + 0.1, mat.woodDark, 0, 0.05, 0, g);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.72, h, 4), mat.clayTile);
      cone.rotation.y = Math.PI / 4;
      cone.scale.set(w * 0.98, 1, d * 0.98);
      cone.position.y = 0.08 + h / 2;
      cone.castShadow = true;
      cone.receiveShadow = true;
      g.add(cone);
      addBox(Math.max(0.28, w * 0.22), 0.12, 0.18, mat.terracotta, 0, 0.1 + h, 0, g);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), mat.brass);
      finial.position.set(0, 0.22 + h, 0);
      g.add(finial);
      parent.add(g);
      return g;
    };

    const makeTamilWindow = (w, h, x, y, z, ry = 0, hasShade = true) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      const back = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), mat.interiorWarm);
      back.position.z = -0.05;
      g.add(back);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), mat.glass);
      pane.position.z = 0.015;
      g.add(pane);
      const f = 0.08;
      addBox(w, f, 0.15, mat.woodDark, 0, h / 2 - f / 2, -0.01, g);
      addBox(w, f, 0.15, mat.woodDark, 0, -h / 2 + f / 2, -0.01, g);
      addBox(f, h, 0.15, mat.woodDark, -w / 2 + f / 2, 0, -0.01, g);
      addBox(f, h, 0.15, mat.woodDark, w / 2 - f / 2, 0, -0.01, g);
      addBox(0.045, h - f * 2, 0.09, mat.woodDark, 0, 0, 0.01, g);
      addBox(w - f * 2, 0.04, 0.08, mat.woodDark, 0, 0.18, 0.01, g);
      addBox(w + 0.16, 0.07, 0.24, mat.coping, 0, -h / 2 - 0.035, 0.06, g);
      if (hasShade) {
        const shade = addBox(w + 0.36, 0.08, 0.56, mat.clayTile, 0, h / 2 + 0.16, 0.22, g);
        shade.rotation.x = 0.32;
        addBox(0.07, 0.2, 0.34, mat.woodDark, -w / 2 - 0.04, h / 2 + 0.02, 0.14, g);
        addBox(0.07, 0.2, 0.34, mat.woodDark, w / 2 + 0.04, h / 2 + 0.02, 0.14, g);
      }
      return g;
    };

    // ════════════════════════════════════════════════════════
    // STAGE 1: FOUNDATION (plot, granite plinth, thinnai base)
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

    const vasthuLines = new THREE.Group();
    const gridPts = [];
    const gx0 = -3.95;
    const gx1 = 3.45;
    const gz0 = -3.0;
    const gz1 = 4.25;
    const gy = 0.03;
    const pushSeg = (x1, z1, x2, z2) => {
      gridPts.push(new THREE.Vector3(x1, gy, z1), new THREE.Vector3(x2, gy, z2));
    };
    pushSeg(gx0, gz0, gx1, gz0);
    pushSeg(gx1, gz0, gx1, gz1);
    pushSeg(gx1, gz1, gx0, gz1);
    pushSeg(gx0, gz1, gx0, gz0);
    for (let i = 1; i <= 2; i += 1) {
      const ix = lerp(gx0, gx1, i / 3);
      const iz = lerp(gz0, gz1, i / 3);
      pushSeg(ix, gz0, ix, gz1);
      pushSeg(gx0, iz, gx1, iz);
    }
    const vasthuGeo = new THREE.BufferGeometry().setFromPoints(gridPts);
    vasthuLines.add(new THREE.LineSegments(vasthuGeo, mat.vasthuLine));
    [[gx0, gz0], [gx1, gz0], [gx1, gz1], [gx0, gz1]].forEach(([px, pz]) => {
      addBox(0.11, 0.34, 0.11, mat.craneAccent, px, 0.17, pz, vasthuLines);
    });
    root.add(vasthuLines);

    const plinthGroup = new THREE.Group();
    addBox(6.7, 0.48, 5.45, mat.granite, -0.25, 0.24, 0, plinthGroup);
    addBox(6.4, 0.44, 1.65, mat.granite, -0.35, 0.22, 3.2, plinthGroup);
    addBox(6.24, 0.05, 1.56, mat.athangudi, -0.35, 0.46, 3.2, plinthGroup);
    addBox(2.4, 0.15, 0.56, mat.coping, -0.35, 0.075, 4.46, plinthGroup);
    addBox(2.2, 0.3, 0.48, mat.coping, -0.35, 0.15, 4.14, plinthGroup);
    [[-3.08, -2.2], [-0.25, -2.2], [2.58, -2.2], [-3.08, 2.2], [2.58, 2.2]].forEach(([cx, cz]) => {
      addBox(0.54, 0.12, 0.54, mat.rcc, cx, 0.52, cz, plinthGroup);
    });
    root.add(plinthGroup);

    // ════════════════════════════════════════════════════════
    // STAGE 2: STRUCTURE (RCC frame, limestone walls, crane)
    // ════════════════════════════════════════════════════════
    const gfColsGroup = new THREE.Group();
    gfColsGroup.position.y = 0.48;
    [
      [-3.12, -2.22], [-0.25, -2.22], [2.62, -2.22],
      [-3.12, 2.22], [-0.25, 2.22], [2.62, 2.22],
    ].forEach(([cx, cz]) => {
      addBox(0.28, 2.42, 0.28, mat.rcc, cx, 1.21, cz, gfColsGroup);
    });
    addBox(0.16, 2.42, 0.16, mat.woodDark, 5.0, 1.21, 2.2, gfColsGroup);
    addBox(0.16, 2.42, 0.16, mat.woodDark, 5.0, 1.21, -1.55, gfColsGroup);
    root.add(gfColsGroup);

    const gfWallsGroup = new THREE.Group();
    gfWallsGroup.position.y = 0.48;
    addBox(6.0, 2.38, 4.7, mat.wallCream, -0.25, 1.19, 0, gfWallsGroup);
    addBox(1.85, 2.38, 0.14, mat.granite, 1.78, 1.19, 2.39, gfWallsGroup);
    addBox(0.32, 0.48, 1.32, mat.coping, -3.3, 0.24, 3.22, gfWallsGroup);
    addBox(0.32, 0.48, 1.32, mat.coping, 2.62, 0.24, 3.22, gfWallsGroup);
    addBox(1.65, 0.42, 0.42, mat.terracotta, -2.35, 0.21, 3.74, gfWallsGroup);
    addBox(1.65, 0.42, 0.42, mat.terracotta, 1.65, 0.21, 3.74, gfWallsGroup);
    root.add(gfWallsGroup);

    const midSlabGroup = new THREE.Group();
    addBox(6.75, 0.26, 5.45, mat.slab, -0.25, 2.98, 0.08, midSlabGroup);
    addBox(6.88, 0.1, 5.58, mat.trimOchre, -0.25, 2.88, 0.08, midSlabGroup);
    addBox(2.72, 0.16, 4.4, mat.slab, 3.88, 2.82, 0.35, midSlabGroup);
    root.add(midSlabGroup);

    const ffColsGroup = new THREE.Group();
    ffColsGroup.position.y = 3.1;
    [
      [-3.18, -2.18], [-0.4, -2.18], [2.35, -2.18],
      [-3.18, 2.08], [-0.4, 2.08], [2.35, 2.08],
    ].forEach(([cx, cz]) => {
      addBox(0.26, 2.34, 0.26, mat.rcc, cx, 1.17, cz, ffColsGroup);
    });
    root.add(ffColsGroup);

    const ffWallsGroup = new THREE.Group();
    ffWallsGroup.position.y = 3.1;
    addBox(5.85, 2.32, 4.6, mat.wall, -0.4, 1.16, -0.05, ffWallsGroup);
    addBox(6.0, 0.12, 4.74, mat.trimOchre, -0.4, 2.26, -0.05, ffWallsGroup);
    root.add(ffWallsGroup);

    const craneGroup = new THREE.Group();
    craneGroup.position.set(-5.2, 0, -3.2);
    addBox(1.4, 0.22, 1.4, mat.rcc, 0, 0.11, 0, craneGroup);
    [[-0.22, -0.22], [0.22, -0.22], [0.22, 0.22], [-0.22, 0.22]].forEach(([mx, mz]) => {
      addBox(0.08, 9.5, 0.08, mat.craneSteel, mx, 4.85, mz, craneGroup);
    });
    for (let y = 1.0; y <= 9.0; y += 1.3) {
      addBox(0.52, 0.06, 0.52, mat.craneSteel, 0, y, 0, craneGroup);
    }
    const craneJib = new THREE.Group();
    craneJib.position.y = 9.6;
    addBox(0.66, 0.62, 0.66, mat.craneAccent, 0, -0.1, 0, craneJib);
    addBox(7.2, 0.24, 0.34, mat.craneSteel, 2.3, 0.24, 0, craneJib);
    addBox(0.7, 0.45, 0.46, mat.rcc, -1.55, 0.22, 0, craneJib);
    addBox(0.18, 1.1, 0.18, mat.craneAccent, 0, 0.85, 0, craneJib);
    addBox(0.03, 2.2, 0.03, mat.darkIron, 4.6, -0.95, 0, craneJib);
    addBox(0.32, 0.2, 0.24, mat.craneAccent, 4.6, -2.1, 0, craneJib);
    craneGroup.add(craneJib);
    root.add(craneGroup);

    const scaffoldGroup = new THREE.Group();
    [-3.75, -2.0, -0.25].forEach((sx) => {
      addBox(0.05, 5.5, 0.05, mat.scaffoldLine, sx, 2.75, 2.9, scaffoldGroup);
    });
    [1.65, 3.35, 5.0].forEach((sy) => {
      addBox(3.65, 0.05, 0.05, mat.scaffoldLine, -2.0, sy, 2.9, scaffoldGroup);
    });
    root.add(scaffoldGroup);

    // ════════════════════════════════════════════════════════
    // STAGE 3: ELEVATION (Mangalore roofs, pillars, jali, gate)
    // ════════════════════════════════════════════════════════
    const roofGroup = new THREE.Group();
    addBox(6.65, 0.26, 5.5, mat.slab, -0.35, 5.54, 0.05, roofGroup);
    addBox(6.8, 0.11, 5.65, mat.trimOchre, -0.35, 5.42, 0.05, roofGroup);
    addBox(6.5, 0.56, 0.18, mat.wall, -0.35, 5.95, 2.7, roofGroup);
    addBox(6.5, 0.56, 0.18, mat.wall, -0.35, 5.95, -2.6, roofGroup);
    addBox(0.18, 0.56, 5.48, mat.wall, -3.51, 5.95, 0.05, roofGroup);
    addBox(0.18, 0.56, 5.48, mat.wall, 2.81, 5.95, 0.05, roofGroup);
    addBox(6.62, 0.09, 0.28, mat.terracotta, -0.35, 6.26, 2.7, roofGroup);
    addBox(6.62, 0.09, 0.28, mat.terracotta, -0.35, 6.26, -2.6, roofGroup);
    addBox(0.28, 0.09, 5.58, mat.terracotta, -3.51, 6.26, 0.05, roofGroup);
    addBox(0.28, 0.09, 5.58, mat.terracotta, 2.81, 6.26, 0.05, roofGroup);

    addBox(3.15, 1.55, 2.85, mat.wallCream, -1.45, 6.45, -0.6, roofGroup);
    addBox(0.95, 1.52, 0.1, mat.woodDark, -0.05, 6.4, 0.84, roofGroup);
    addHipRoof(3.85, 3.55, 1.15, -1.45, 7.22, -0.6, roofGroup);

    addBox(2.55, 0.12, 0.12, mat.woodDark, 1.48, 6.72, 2.15, roofGroup);
    addBox(2.55, 0.12, 0.12, mat.woodDark, 1.48, 6.72, -0.15, roofGroup);
    addBox(0.12, 1.15, 0.12, mat.woodDark, 2.65, 6.14, 2.15, roofGroup);
    addBox(0.12, 1.15, 0.12, mat.woodDark, 2.65, 6.14, -0.15, roofGroup);
    for (let i = 0; i < 8; i += 1) {
      addBox(0.09, 0.11, 2.55, mat.wood, 0.35 + i * 0.32, 6.81, 1.0, roofGroup);
    }

    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.1, 16), mat.steel);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(1.45, 6.22, -1.45);
    tank.castShadow = true;
    roofGroup.add(tank);
    const panel = addBox(1.18, 0.06, 0.82, mat.solarPanel, 1.45, 5.95, -0.92, roofGroup);
    panel.rotation.x = 0.42;

    const porticoRoof = new THREE.Group();
    const pSlope = addBox(6.8, 0.14, 2.05, mat.clayTile, -0.35, 3.06, 3.25, porticoRoof);
    pSlope.rotation.x = 0.32;
    addBox(6.88, 0.12, 0.1, mat.woodDark, -0.35, 2.74, 4.18, porticoRoof);
    addBox(6.84, 0.1, 0.16, mat.terracotta, -0.35, 3.38, 2.38, porticoRoof);
    const cSlope = addBox(2.85, 0.12, 4.5, mat.clayTile, 3.88, 2.94, 0.35, porticoRoof);
    cSlope.rotation.z = -0.1;
    roofGroup.add(porticoRoof);
    root.add(roofGroup);

    const heritageGroup = new THREE.Group();
    [-2.95, -1.42, 0.72, 2.25].forEach((px) => {
      addChettinadPillar(px, 0.46, 3.82, 2.34, heritageGroup);
    });
    addBox(5.75, 0.16, 0.2, mat.woodDark, -0.35, 2.74, 3.82, heritageGroup);
    addBox(0.46, 5.2, 0.38, mat.terracotta, 2.58, 3.04, 2.26, heritageGroup);
    addBox(0.46, 5.2, 0.38, mat.terracotta, -3.28, 3.04, 2.22, heritageGroup);
    const jaliScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.24), mat.jali);
    jaliScreen.position.set(1.94, 4.24, 2.33);
    heritageGroup.add(jaliScreen);
    addBox(1.26, 0.08, 0.14, mat.woodDark, 1.94, 5.38, 2.33, heritageGroup);
    addBox(1.26, 0.08, 0.14, mat.woodDark, 1.94, 3.12, 2.33, heritageGroup);
    addBox(0.08, 2.32, 0.14, mat.woodDark, 1.33, 4.24, 2.33, heritageGroup);
    addBox(0.08, 2.32, 0.14, mat.woodDark, 2.55, 4.24, 2.33, heritageGroup);
    root.add(heritageGroup);

    const windows = [
      makeTamilWindow(1.38, 1.32, -2.02, 1.72, 2.4, 0, false),
      makeTamilWindow(1.06, 1.26, 1.78, 1.72, 2.48, 0, false),
      makeTamilWindow(1.52, 1.38, -2.0, 4.3, 2.3, 0, true),
      makeTamilWindow(1.32, 1.38, -0.1, 4.3, 2.3, 0, true),
      makeTamilWindow(0.86, 0.78, -1.45, 6.48, 0.85, 0, false),
      makeTamilWindow(1.25, 1.25, 2.78, 1.72, -0.65, Math.PI / 2, true),
      makeTamilWindow(1.35, 1.35, 2.54, 4.3, 0.2, Math.PI / 2, true),
      makeTamilWindow(1.3, 1.28, -3.28, 1.72, -0.45, -Math.PI / 2, true),
      makeTamilWindow(1.3, 1.35, -3.35, 4.3, 0.1, -Math.PI / 2, true),
      makeTamilWindow(1.35, 1.28, -1.55, 1.72, -2.38, Math.PI, true),
      makeTamilWindow(1.15, 1.28, 1.05, 1.72, -2.38, Math.PI, true),
      makeTamilWindow(1.4, 1.35, -1.45, 4.3, -2.38, Math.PI, true),
      makeTamilWindow(1.1, 1.2, 0.95, 4.3, -2.38, Math.PI, true),
    ];
    windows.forEach((w) => root.add(w));

    const balconyGroup = new THREE.Group();
    addBox(4.5, 0.2, 1.35, mat.coping, -1.0, 3.16, 2.9, balconyGroup);
    [-3.18, 1.18].forEach((px) => {
      addBox(0.24, 0.98, 0.24, mat.wallCream, px, 3.74, 3.5, balconyGroup);
      addBox(0.3, 0.08, 0.3, mat.terracotta, px, 4.26, 3.5, balconyGroup);
    });
    addBox(4.32, 0.07, 0.1, mat.woodDark, -1.0, 4.18, 3.5, balconyGroup);
    addBox(4.32, 0.05, 0.06, mat.darkIron, -1.0, 3.38, 3.5, balconyGroup);
    addBox(0.1, 0.07, 1.25, mat.woodDark, -3.18, 4.18, 2.9, balconyGroup);
    for (let x = -2.92; x <= 0.98; x += 0.28) {
      addBox(0.035, 0.82, 0.035, mat.darkIron, x, 3.77, 3.5, balconyGroup);
    }
    for (let z = 2.4; z <= 3.38; z += 0.28) {
      addBox(0.035, 0.82, 0.035, mat.darkIron, -3.18, 3.77, z, balconyGroup);
    }
    root.add(balconyGroup);

    const compoundGroup = new THREE.Group();
    addBox(1.85, 0.04, 4.2, mat.paver, -0.35, 0.025, 5.5, compoundGroup);
    addBox(2.8, 0.04, 5.5, mat.paver, 3.05, 0.025, 4.25, compoundGroup);
    addBox(3.55, 1.08, 0.22, mat.wall, -3.72, 0.54, 6.75, compoundGroup);
    addBox(1.25, 1.08, 0.22, mat.wall, 5.12, 0.54, 6.75, compoundGroup);
    addBox(3.65, 0.11, 0.34, mat.terracotta, -3.72, 1.12, 6.75, compoundGroup);
    addBox(1.35, 0.11, 0.34, mat.terracotta, 5.12, 1.12, 6.75, compoundGroup);
    [[-5.55, 6.75], [-1.92, 6.75], [1.45, 6.75], [4.55, 6.75], [5.78, 6.75]].forEach(([px, pz]) => {
      addBox(0.42, 1.38, 0.42, mat.granite, px, 0.69, pz, compoundGroup);
      addBox(0.5, 0.09, 0.5, mat.terracotta, px, 1.42, pz, compoundGroup);
      addBox(0.2, 0.11, 0.2, mat.bulb, px, 1.52, pz, compoundGroup);
      addBox(0.28, 0.04, 0.28, mat.brass, px, 1.59, pz, compoundGroup);
    });
    addBox(2.8, 1.14, 0.06, mat.darkIron, 3.0, 0.62, 6.75, compoundGroup);
    for (let i = 0; i < 8; i += 1) {
      addBox(2.65, 0.08, 0.09, mat.wood, 3.0, 0.18 + i * 0.125, 6.75, compoundGroup);
    }
    addBox(1.22, 1.14, 0.07, mat.woodDark, -0.35, 0.62, 6.75, compoundGroup);
    addBox(1.22, 0.08, 0.09, mat.brass, -0.35, 0.88, 6.76, compoundGroup);
    root.add(compoundGroup);

    // ════════════════════════════════════════════════════════
    // STAGE 4: HANDOVER (vaasal door, kolam, palms, lanterns)
    // ════════════════════════════════════════════════════════
    const doorGroup = new THREE.Group();
    addBox(1.3, 2.16, 0.15, mat.woodDark, -0.35, 1.54, 2.41, doorGroup);
    addBox(0.5, 1.88, 0.04, mat.wood, -0.64, 1.54, 2.5, doorGroup);
    addBox(0.5, 1.88, 0.04, mat.wood, -0.06, 1.54, 2.5, doorGroup);
    addBox(1.62, 0.14, 0.22, mat.woodDark, -0.35, 2.66, 2.42, doorGroup);
    addBox(1.74, 0.07, 0.26, mat.brass, -0.35, 2.75, 2.43, doorGroup);
    const handleL = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 14), mat.brass);
    handleL.position.set(-0.5, 1.48, 2.54);
    doorGroup.add(handleL);
    const handleR = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 8, 14), mat.brass);
    handleR.position.set(-0.2, 1.48, 2.54);
    doorGroup.add(handleR);
    addBox(0.025, 0.36, 0.025, mat.brass, -0.35, 2.72, 3.28, doorGroup);
    const lanternBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.2, 10), mat.bulb);
    lanternBulb.position.set(-0.35, 2.44, 3.28);
    doorGroup.add(lanternBulb);
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.1, 8), mat.brass);
    lanternCap.position.set(-0.35, 2.57, 3.28);
    doorGroup.add(lanternCap);
    [-1.22, 0.52].forEach((lx) => {
      addBox(0.1, 0.18, 0.1, mat.bulb, lx, 2.1, 2.48, doorGroup);
      addBox(0.14, 0.04, 0.14, mat.brass, lx, 2.21, 2.48, doorGroup);
      addBox(0.14, 0.04, 0.14, mat.brass, lx, 1.99, 2.48, doorGroup);
    });
    const kolamPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.18), mat.kolam);
    kolamPlane.rotation.x = -Math.PI / 2;
    kolamPlane.position.set(-0.35, 0.495, 3.32);
    doorGroup.add(kolamPlane);
    root.add(doorGroup);

    const makeCoconutPalm = (x, z, targetScale = 1, leanAngle = 0.14, leanYaw = 0.4) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = leanYaw;
      g.userData.targetScale = targetScale;

      const segs = 10;
      let cx = 0;
      let cy = 0;
      for (let i = 0; i < segs; i += 1) {
        const t = i / (segs - 1);
        const rBot = lerp(0.18, 0.095, t);
        const rTop = lerp(0.165, 0.085, t);
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 0.52, 8), mat.palmTrunk);
        seg.position.set(cx, cy + 0.24, 0);
        seg.rotation.z = -leanAngle * (0.6 + t * 0.8);
        seg.castShadow = true;
        g.add(seg);
        cx += Math.sin(leanAngle * (0.6 + t * 0.8)) * 0.46;
        cy += Math.cos(leanAngle * (0.6 + t * 0.8)) * 0.46;
      }

      const crown = new THREE.Group();
      crown.position.set(cx, cy, 0);
      for (let c = 0; c < 4; c += 1) {
        const a = (c * Math.PI) / 2;
        const nut = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mat.woodDark);
        nut.position.set(Math.cos(a) * 0.14, -0.14, Math.sin(a) * 0.14);
        crown.add(nut);
      }
      const frondCount = 9;
      for (let i = 0; i < frondCount; i += 1) {
        const yaw = (i * Math.PI * 2) / frondCount;
        const frondGroup = new THREE.Group();
        frondGroup.rotation.y = yaw;
        frondGroup.rotation.z = i % 2 === 0 ? 0.28 : 0.62;
        const fMesh = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.04, 0.44), mat.palmLeaf);
        fMesh.position.set(1.05, 0.16, 0);
        fMesh.rotation.z = -0.22;
        fMesh.castShadow = true;
        frondGroup.add(fMesh);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.035, 0.26), mat.leaf2);
        tip.position.set(2.35, -0.22, 0);
        tip.rotation.z = -0.58;
        tip.castShadow = true;
        frondGroup.add(tip);
        crown.add(frondGroup);
      }
      g.add(crown);
      return g;
    };

    const leafMats = [mat.leaf1, mat.leaf2, mat.leaf3];
    const makeShadeTree = (x, z, targetScale = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.userData.targetScale = targetScale;

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 1.85, 10), mat.bark);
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
        [0, 2.35, 0, 0.72], [-0.58, 2.1, 0.26, 0.56], [0.62, 2.18, -0.18, 0.58],
        [-0.22, 2.12, -0.52, 0.52], [0.24, 2.08, 0.54, 0.5], [-0.32, 2.75, -0.1, 0.5],
        [0.34, 2.68, 0.2, 0.48], [0.0, 2.95, 0.05, 0.42],
      ];
      clusters.forEach(([cx, cy, cz, r], idx) => {
        const s = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMats[idx % leafMats.length]);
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
      makeCoconutPalm(-6.0, 2.4, 1.05, 0.16, 0.35),
      makeCoconutPalm(5.9, -3.9, 1.15, 0.14, 2.2),
      makeShadeTree(6.2, 1.4, 1.05),
      makeShadeTree(-5.6, -4.1, 1.0),
    ];
    trees.forEach((tr) => root.add(tr));

    const gardenGroup = new THREE.Group();
    addBox(3.4, 0.05, 0.9, mat.earth, -2.95, 0.025, 5.85, gardenGroup);
    const shrubs = [];
    [
      [-4.1, 5.85, 0.38, false], [-3.2, 5.8, 0.44, true], [-2.25, 5.85, 0.36, false],
      [-4.25, 1.6, 0.42, false], [-4.2, -0.6, 0.38, true], [5.45, -1.2, 0.4, false],
      [-2.5, 4.35, 0.28, true], [1.75, 4.35, 0.28, false],
    ].forEach(([sx, sz, r, hasFlower], i) => {
      const sg = new THREE.Group();
      sg.position.set(sx, 0, sz);
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMats[i % leafMats.length]);
      bush.position.y = r * 0.58;
      bush.scale.set(1.2, 0.72, 1.1);
      bush.castShadow = true;
      bush.receiveShadow = true;
      sg.add(bush);
      if (hasFlower) {
        const flowerMat = i % 2 === 0 ? mat.flowerPink : mat.flowerCoral;
        [[0.14, r * 0.85, 0.1], [-0.16, r * 0.78, -0.08], [0.02, r * 0.96, -0.1]].forEach(([fx, fy, fz]) => {
          const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), flowerMat);
          fl.position.set(fx, fy, fz);
          sg.add(fl);
        });
      }
      gardenGroup.add(sg);
      shrubs.push(sg);
    });

    const planters = [];
    [-2.4, 0.25].forEach((px) => {
      const pg = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.32, 12), mat.terracotta);
      pot.position.set(px, 3.42, 3.22);
      pg.add(pot);
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), mat.leaf2);
      plant.position.set(px, 3.72, 3.22);
      plant.scale.set(1.15, 0.82, 0.95);
      pg.add(plant);
      const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), mat.flowerPink);
      bloom.position.set(px + 0.1, 3.9, 3.28);
      pg.add(bloom);
      gardenGroup.add(pg);
      planters.push(pg);
    });
    root.add(gardenGroup);

    // ── Apply animation state for progress p (0 → 1) ────────
    const applyStageState = (p, timeSec) => {
      const plinthT = easeOutCubic(smooth(-0.08, 0.18, p));
      plinthGroup.position.y = lerp(-0.36, 0, plinthT);
      plinthGroup.scale.y = lerp(0.45, 1, plinthT);
      const vasthuVis = 1 - smooth(0.62, 0.78, p);
      mat.vasthuLine.opacity = 0.68 * vasthuVis;
      vasthuLines.visible = vasthuVis > 0.02;

      const gfColT = easeOutCubic(smooth(0.18, 0.3, p));
      gfColsGroup.visible = gfColT > 0.005;
      gfColsGroup.scale.y = Math.max(0.001, gfColT);

      const gfWallT = easeOutCubic(smooth(0.25, 0.36, p));
      gfWallsGroup.visible = gfWallT > 0.005;
      gfWallsGroup.scale.y = Math.max(0.001, gfWallT);

      const midSlabT = easeOutCubic(smooth(0.32, 0.4, p));
      midSlabGroup.visible = midSlabT > 0.005;
      midSlabGroup.position.y = lerp(0.95, 0, midSlabT);
      midSlabGroup.scale.set(lerp(0.92, 1, midSlabT), Math.max(0.001, midSlabT), lerp(0.92, 1, midSlabT));

      const ffColT = easeOutCubic(smooth(0.37, 0.45, p));
      ffColsGroup.visible = ffColT > 0.005;
      ffColsGroup.scale.y = Math.max(0.001, ffColT);

      const ffWallT = easeOutCubic(smooth(0.41, 0.5, p));
      ffWallsGroup.visible = ffWallT > 0.005;
      ffWallsGroup.scale.y = Math.max(0.001, ffWallT);

      const craneIn = easeOutCubic(smooth(0.17, 0.28, p));
      const craneOut = smooth(0.5, 0.62, p);
      const cranePresence = craneIn * (1 - craneOut);
      craneGroup.visible = cranePresence > 0.01;
      craneGroup.scale.y = Math.max(0.001, cranePresence);
      craneJib.rotation.y = lerp(-0.5, 0.45, smooth(0.22, 0.56, p)) + Math.sin(timeSec * 0.4) * 0.04;

      const scafPresence = easeOutCubic(smooth(0.24, 0.34, p)) * (1 - smooth(0.49, 0.58, p));
      scaffoldGroup.visible = scafPresence > 0.01;
      scaffoldGroup.scale.y = Math.max(0.001, scafPresence);

      const roofT = easeOutCubic(smooth(0.49, 0.62, p));
      roofGroup.visible = roofT > 0.005;
      roofGroup.position.y = lerp(1.5, 0, roofT);
      roofGroup.scale.setScalar(lerp(0.94, 1, roofT));

      const heritageT = easeOutCubic(smooth(0.54, 0.66, p));
      heritageGroup.visible = heritageT > 0.005;
      heritageGroup.position.z = lerp(0.5, 0, heritageT);
      heritageGroup.scale.y = Math.max(0.001, heritageT);

      windows.forEach((win, i) => {
        const start = 0.56 + (i % 5) * 0.022;
        const wt = easeOutCubic(smooth(start, start + 0.08, p));
        win.visible = wt > 0.005;
        win.scale.setScalar(Math.max(0.001, wt));
      });

      const balcT = easeOutCubic(smooth(0.6, 0.72, p));
      balconyGroup.visible = balcT > 0.005;
      balconyGroup.position.z = lerp(-0.4, 0, balcT);
      balconyGroup.scale.setScalar(lerp(0.9, 1, balcT));

      const compT = easeOutCubic(smooth(0.62, 0.76, p));
      compoundGroup.visible = compT > 0.005;
      compoundGroup.position.y = lerp(-0.55, 0, compT);
      compoundGroup.scale.y = Math.max(0.001, compT);

      const doorT = easeOutCubic(smooth(0.71, 0.81, p));
      doorGroup.visible = doorT > 0.005;
      doorGroup.position.z = lerp(-0.35, 0, doorT);
      doorGroup.scale.y = Math.max(0.001, doorT);
      mat.kolam.opacity = smooth(0.78, 0.9, p);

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

      const gardT = smooth(0.78, 0.9, p);
      gardenGroup.visible = gardT > 0.005;
      shrubs.forEach((sg, i) => {
        const st = smooth(0.78 + (i % 4) * 0.02, 0.89 + (i % 4) * 0.02, p);
        sg.scale.setScalar(st > 0 ? easeOutBack(st) : 0.001);
      });
      planters.forEach((pg, i) => {
        const pt = easeOutCubic(smooth(0.81 + i * 0.03, 0.91 + i * 0.03, p));
        pg.visible = pt > 0.005;
        pg.position.y = lerp(0.35, 0, pt);
      });

      const glowT = smooth(0.76, 0.96, p);
      porchLight.intensity = lerp(0, 7.0, glowT);
      mat.bulb.emissiveIntensity = lerp(0.08, 2.0, glowT);
      mat.interiorWarm.emissiveIntensity = lerp(0.06, 0.58, glowT);
      sun.intensity = lerp(2.45, 2.75, glowT);
      hemi.intensity = lerp(1.08, 0.98, glowT);
    };

    // ── Touch-safe horizontal drag-to-rotate ──────────────────
    let dragging = false;
    let dragMode = null;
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

    let aspect = 1;
    const resize = () => {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 420;
      aspect = w / h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
      renderer.setSize(w, h);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      needsRender = true;
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    const updateCamera = (p, timeSec) => {
      const kf = sampleKeyframes(CAMERA_KEYS, p);
      const idleSway = reducedMotion ? 0 : Math.sin(timeSec * 0.32) * 0.045 * smooth(0.84, 1, p);
      const theta = kf.theta + currentDragYaw + idleSway;
      const phi = kf.phi;
      const mobileScale = aspect < 0.95 ? clamp01((0.95 - aspect) / 0.5) * 0.65 + 1.0 : 1.0;
      const r = kf.dist * mobileScale;
      const targetY = aspect < 0.95 ? kf.targetY - 0.15 : kf.targetY;

      camera.position.set(
        r * Math.sin(phi) * Math.sin(theta),
        targetY + r * Math.cos(phi),
        r * Math.sin(phi) * Math.cos(theta),
      );
      camera.lookAt(0, targetY, 0.2);
    };

    const initialP = reducedMotion ? 1 : (progressRef?.current ?? 0);
    applyStageState(initialP, 0);
    updateCamera(initialP, 0);
    renderer.render(scene, camera);

    let raf = 0;
    let visible = true;
    let smoothedP = initialP;
    let needsRender = true;
    let lastRenderedP = initialP;
    let lastRenderedYaw = 0;
    const startTime = performance.now();

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) needsRender = true;
    });
    visibility.observe(mount);

    const dampP = isMobile ? 0.34 : 0.2;
    const dampYaw = isMobile ? 0.28 : 0.16;

    const animate = (now) => {
      raf = requestAnimationFrame(animate);
      if (!visible) return;

      const timeSec = (now - startTime) * 0.001;
      const targetP = reducedMotion ? 1 : (progressRef?.current ?? 0);
      const pDiff = targetP - smoothedP;
      const yawDiff = targetDragYaw - currentDragYaw;

      if (Math.abs(pDiff) > 0.0004) {
        smoothedP += pDiff * (reducedMotion ? 1 : dampP);
      } else {
        smoothedP = targetP;
      }

      if (Math.abs(yawDiff) > 0.0004) {
        currentDragYaw += yawDiff * dampYaw;
      } else {
        currentDragYaw = targetDragYaw;
      }

      const animating =
        needsRender ||
        dragging ||
        Math.abs(smoothedP - lastRenderedP) > 0.0003 ||
        Math.abs(currentDragYaw - lastRenderedYaw) > 0.0003 ||
        (!isMobile && !reducedMotion && smoothedP > 0.84) ||
        (!isMobile && !reducedMotion && smoothedP > 0.18 && smoothedP < 0.6);

      if (!animating) return;

      needsRender = false;
      lastRenderedP = smoothedP;
      lastRenderedYaw = currentDragYaw;
      applyStageState(smoothedP, timeSec);
      updateCamera(smoothedP, timeSec);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(animate);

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
      aria-label="Interactive 3D architectural model of a modern Tamil Nadu style two-storey residence with Mangalore clay tile roofs, thinnai portico, Chettinad pillars, kolam threshold, and coconut palms. Builds up as you scroll; drag horizontally to rotate."
    />
  );
}
