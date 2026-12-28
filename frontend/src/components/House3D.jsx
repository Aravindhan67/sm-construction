import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Procedural modern house built entirely with Three.js primitives —
 * no external model files. Soft daylight palette tuned to blend into
 * the warm ivory (#FAF6EE) hero theme. Mouse parallax + idle motion,
 * pauses rendering off-screen, caps DPR at 2, reduced-motion aware.
 */
export default function House3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xfafaf8, 16, 32);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(8.6, 5.1, 10.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    // ── Soft daylight lighting ──────────────────────────────
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd0cc, 1.45));

    const sun = new THREE.DirectionalLight(0xfff4e0, 2.1);
    sun.position.set(7.5, 12, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 9;
    sun.shadow.camera.bottom = -9;
    sun.shadow.bias = -0.0005;
    sun.shadow.radius = 5;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xdeebf5, 0.72);
    fill.position.set(-8, 6.5, -6);
    scene.add(fill);

    const porchGlow = new THREE.PointLight(0xc4955a, 10, 8, 2);
    porchGlow.position.set(0, 1.6, 3.4);
    scene.add(porchGlow);

    // ── Materials (warm ivory, emerald #0B4F3A, amber #D9A441, terracotta #C96F4A) ─
    const mat = {
      ivory: new THREE.MeshStandardMaterial({ color: 0xfbf6ec, roughness: 0.88 }),
      ivoryWarm: new THREE.MeshStandardMaterial({ color: 0xf3e8d6, roughness: 0.88 }),
      terracotta: new THREE.MeshStandardMaterial({ color: 0xb27a56, roughness: 0.8 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x999891, roughness: 0.94 }),
      roof: new THREE.MeshStandardMaterial({ color: 0x4b4e4b, roughness: 0.88 }),
      emerald: new THREE.MeshStandardMaterial({ color: 0x1e3a34, roughness: 0.65 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x7c5a3e, roughness: 0.72 }),
      amber: new THREE.MeshStandardMaterial({ color: 0xb8864b, roughness: 0.5, metalness: 0.16 }),
      glass: new THREE.MeshStandardMaterial({
        color: 0xf5cf82,
        emissive: 0xd9a441,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.15,
      }),
      glassCool: new THREE.MeshStandardMaterial({
        color: 0xb7d2d4,
        emissive: 0x4c7a7d,
        emissiveIntensity: 0.14,
        roughness: 0.12,
        metalness: 0.35,
      }),
      leaf: new THREE.MeshStandardMaterial({ color: 0x4c8952, roughness: 0.9 }),
      leafDark: new THREE.MeshStandardMaterial({ color: 0x2f643e, roughness: 0.9 }),
      trunk: new THREE.MeshStandardMaterial({ color: 0x76563c, roughness: 0.95 }),
      ground: new THREE.MeshStandardMaterial({ color: 0xe6e7d4, roughness: 1 }),
      path: new THREE.MeshStandardMaterial({ color: 0xe3d2b3, roughness: 0.96 }),
      white: new THREE.MeshStandardMaterial({ color: 0xfffcf6, roughness: 0.86 }),
    };

    const house = new THREE.Group();
    scene.add(house);

    const box = (w, h, d, material, x, y, z, parent = house) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    // ── Ground, path, compound wall ─────────────────────────
    const ground = new THREE.Mesh(new THREE.CircleGeometry(8.5, 56), mat.ground);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const lawnRing = new THREE.Mesh(
      new THREE.RingGeometry(8.5, 9.05, 56),
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.85, transparent: true, opacity: 0.48 }),
    );
    lawnRing.rotation.x = -Math.PI / 2;
    lawnRing.position.y = 0.01;
    lawnRing.receiveShadow = true;
    scene.add(lawnRing);

    box(1.55, 0.06, 4.6, mat.path, 0, 0.03, 4.4, scene);
    box(7.6, 0.85, 0.18, mat.white, 0, 0.43, 6.1, scene); // front wall
    box(1.75, 0.95, 0.12, mat.emerald, 0, 0.48, 6.22, scene); // gate
    box(0.08, 0.95, 0.14, mat.amber, -0.88, 0.48, 6.22, scene);
    box(0.08, 0.95, 0.14, mat.amber, 0.88, 0.48, 6.22, scene);

    // ── The house ───────────────────────────────────────────
    box(5.6, 0.35, 4.6, mat.stone, 0, 0.18, 0); // plinth
    box(5.2, 2.1, 4.2, mat.ivoryWarm, 0, 1.4, 0); // ground floor
    box(5.2, 2.0, 4.2, mat.ivory, -0.25, 3.45, 0); // first floor
    box(3.4, 1.5, 3.2, mat.ivoryWarm, -0.9, 5.2, -0.3); // terrace room
    box(5.9, 0.22, 4.9, mat.roof, 0, 2.56, 0); // slab between floors
    box(5.9, 0.22, 4.9, mat.roof, -0.25, 4.56, 0); // main roof slab
    box(3.9, 0.2, 3.7, mat.terracotta, -0.9, 6.05, -0.3); // top roof

    // Terracotta accent fins
    box(0.55, 4.5, 0.35, mat.terracotta, 2.45, 2.6, 2.05);
    box(0.55, 4.5, 0.35, mat.terracotta, -2.75, 2.6, 2.05);
    box(1.5, 2.1, 0.18, mat.stone, 1.55, 1.4, 2.16); // stone cladding

    // Balcony + railing
    box(3.6, 0.18, 1.15, mat.ivory, -0.4, 2.72, 2.65);
    for (let i = 0; i < 9; i += 1) {
      box(0.05, 0.62, 0.05, mat.wood, -2.05 + i * 0.41, 3.12, 3.18);
    }
    box(3.6, 0.07, 0.09, mat.wood, -0.4, 3.45, 3.18);

    // Pergola over the terrace
    for (let i = 0; i < 6; i += 1) {
      box(0.12, 0.1, 2.2, mat.wood, 1.15 + i * 0.34, 4.95, 1.2);
    }
    box(0.14, 0.55, 0.14, mat.wood, 1.2, 4.65, 2.15);
    box(0.14, 0.55, 0.14, mat.wood, 2.8, 4.65, 2.15);

    // Windows + door
    const windowPane = (w, h, x, y, z, material = mat.glass) => {
      box(w + 0.14, h + 0.14, 0.07, mat.wood, x, y, z);
      box(w, h, 0.09, material, x, y, z + 0.01);
    };
    windowPane(1.15, 1.25, -1.65, 1.55, 2.12);
    windowPane(1.0, 1.25, 1.55, 1.55, 2.27, mat.glassCool);
    windowPane(1.3, 1.2, -1.7, 3.6, 2.12);
    windowPane(1.05, 1.2, 0.55, 3.6, 2.12);
    windowPane(0.95, 0.95, -0.9, 5.3, 1.32);
    windowPane(1.0, 1.15, 2.62, 3.6, 0.4);
    house.children[house.children.length - 1].rotation.y = Math.PI / 2;
    house.children[house.children.length - 2].rotation.y = Math.PI / 2;

    box(1.05, 1.95, 0.12, mat.emerald, 0, 1.32, 2.14); // front door
    box(0.09, 0.18, 0.09, mat.amber, 0.36, 1.3, 2.24); // brass handle
    box(1.7, 0.16, 0.95, mat.terracotta, 0, 2.42, 2.5); // porch canopy

    // ── Trees & bushes ──────────────────────────────────────
    const tree = (x, z, scale = 1) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.scale.setScalar(scale);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.1, 8), mat.trunk);
      trunk.position.y = 0.55;
      trunk.castShadow = true;
      g.add(trunk);
      const blobs = [
        [0, 1.65, 0, 0.85, mat.leaf],
        [-0.5, 1.3, 0.2, 0.58, mat.leafDark],
        [0.5, 1.35, -0.15, 0.62, mat.leaf],
        [0.1, 2.15, 0.1, 0.55, mat.leafDark],
      ];
      blobs.forEach(([bx, by, bz, r, m]) => {
        const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m);
        s.position.set(bx, by, bz);
        s.castShadow = true;
        g.add(s);
      });
      scene.add(g);
      return g;
    };
    const trees = [
      tree(-4.6, 2.6, 1.25),
      tree(4.7, 1.8, 1.05),
      tree(4.2, -2.8, 1.35),
      tree(-4.4, -2.6, 0.95),
    ];

    [[-3.1, 3.6], [3.2, 3.7], [-3.4, 0.6], [3.5, -0.4]].forEach(([x, z]) => {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), mat.leafDark);
      bush.position.set(x, 0.34, z);
      bush.scale.y = 0.75;
      bush.castShadow = true;
      scene.add(bush);
    });

    // Subtle sunlit dust motes
    const particleCount = 64;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = Math.random() * 5.8 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({ color: 0xd9a441, size: 0.06, transparent: true, opacity: 0.5 }),
    );
    scene.add(particles);

    // ── Sizing ──────────────────────────────────────────────
    const resize = () => {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 480;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    // ── Interaction: mouse parallax (desktop fine pointer only) ─
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (event) => {
      const rect = mount.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    if (!reducedMotion && isFinePointer) {
      mount.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    // ── Animation loop (pauses when off-screen) ─────────────
    const clock = new THREE.Clock();
    let raf = 0;
    let visible = true;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(mount);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();

      if (!reducedMotion) {
        house.rotation.y = Math.sin(t * 0.16) * 0.4 + targetX * 0.16;
        house.position.y = Math.sin(t * 0.78) * 0.04;
        particles.rotation.y = t * 0.022;
        particles.position.y = Math.sin(t * 0.48) * 0.16;
        trees.forEach((tr, i) => {
          tr.rotation.z = Math.sin(t * 0.85 + i * 1.7) * 0.014;
        });
        porchGlow.intensity = 9.5 + Math.sin(t * 2.0) * 1.6;
      }

      camera.position.x += (8.6 + targetX * 1.35 - camera.position.x) * 0.045;
      camera.position.y += (5.1 - targetY * 0.95 - camera.position.y) * 0.045;
      camera.lookAt(0, 2.05, 0);
      renderer.render(scene, camera);
    };
    animate();

    // ── Cleanup ─────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      mount.removeEventListener('pointermove', onPointerMove);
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
      aria-label="3D model of a modern two-storey home built by S.M Engineering and Construction"
    />
  );
}
