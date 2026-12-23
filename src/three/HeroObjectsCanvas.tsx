import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  afterDrawPaced,
  createRadialShadowTexture,
  detectSoftwareWebGL,
  prefersReducedMotion,
} from './webglUtils';

/**
 * Interactive 3D Floating Camera & Creative Objects Hero Stage
 * Preserves the pastel creative studio homepage aesthetic with
 * composite multi-part procedural Three.js models & subtle mouse parallax.
 */
export function HeroObjectsCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reducedMotion = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 460;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (!isSoftwareGl) {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmremGenerator.dispose();
    }

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 1.3, 6.8);
    camera.lookAt(0, 0.15, 0);

    // Warm/cool 3-point studio lighting
    const hemi = new THREE.HemisphereLight(0xfdfcf9, 0xe7d9ce, isSoftwareGl ? 1.35 : 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.0);
    keyLight.position.set(4.5, 6.5, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe7a2ca, 0.9);
    rimLight.position.set(-4.5, 3.0, -3.0);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x80d6b7, 0.55);
    fillLight.position.set(3.5, -2.0, 2.5);
    scene.add(fillLight);

    // Disposable resource tracking
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // ------------------------------------------------------------------
    // 1. COMPOSITE HERO VINTAGE CAMERA (8+ parts)
    // ------------------------------------------------------------------
    const cameraGroup = new THREE.Group();
    cameraGroup.position.set(0, 0.35, 0.25);

    const plumLeatherMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x342d36, roughness: 0.72, metalness: 0.08 }),
    );
    const brushedBrassMat = trackMat(
      isSoftwareGl
        ? new THREE.MeshStandardMaterial({ color: 0xe5bf45, metalness: 0.55, roughness: 0.28 })
        : new THREE.MeshPhysicalMaterial({
            color: 0xe5bf45,
            metalness: 0.88,
            roughness: 0.22,
            clearcoat: 0.3,
          }),
    );
    const creamMetalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf1e9df, metalness: 0.28, roughness: 0.35 }),
    );
    const lensGlassMat = trackMat(
      isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: 0xb9a4d0,
            metalness: 0.2,
            roughness: 0.14,
            transparent: true,
            opacity: 0.88,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xb9a4d0,
            metalness: 0.15,
            roughness: 0.08,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.88,
          }),
    );
    const pinkAccentMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe7a2ca, roughness: 0.4, metalness: 0.12 }),
    );
    const mintAccentMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x80d6b7, roughness: 0.42, metalness: 0.1 }),
    );
    const lavenderAccentMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb9a4d0, roughness: 0.45, metalness: 0.1 }),
    );

    // Body main chassis
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 1.32, 0.96)), plumLeatherMat);
    body.castShadow = !isSoftwareGl;
    cameraGroup.add(body);

    // Top brushed cream plate
    const topPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.18, 0.28, 0.98)), creamMetalMat);
    topPlate.position.y = 0.68;
    cameraGroup.add(topPlate);

    // Viewfinder prism dome
    const prism = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.34, 0.72)), creamMetalMat);
    prism.position.set(0, 0.96, -0.04);
    cameraGroup.add(prism);

    // Viewfinder glass
    const vfGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.18, 0.08)), lensGlassMat);
    vfGlass.position.set(0, 0.96, 0.33);
    cameraGroup.add(vfGlass);

    // Shutter dial & pink button
    const dial = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 24)),
      brushedBrassMat,
    );
    dial.position.set(-0.68, 0.88, 0.08);
    cameraGroup.add(dial);

    const shutterBtn = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 20)),
      pinkAccentMat,
    );
    shutterBtn.position.set(0.72, 0.86, 0.14);
    cameraGroup.add(shutterBtn);

    // Outer lens barrel
    const lensRingOuter = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 0.46, 32)),
      brushedBrassMat,
    );
    lensRingOuter.rotation.x = Math.PI / 2;
    lensRingOuter.position.set(0, -0.02, 0.65);
    cameraGroup.add(lensRingOuter);

    // Inner lens barrel
    const lensRingInner = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.44, 0.46, 0.26, 32)),
      plumLeatherMat,
    );
    lensRingInner.rotation.x = Math.PI / 2;
    lensRingInner.position.set(0, -0.02, 0.92);
    cameraGroup.add(lensRingInner);

    // Optical glass front element
    const lensOptic = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.36, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      lensGlassMat,
    );
    lensOptic.rotation.x = Math.PI / 2;
    lensOptic.position.set(0, -0.02, 0.88);
    cameraGroup.add(lensOptic);

    masterGroup.add(cameraGroup);

    // ------------------------------------------------------------------
    // 2. FLOATING CREATIVE SATELLITE OBJECTS (Clapperboard, Book, Film Reel, Prism)
    // ------------------------------------------------------------------
    const bookGroup = new THREE.Group();
    bookGroup.position.set(-1.95, 0.95, -0.45);
    bookGroup.rotation.set(0.22, 0.4, -0.18);
    const bookCover = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.76, 1.02, 0.2)),
      pinkAccentMat,
    );
    const bookPages = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.68, 0.94, 0.15)),
      creamMetalMat,
    );
    bookPages.position.x = 0.03;
    const bookBand = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.78, 0.08, 0.22)),
      brushedBrassMat,
    );
    bookBand.position.y = 0.28;
    bookGroup.add(bookCover, bookPages, bookBand);
    masterGroup.add(bookGroup);

    const clapGroup = new THREE.Group();
    clapGroup.position.set(2.05, 0.78, -0.35);
    clapGroup.rotation.set(-0.15, -0.45, 0.14);
    const slate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.95, 0.68, 0.08)),
      plumLeatherMat,
    );
    const clapArm = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.96, 0.14, 0.09)),
      brushedBrassMat,
    );
    clapArm.position.set(0, 0.44, 0);
    clapArm.rotation.z = 0.18;
    const slateStripe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.75, 0.06, 0.095)),
      mintAccentMat,
    );
    slateStripe.position.y = -0.05;
    clapGroup.add(slate, clapArm, slateStripe);
    masterGroup.add(clapGroup);

    const prismGroup = new THREE.Group();
    prismGroup.position.set(-1.65, -0.95, 0.45);
    const crystal = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.42, 0)),
      lavenderAccentMat,
    );
    const orbitRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.58, 0.03, 12, 36)),
      brushedBrassMat,
    );
    orbitRing.rotation.x = Math.PI / 2.4;
    prismGroup.add(crystal, orbitRing);
    masterGroup.add(prismGroup);

    const reelGroup = new THREE.Group();
    reelGroup.position.set(1.78, -0.88, 0.35);
    reelGroup.rotation.set(0.35, -0.3, 0.1);
    const reelRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.46, 0.06, 12, 32)),
      mintAccentMat,
    );
    const reelHub = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 20)),
      brushedBrassMat,
    );
    reelHub.rotation.x = Math.PI / 2;
    const reelSpoke1 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.84, 0.06, 0.04)),
      plumLeatherMat,
    );
    const reelSpoke2 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.84, 0.04)),
      plumLeatherMat,
    );
    reelGroup.add(reelRim, reelHub, reelSpoke1, reelSpoke2);
    masterGroup.add(reelGroup);

    // Soft contact shadow disc
    const shadowTex = createRadialShadowTexture();
    textures.push(shadowTex);
    const contactPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(4.4, 2.2)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        }),
      ),
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.set(0, -1.65, 0);
    scene.add(contactPlane);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 460;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let disposed = false;
    let rafId = 0;
    const timers: number[] = [];
    const startTime = performance.now();
    let lastTime = startTime;

    const animate = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) * 0.001, 0.1);
      const t = (now - startTime) * 0.001;
      lastTime = now;

      if (!reducedMotion) {
        cameraGroup.position.y = 0.35 + Math.sin(t * 1.1) * 0.09;
        cameraGroup.rotation.y = THREE.MathUtils.damp(
          cameraGroup.rotation.y,
          pointerX * 0.28 + Math.sin(t * 0.45) * 0.12,
          4.5,
          dt,
        );
        cameraGroup.rotation.x = THREE.MathUtils.damp(
          cameraGroup.rotation.x,
          -pointerY * 0.16,
          4.5,
          dt,
        );

        bookGroup.position.y = 0.95 + Math.sin(t * 1.25 + 1.0) * 0.11;
        bookGroup.rotation.y = 0.4 + Math.sin(t * 0.6) * 0.14;

        clapGroup.position.y = 0.78 + Math.cos(t * 1.15 + 0.6) * 0.1;
        clapGroup.rotation.z = 0.14 + Math.sin(t * 0.8) * 0.08;

        prismGroup.position.y = -0.95 + Math.sin(t * 1.3 + 2.2) * 0.1;
        crystal.rotation.y += dt * 0.6;
        orbitRing.rotation.z -= dt * 0.4;

        reelGroup.position.y = -0.88 + Math.cos(t * 1.05 + 1.5) * 0.1;
        reelGroup.rotation.z += dt * 0.35;
      }

      renderer.render(scene, camera);

      if (reducedMotion) return;

      if (isSoftwareGl) {
        afterDrawPaced(renderer, animate, (id) => timers.push(id), 90);
      } else {
        rafId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      timers.forEach((id) => clearTimeout(id));
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="relative w-full h-[360px] lg:h-full lg:min-h-[480px] rounded-2xl border border-[#765C48]/15 bg-[#F5F0E8] overflow-hidden"
      data-testid="hero-3d-stage"
    >
      {webglUnavailable ? (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
          <p className="font-serif text-3xl text-[#342D36] mb-2">Creative Objects Stage</p>
          <p className="text-sm text-[#817786] max-w-sm">
            Interactive 3D camera, studio book, clapperboard, and prism objects are ready when WebGL is enabled.
          </p>
        </div>
      ) : (
        <div
          ref={mountRef}
          className="w-full h-full"
          aria-label="Interactive 3D floating vintage camera, studio book, film clapperboard, and creative prism"
          role="img"
        />
      )}
      <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-[#817786]">
        <span>Move pointer to tilt studio objects</span>
        <span className="font-mono text-[11px] text-[#765C48]">04 / Studio Objects</span>
      </div>
    </div>
  );
}
