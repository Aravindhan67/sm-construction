import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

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
  // Subtle trowelled lime plaster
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

  // Stacked natural stone cladding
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

  // Warm terracotta brick / clay cladding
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

  // Fine teak wood grain
  const wood = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8b5c38';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const shade = Math.sin(y * 0.19) * 10 + (Math.random() - 0.5) * 14;
      ctx.fillStyle = `rgb(${139 + shade}, ${92 + shade * 0.7}, ${56 + shade * 0.5})`;
      ctx.fillRect(0, y, w, 2);
    }
  }, 1, 2);

  // Interlocking stone pavers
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

  // Natural lawn grass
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

  // Sky gradient equirectangular backdrop
  const sky = makeCanvasTexture(512, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#cfe0eb');
    grad.addColorStop(0.38, '#e8eff2');
    grad.addColorStop(0.55, '#f6f3ec');
    grad.addColorStop(1.0, '#e5e3da');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }, 1, 1);

  return { plaster, stone, clay, wood, pavers, grass, sky };
}

/**
 * Interactive 360° architectural 3D residence built purely with Three.js:
 * - Real OrbitControls (drag to rotate 360°, scroll/pinch to zoom, gentle idle orbit)
 * - Procedural PBR textures + RoomEnvironment IBL reflections for realistic glass & wood
 * - Detailed on all four sides (parapets, recessed windows, glass railings, louvers, pergola,
 *   carport, compound wall with pillars, landscaped lawn & natural multi-cluster trees)
 */
export default function House3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const textures = createTextures();

    const scene = new THREE.Scene();
    scene.background = textures.sky;
    scene.fog = new THREE.Fog(0xf0eee7, 22, 48);

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);
    camera.position.set(10.8, 5.4, 12.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    // Image-based reflections so glass, aluminum, brass & wood look crisp and real
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;

    // 360° OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.2, 0.2);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 7.5;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.autoRotate = !reducedMotion;
    controls.autoRotateSpeed = 0.55;
    controls.update();

    let resumeTimer = 0;
    const onStart = () => {
      controls.autoRotate = false;
      window.clearTimeout(resumeTimer);
    };
    const onEnd = () => {
      if (reducedMotion) return;
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        controls.autoRotate = true;
      }, 4500);
    };
    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);

    // ── Architectural lighting ──────────────────────────────
    scene.add(new THREE.HemisphereLight(0xf6faff, 0xbab4a4, 0.95));

    const sun = new THREE.DirectionalLight(0xfff1d6, 2.65);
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

    const rim = new THREE.DirectionalLight(0xd4e6f5, 0.75);
    rim.position.set(-10, 7, -10);
    scene.add(rim);

    // Subtle warm recessed porch glow
    const porchLight = new THREE.PointLight(0xffd08a, 4.2, 6, 2);
    porchLight.position.set(-0.3, 2.32, 2.75);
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
      coping: new THREE.MeshStandardMaterial({ color: 0xd8d3c9, roughness: 0.82 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xc29352, roughness: 0.28, metalness: 0.86 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x9ab3bd,
        metalness: 0.08,
        roughness: 0.08,
        transmission: 0.35,
        transparent: true,
        opacity: 0.78,
        reflectivity: 0.9,
      }),
      glassRail: new THREE.MeshPhysicalMaterial({
        color: 0xdbe8ec,
        metalness: 0.0,
        roughness: 0.05,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
      }),
      interiorWarm: new THREE.MeshStandardMaterial({
        color: 0xf4dfbd,
        emissive: 0xe3b165,
        emissiveIntensity: 0.32,
        roughness: 0.9,
      }),
      bulb: new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0xffd584,
        emissiveIntensity: 1.5,
      }),
      paver: new THREE.MeshStandardMaterial({
        map: textures.pavers,
        bumpMap: textures.pavers,
        bumpScale: 0.025,
        roughness: 0.92,
      }),
      grass: new THREE.MeshStandardMaterial({
        map: textures.grass,
        roughness: 0.98,
      }),
      earth: new THREE.MeshStandardMaterial({ color: 0x7a6956, roughness: 1 }),
      bark: new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.94 }),
      leaf1: new THREE.MeshStandardMaterial({ color: 0x3b633d, roughness: 0.86 }),
      leaf2: new THREE.MeshStandardMaterial({ color: 0x4f7a4b, roughness: 0.84 }),
      leaf3: new THREE.MeshStandardMaterial({ color: 0x628c59, roughness: 0.85 }),
      solarPanel: new THREE.MeshStandardMaterial({ color: 0x1e2c3d, roughness: 0.22, metalness: 0.65 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xc8cccb, roughness: 0.25, metalness: 0.85 }),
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

    // Detailed recessed architectural window helper (frame, sill, glass, mullion, warm backing)
    const addWindow = (w, h, x, y, z, ry = 0) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      // Interior warm backing
      const back = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), mat.interiorWarm);
      back.position.z = -0.05;
      g.add(back);
      // Reflective glass
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, h - 0.08), mat.glass);
      pane.position.z = 0.015;
      g.add(pane);
      // Dark anodized frame
      const f = 0.07;
      addBox(w, f, 0.14, mat.darkMetal, 0, h / 2 - f / 2, -0.02, g);
      addBox(w, f, 0.14, mat.darkMetal, 0, -h / 2 + f / 2, -0.02, g);
      addBox(f, h, 0.14, mat.darkMetal, -w / 2 + f / 2, 0, -0.02, g);
      addBox(f, h, 0.14, mat.darkMetal, w / 2 - f / 2, 0, -0.02, g);
      // Center vertical mullion
      addBox(0.04, h - f * 2, 0.09, mat.darkMetal, 0, 0, 0, g);
      // Projecting stone sill
      addBox(w + 0.14, 0.06, 0.22, mat.coping, 0, -h / 2 - 0.03, 0.05, g);
      root.add(g);
    };

    // ── Site ground, lawn, driveway, compound wall ──────────
    const siteBase = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.8, 0.36, 48), mat.coping);
    siteBase.position.y = -0.18;
    siteBase.receiveShadow = true;
    root.add(siteBase);

    const lawn = new THREE.Mesh(new THREE.CircleGeometry(9.5, 48), mat.grass);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = 0.01;
    lawn.receiveShadow = true;
    root.add(lawn);

    // Paver walkway & carport driveway
    addBox(1.8, 0.04, 5.2, mat.paver, -0.35, 0.025, 4.9);
    addBox(2.8, 0.04, 5.5, mat.paver, 3.0, 0.025, 4.2);

    // Subtle planting soil bed along front wall
    addBox(3.4, 0.05, 0.9, mat.earth, -2.9, 0.025, 5.7);

    // Front compound wall with stone pillars & modern slatted gate
    addBox(3.5, 1.05, 0.2, mat.wall, -3.7, 0.53, 6.6);
    addBox(1.2, 1.05, 0.2, mat.wall, 5.1, 0.53, 6.6);
    addBox(3.58, 0.08, 0.28, mat.coping, -3.7, 1.08, 6.6);
    addBox(1.28, 0.08, 0.28, mat.coping, 5.1, 1.08, 6.6);
    [[-5.5, 6.6], [-1.9, 6.6], [1.45, 6.6], [4.55, 6.6], [5.7, 6.6]].forEach(([px, pz]) => {
      addBox(0.38, 1.32, 0.38, mat.stone, px, 0.66, pz);
      addBox(0.46, 0.08, 0.46, mat.coping, px, 1.36, pz);
      addBox(0.18, 0.07, 0.18, mat.bulb, px, 1.43, pz);
    });
    // Slatted main vehicle gate + pedestrian wicket gate
    addBox(2.8, 1.12, 0.06, mat.darkMetal, 3.0, 0.6, 6.6);
    for (let i = 0; i < 8; i += 1) {
      addBox(2.65, 0.08, 0.09, mat.wood, 3.0, 0.18 + i * 0.125, 6.6);
    }
    addBox(1.2, 1.12, 0.07, mat.pine, -0.35, 0.6, 6.6);

    // ── Stepped plinth & main house volumes ─────────────────
    addBox(6.6, 0.44, 5.4, mat.stone, -0.25, 0.22, 0); // plinth
    // Entry steps
    addBox(2.1, 0.14, 0.5, mat.coping, -0.35, 0.07, 3.15);
    addBox(2.1, 0.28, 0.45, mat.coping, -0.35, 0.14, 2.82);

    // Ground floor
    addBox(6.0, 2.35, 4.7, mat.wallWarm, -0.25, 1.61, 0);
    // Stone cladding accent feature wall right of entry
    addBox(1.9, 2.35, 0.16, mat.stone, 1.78, 1.61, 2.41);

    // Ground-to-first floor slab + parapet edge
    addBox(6.8, 0.26, 5.5, mat.slab, -0.2, 2.91, 0.1);
    // Deep porch canopy over main entrance
    addBox(2.3, 0.18, 1.35, mat.clay, -0.35, 2.92, 2.85);
    // Recessed porch lights
    [-0.95, 0.25].forEach((lx) => {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), mat.bulb);
      b.position.set(lx, 2.82, 2.95);
      root.add(b);
    });

    // Main double teakwood entrance door
    addBox(1.22, 2.08, 0.14, mat.wood, -0.35, 1.48, 2.42);
    addBox(0.06, 0.58, 0.06, mat.brass, -0.14, 1.46, 2.52);
    addBox(0.06, 0.58, 0.06, mat.brass, -0.56, 1.46, 2.52);
    addBox(1.38, 0.08, 0.2, mat.darkMetal, -0.35, 2.56, 2.43);

    // Side carport canopy on right
    addBox(2.7, 0.16, 4.4, mat.slab, 3.85, 2.75, 0.4);
    addBox(0.14, 2.72, 0.14, mat.darkMetal, 5.0, 1.38, 2.35);
    addBox(0.14, 2.72, 0.14, mat.darkMetal, 5.0, 1.38, -1.55);

    // First floor volume
    addBox(5.8, 2.3, 4.6, mat.wall, -0.45, 4.19, -0.05);
    // Vertical terracotta architectural fin columns
    addBox(0.55, 5.15, 0.48, mat.clay, 2.55, 3.0, 2.25);
    addBox(0.5, 5.15, 0.45, mat.clay, -3.28, 3.0, 2.2);

    // Vertical teak louver privacy screen flanking upper balcony
    for (let i = 0; i < 7; i += 1) {
      addBox(0.07, 2.3, 0.24, mat.wood, 1.55 + i * 0.14, 4.19, 2.32);
    }

    // Main first-floor balcony deck + tempered glass railing
    addBox(4.45, 0.2, 1.35, mat.coping, -1.02, 3.08, 2.9);
    const railGlass = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.86, 0.04), mat.glassRail);
    railGlass.position.set(-1.02, 3.61, 3.52);
    root.add(railGlass);
    // Side glass returns
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.86, 1.24), mat.glassRail);
    railL.position.set(-3.16, 3.61, 2.9);
    root.add(railL);
    // Sleek dark metal handrails & vertical posts
    addBox(4.38, 0.05, 0.07, mat.darkMetal, -1.02, 4.05, 3.52);
    addBox(0.07, 0.05, 1.3, mat.darkMetal, -3.16, 4.05, 2.9);
    [-3.16, -2.08, -1.0, 0.08, 1.14].forEach((px) => {
      addBox(0.05, 0.9, 0.05, mat.darkMetal, px, 3.61, 3.52);
    });

    // Main roof slab + architectural parapet walls with stone coping
    addBox(6.55, 0.26, 5.45, mat.slab, -0.35, 5.47, 0.05);
    addBox(6.4, 0.56, 0.18, mat.wall, -0.35, 5.88, 2.66);
    addBox(6.4, 0.56, 0.18, mat.wall, -0.35, 5.88, -2.56);
    addBox(0.18, 0.56, 5.4, mat.wall, -3.46, 5.88, 0.05);
    addBox(0.18, 0.56, 5.4, mat.wall, 2.76, 5.88, 0.05);
    addBox(6.52, 0.06, 0.26, mat.coping, -0.35, 6.18, 2.66);
    addBox(6.52, 0.06, 0.26, mat.coping, -0.35, 6.18, -2.56);
    addBox(0.26, 0.06, 5.5, mat.coping, -3.46, 6.18, 0.05);
    addBox(0.26, 0.06, 5.5, mat.coping, 2.76, 6.18, 0.05);

    // Terrace staircase room + terracotta roof overhang
    addBox(3.15, 1.8, 2.9, mat.wallWarm, -1.45, 6.5, -0.65);
    addBox(3.75, 0.2, 3.5, mat.clay, -1.45, 7.5, -0.65);
    addBox(0.95, 1.8, 0.1, mat.pine, -0.05, 6.45, 0.82); // terrace exit door

    // Terrace teak pergola casting real crisp shadows
    for (let i = 0; i < 8; i += 1) {
      addBox(0.1, 0.12, 2.7, mat.wood, 0.35 + i * 0.32, 6.72, 1.05);
    }
    addBox(2.55, 0.14, 0.12, mat.darkMetal, 1.48, 6.62, 2.25);
    addBox(2.55, 0.14, 0.12, mat.darkMetal, 1.48, 6.62, -0.15);
    addBox(0.12, 1.15, 0.12, mat.darkMetal, 2.65, 6.08, 2.25);
    addBox(0.12, 1.15, 0.12, mat.darkMetal, 2.65, 6.08, -0.15);

    // Small rooftop solar water heater unit (realistic South Indian detail!)
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.15, 16), mat.steel);
    tank.rotation.z = Math.PI / 2;
    tank.position.set(1.4, 6.15, -1.45);
    tank.castShadow = true;
    root.add(tank);
    const panel = addBox(1.2, 0.06, 0.85, mat.solarPanel, 1.4, 5.9, -0.9);
    panel.rotation.x = 0.42;

    // ── Recessed windows on all four sides (true 360°!) ─────
    // Front
    addWindow(1.38, 1.32, -1.98, 1.65, 2.4);
    addWindow(1.05, 1.25, 1.78, 1.68, 2.52);
    addWindow(1.5, 1.38, -2.05, 4.25, 2.3);
    addWindow(1.32, 1.38, -0.15, 4.25, 2.3);
    addWindow(0.92, 0.85, -1.45, 6.55, 0.84);
    // Right side
    addWindow(1.25, 1.25, 2.78, 1.68, -0.65, Math.PI / 2);
    addWindow(1.35, 1.35, 2.48, 4.25, 0.2, Math.PI / 2);
    // Left side
    addWindow(1.3, 1.28, -3.28, 1.68, -0.45, -Math.PI / 2);
    addWindow(1.3, 1.35, -3.38, 4.25, 0.1, -Math.PI / 2);
    // Rear
    addWindow(1.35, 1.28, -1.55, 1.68, -2.38, Math.PI);
    addWindow(1.15, 1.28, 1.05, 1.68, -2.38, Math.PI);
    addWindow(1.4, 1.35, -1.45, 4.25, -2.38, Math.PI);
    addWindow(1.1, 1.2, 0.95, 4.25, -2.38, Math.PI);

    // ── Natural multi-cluster trees & landscaping ───────────
    const leafMats = [mat.leaf1, mat.leaf2, mat.leaf3];
    const addTree = (x, z, scale = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.scale.setScalar(scale);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.17, 1.85, 10), mat.bark);
      trunk.position.y = 0.92;
      trunk.castShadow = true;
      g.add(trunk);

      // Subtle angled limbs
      [[-0.3, 1.55, 0.2, 0.48], [0.35, 1.65, -0.2, -0.44]].forEach(([bx, by, bz, rz]) => {
        const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.95, 7), mat.bark);
        limb.position.set(bx, by, bz);
        limb.rotation.z = rz;
        limb.castShadow = true;
        g.add(limb);
      });

      // Layered multi-tone canopy clusters (natural silhouette, not lollipop balls)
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
      root.add(g);
    };

    addTree(-5.9, 3.0, 1.18);
    addTree(6.2, 1.2, 1.05);
    addTree(5.4, -4.4, 1.28);
    addTree(-5.6, -4.0, 1.0);

    // Low border shrubs along front bed & sides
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
      root.add(bush);
    });

    // Subtle balcony planter boxes
    [-2.4, 0.4].forEach((px) => {
      addBox(0.95, 0.28, 0.34, mat.coping, px, 3.32, 3.32);
      const plant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), mat.leaf2);
      plant.position.set(px - 0.18, 3.6, 3.32);
      plant.scale.set(1.2, 0.78, 0.9);
      root.add(plant);
      const plant2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 1), mat.leaf1);
      plant2.position.set(px + 0.22, 3.58, 3.32);
      plant2.scale.set(1.1, 0.75, 0.9);
      root.add(plant2);
    });

    // ── Responsive sizing ───────────────────────────────────
    const resize = () => {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 420;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    // ── Animation loop (pauses when off-screen) ─────────────
    let raf = 0;
    let visible = true;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(mount);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible) return;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // ── Cleanup ─────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resumeTimer);
      resizeObserver.disconnect();
      visibility.disconnect();
      controls.removeEventListener('start', onStart);
      controls.removeEventListener('end', onEnd);
      controls.dispose();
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
  }, []);

  return (
    <div
      className="house3d"
      ref={mountRef}
      role="img"
      aria-label="Interactive 360-degree 3D architectural model of a modern two-storey residence. Drag to rotate and scroll to zoom."
    />
  );
}
