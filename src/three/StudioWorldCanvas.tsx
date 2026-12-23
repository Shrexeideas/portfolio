import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BOOKSHELF_VOLUMES,
  GRAPHIC_DESIGN_CARDS,
  PHOTOGRAPHY_ITEMS,
  TECH_HANGING_CARDS,
  type RoomId,
  type TechCategory,
} from '../data/portfolioData';
import {
  dampCameraPose,
  dampScalar,
  getRoomPose,
  poseDistance,
  type CameraPose,
} from '../studio/portfolioLogic';
import {
  afterDrawPaced,
  createBookCoverTexture,
  createLabeledCardTexture,
  createParquetFloorTexture,
  createPegboardTexture,
  createPlasterWallTexture,
  createRadialShadowTexture,
  createWarmWoodTexture,
  createWovenRugTexture,
  detectSoftwareWebGL,
  prefersReducedMotion,
} from './webglUtils';

interface HoveredHint {
  label: string;
  subtitle: string;
  x: number;
  y: number;
}

interface InteractableMeta {
  id: string;
  label: string;
  subtitle: string;
  type:
    | 'room-book'
    | 'photo'
    | 'design-card'
    | 'tech-card'
    | 'film-corner'
    | 'desk'
    | 'contact-card';
  roomId: RoomId;
  itemId?: string;
  techCategory?: TechCategory;
}

interface StudioWorldCanvasProps {
  activeRoom: RoomId;
  cameraResetNonce: number;
  onEnterRoom: (roomId: RoomId) => void;
  onSelectPhoto: (photoId?: string) => void;
  onSelectDesignCard: (cardId: string) => void;
  onSelectTechCard: (category: TechCategory, projectId?: string) => void;
  onSelectFilmRoom: () => void;
  onOpenContact: () => void;
}

export default function StudioWorldCanvas({
  activeRoom,
  cameraResetNonce,
  onEnterRoom,
  onSelectPhoto,
  onSelectDesignCard,
  onSelectTechCard,
  onSelectFilmRoom,
  onOpenContact,
}: StudioWorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredHint, setHoveredHint] = useState<HoveredHint | null>(null);

  const activeRoomRef = useRef<RoomId>(activeRoom);
  const resetNonceRef = useRef<number>(cameraResetNonce);
  const callbacksRef = useRef({
    onEnterRoom,
    onSelectPhoto,
    onSelectDesignCard,
    onSelectTechCard,
    onSelectFilmRoom,
    onOpenContact,
  });
  callbacksRef.current = {
    onEnterRoom,
    onSelectPhoto,
    onSelectDesignCard,
    onSelectTechCard,
    onSelectFilmRoom,
    onOpenContact,
  };

  const targetPoseRef = useRef<CameraPose>(getRoomPose(activeRoom));
  const animatingPoseRef = useRef<boolean>(false);
  const activeVolumeIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeRoomRef.current = activeRoom;
    targetPoseRef.current = getRoomPose(activeRoom);
    animatingPoseRef.current = true;
    const matchedVol = BOOKSHELF_VOLUMES.find((v) => v.roomId === activeRoom);
    activeVolumeIdRef.current = matchedVol ? matchedVol.id : null;
  }, [activeRoom, cameraResetNonce]);

  useEffect(() => {
    if (resetNonceRef.current !== cameraResetNonce) {
      resetNonceRef.current = cameraResetNonce;
      targetPoseRef.current = getRoomPose(activeRoomRef.current);
      animatingPoseRef.current = true;
    }
  }, [cameraResetNonce]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduced = prefersReducedMotion();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F3EDE4');
    scene.fog = new THREE.FogExp2('#F3EDE4', 0.015);

    const initialPose = getRoomPose(activeRoomRef.current);
    const isNarrow = width < 768;
    const camera = new THREE.PerspectiveCamera(
      isNarrow ? initialPose.fov + 8 : initialPose.fov,
      width / height,
      0.15,
      70,
    );
    camera.position.set(
      initialPose.position[0],
      initialPose.position[1] + (reduced ? 0 : 1.05),
      initialPose.position[2] + (reduced ? 0 : 2.5),
    );
    animatingPoseRef.current = !reduced;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    let envTarget: THREE.WebGLRenderTarget | null = null;
    if (!isSoftwareGl) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPose.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.minDistance = 2.6;
    controls.maxDistance = 15.8;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.panSpeed = 0.65;
    controls.rotateSpeed = 0.6;
    controls.zoomSpeed = 0.75;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };

    let userDragging = false;
    controls.addEventListener('start', () => {
      userDragging = true;
      animatingPoseRef.current = false;
    });
    controls.addEventListener('end', () => {
      userDragging = false;
    });

    // ------------------------------------------------------------------
    // WARM LAYERED STUDIO LIGHTING
    // ------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight('#FFFDF8', '#BCA595', 0.92);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFE4C2', 1.55);
    sunLight.position.set(7.5, 10.8, 7.2);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 28;
      sunLight.shadow.camera.left = -12;
      sunLight.shadow.camera.right = 12;
      sunLight.shadow.camera.top = 12;
      sunLight.shadow.camera.bottom = -12;
      sunLight.shadow.bias = -0.0007;
    }
    scene.add(sunLight);

    const deskLampLight = new THREE.PointLight('#FFCF8C', 1.7, 7.5, 1.8);
    deskLampLight.position.set(-0.65, 2.35, -1.75);
    scene.add(deskLampLight);

    const shelfWarmLight = new THREE.PointLight('#FFE6BE', 1.15, 7.2, 1.9);
    shelfWarmLight.position.set(0.55, 4.1, -3.7);
    scene.add(shelfWarmLight);

    const techGlowLight = new THREE.PointLight('#80D6B7', 1.25, 7.5, 2);
    techGlowLight.position.set(7.1, 2.5, -1.3);
    scene.add(techGlowLight);

    // Track disposable assets
    const disposables: Array<{ dispose: () => void }> = envTarget ? [envTarget] : [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const parquetTex = track(createParquetFloorTexture(renderer));
    const plasterTex = track(createPlasterWallTexture());
    const rugTex = track(createWovenRugTexture());
    const pegboardTex = track(createPegboardTexture());
    const warmWoodTex = track(createWarmWoodTexture('#9C7557', '#74523A', renderer));
    warmWoodTex.repeat.set(2, 2);
    const darkWalnutTex = track(createWarmWoodTexture('#6A4B36', '#4A3121', renderer));
    const shadowBlobTex = track(createRadialShadowTexture());

    const warmWoodMat = track(
      new THREE.MeshStandardMaterial({ map: warmWoodTex, roughness: 0.56, metalness: 0.05 }),
    );
    const walnutMat = track(
      new THREE.MeshStandardMaterial({ map: darkWalnutTex, roughness: 0.48, metalness: 0.08 }),
    );
    const creamWallMat = track(
      new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.9, metalness: 0.02 }),
    );
    const wainscotMat = track(
      new THREE.MeshStandardMaterial({ color: '#E9DFD2', roughness: 0.72, metalness: 0.02 }),
    );
    const trimMat = track(
      new THREE.MeshStandardMaterial({ color: '#DED2C3', roughness: 0.65 }),
    );
    const brassMat = track(
      new THREE.MeshStandardMaterial({ color: '#D9B14C', roughness: 0.26, metalness: 0.82 }),
    );
    const plumMat = track(
      new THREE.MeshStandardMaterial({ color: '#342D36', roughness: 0.44, metalness: 0.14 }),
    );
    const terracottaMat = track(
      new THREE.MeshStandardMaterial({ color: '#CF8F78', roughness: 0.78 }),
    );
    const leafMat = track(
      new THREE.MeshStandardMaterial({ color: '#78BF9D', roughness: 0.58 }),
    );
    const darkLeafMat = track(
      new THREE.MeshStandardMaterial({ color: '#589C7D', roughness: 0.6 }),
    );
    const boucleMat = track(
      new THREE.MeshStandardMaterial({ color: '#FAF4EC', roughness: 0.94 }),
    );

    // Helper for soft contact shadow under furniture
    const addContactShadow = (parent: THREE.Object3D, w: number, d: number, x = 0, z = 0) => {
      const plane = new THREE.Mesh(
        track(new THREE.PlaneGeometry(w, d)),
        track(
          new THREE.MeshBasicMaterial({
            map: shadowBlobTex,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
          }),
        ),
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(x, 0.014, z);
      parent.add(plane);
    };

    // Helper for sculptural botanical plant
    const createBotanicalPlant = (scale = 1): THREE.Group => {
      const pGroup = new THREE.Group();
      const pot = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.24 * scale, 0.17 * scale, 0.36 * scale, 16)),
        terracottaMat,
      );
      pot.position.y = 0.18 * scale;
      pot.castShadow = !isSoftwareGl;
      pGroup.add(pot);

      const soil = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.21 * scale, 0.21 * scale, 0.04 * scale, 14)),
        walnutMat,
      );
      soil.position.y = 0.35 * scale;
      pGroup.add(soil);

      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const heightOffset = (i % 3) * 0.14 * scale;
        const stem = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.014 * scale, 0.018 * scale, (0.35 + (i % 3) * 0.12) * scale, 6)),
          darkLeafMat,
        );
        stem.position.set(Math.cos(ang) * 0.06 * scale, 0.45 * scale + heightOffset * 0.5, Math.sin(ang) * 0.06 * scale);
        stem.rotation.z = -Math.cos(ang) * 0.28;
        stem.rotation.x = Math.sin(ang) * 0.28;
        pGroup.add(stem);

        const leaf = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.13 * scale, 10, 10)),
          i % 2 === 0 ? leafMat : darkLeafMat,
        );
        leaf.scale.set(0.85, 1.45, 0.35);
        leaf.position.set(Math.cos(ang) * 0.16 * scale, 0.62 * scale + heightOffset, Math.sin(ang) * 0.16 * scale);
        leaf.rotation.set(0.4, ang, 0.25);
        leaf.castShadow = !isSoftwareGl;
        pGroup.add(leaf);
      }
      return pGroup;
    };

    // ------------------------------------------------------------------
    // INTERACTABLES REGISTRY
    // ------------------------------------------------------------------
    const interactableObjects: THREE.Object3D[] = [];
    const interactableMetaMap = new Map<string, InteractableMeta>();

    const registerInteractable = (mesh: THREE.Object3D, meta: InteractableMeta) => {
      mesh.userData.interactId = meta.id;
      interactableObjects.push(mesh);
      interactableMetaMap.set(meta.id, meta);
    };

    // ------------------------------------------------------------------
    // ARCHITECTURAL SHELL (Parquet Floor, Wainscoting Walls, Ceiling Beams, Rug)
    // ------------------------------------------------------------------
    const floorMat = track(
      new THREE.MeshStandardMaterial({ map: parquetTex, roughness: 0.7, metalness: 0.05 }),
    );
    const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(24, 20)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    // Woven Patterned Rug with Braided Fringe
    const rug = new THREE.Mesh(
      track(new THREE.BoxGeometry(7.6, 0.025, 5.4)),
      track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.94 })),
    );
    rug.position.set(0.15, 0.026, -0.35);
    rug.receiveShadow = !isSoftwareGl;
    scene.add(rug);

    [-3.68, 3.98].forEach((fx) => {
      const fringe = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.16, 0.015, 5.3)),
        boucleMat,
      );
      fringe.position.set(fx, 0.02, -0.35);
      scene.add(fringe);
    });

    // Walls
    const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(20, 7.6, 0.3)), creamWallMat);
    backWall.position.set(0, 3.8, -6.2);
    backWall.receiveShadow = !isSoftwareGl;
    scene.add(backWall);

    const westWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 7.6, 16)), creamWallMat);
    westWall.position.set(-9.2, 3.8, 1.5);
    westWall.receiveShadow = !isSoftwareGl;
    scene.add(westWall);

    const eastWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 7.6, 16)), creamWallMat);
    eastWall.position.set(9.2, 3.8, 1.5);
    eastWall.receiveShadow = !isSoftwareGl;
    scene.add(eastWall);

    // Wainscoting paneling & Chair Rail along lower 1.25m of all walls
    const backWainscot = new THREE.Mesh(track(new THREE.BoxGeometry(19.6, 1.18, 0.08)), wainscotMat);
    backWainscot.position.set(0, 0.62, -6.02);
    scene.add(backWainscot);
    const backRail = new THREE.Mesh(track(new THREE.BoxGeometry(19.6, 0.09, 0.14)), trimMat);
    backRail.position.set(0, 1.24, -6.0);
    scene.add(backRail);

    const westWainscot = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.18, 15.6)), wainscotMat);
    westWainscot.position.set(-9.02, 0.62, 1.5);
    scene.add(westWainscot);
    const westRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.09, 15.6)), trimMat);
    westRail.position.set(-9.0, 1.24, 1.5);
    scene.add(westRail);

    const eastWainscot = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.18, 15.6)), wainscotMat);
    eastWainscot.position.set(9.02, 0.62, 1.5);
    scene.add(eastWainscot);
    const eastRail = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.09, 15.6)), trimMat);
    eastRail.position.set(9.0, 1.24, 1.5);
    scene.add(eastRail);

    // Wainscot decorative panel frames along back wall
    for (let px = -7.8; px <= 7.8; px += 2.6) {
      const panel = new THREE.Mesh(track(new THREE.BoxGeometry(2.0, 0.72, 0.03)), trimMat);
      panel.position.set(px, 0.64, -5.97);
      scene.add(panel);
    }

    // Warm Wooden Ceiling Beams & Fairy Light Garland
    [-3.5, 0, 3.5].forEach((bx) => {
      const beam = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.28, 15)), walnutMat);
      beam.position.set(bx, 6.8, 0.8);
      scene.add(beam);
    });

    const bulbMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FFF6D6',
        emissive: '#FFD68A',
        emissiveIntensity: 0.9,
        roughness: 0.2,
      }),
    );
    const garlandWirePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const gx = -7.0 + i * 1.0;
      const gy = 5.45 - Math.sin((i / 14) * Math.PI) * 0.45;
      garlandWirePoints.push(new THREE.Vector3(gx, gy, -5.85));
      if (i > 0 && i < 14) {
        const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 8)), bulbMat);
        bulb.position.set(gx, gy - 0.06, -5.85);
        scene.add(bulb);
      }
    }
    const garlandCurve = new THREE.CatmullRomCurve3(garlandWirePoints);
    const garlandWire = new THREE.Mesh(
      track(new THREE.TubeGeometry(garlandCurve, 28, 0.012, 6, false)),
      plumMat,
    );
    scene.add(garlandWire);

    // ------------------------------------------------------------------
    // ARCHED SUNLIT WINDOW WITH CURTAINS, SILL & LIGHT SHAFTS (Back-Right)
    // ------------------------------------------------------------------
    const windowGroup = new THREE.Group();
    windowGroup.position.set(4.85, 3.3, -5.98);
    const windowGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: '#FFF9ED',
        emissive: '#FFE8BD',
        emissiveIntensity: 0.72,
        roughness: 0.15,
      }),
    );
    const windowPane = new THREE.Mesh(track(new THREE.PlaneGeometry(2.15, 2.8)), windowGlowMat);
    windowGroup.add(windowPane);
    const windowArch = new THREE.Mesh(
      track(new THREE.CircleGeometry(1.075, 24, 0, Math.PI)),
      windowGlowMat,
    );
    windowArch.position.y = 1.4;
    windowGroup.add(windowArch);

    const mullionV = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 3.85, 0.08)), walnutMat);
    mullionV.position.set(0, 0.45, 0.03);
    windowGroup.add(mullionV);
    const mullionH = new THREE.Mesh(track(new THREE.BoxGeometry(2.2, 0.08, 0.08)), walnutMat);
    mullionH.position.set(0, 0.1, 0.03);
    windowGroup.add(mullionH);
    const windowSill = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.12, 0.34)), warmWoodMat);
    windowSill.position.set(0, -1.42, 0.14);
    windowGroup.add(windowSill);

    // Curtain rod & soft dusty-pink/cream drapes
    const curtainRod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 2.9, 10)), brassMat);
    curtainRod.rotation.z = Math.PI / 2;
    curtainRod.position.set(0, 2.58, 0.12);
    windowGroup.add(curtainRod);

    const drapeMat = track(new THREE.MeshStandardMaterial({ color: '#EBD9DF', roughness: 0.88 }));
    [-1.18, 1.18].forEach((dx) => {
      const drape = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.25, 3.9, 12)), drapeMat);
      drape.scale.set(1, 1, 0.55);
      drape.position.set(dx, 0.62, 0.12);
      windowGroup.add(drape);
    });

    // Subtle sunlit volume shaft angled into the room
    const sunShaft = new THREE.Mesh(
      track(new THREE.ConeGeometry(1.4, 5.2, 16, 1, true)),
      track(
        new THREE.MeshBasicMaterial({
          color: '#FFF0CB',
          transparent: true,
          opacity: 0.075,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      ),
    );
    sunShaft.position.set(-0.6, -1.0, 2.2);
    sunShaft.rotation.set(Math.PI * 0.38, 0, -0.22);
    windowGroup.add(sunShaft);
    scene.add(windowGroup);

    // Small sill potted succulent
    const sillPlant = createBotanicalPlant(0.42);
    sillPlant.position.set(5.45, 1.94, -5.8);
    scene.add(sillPlant);

    // ------------------------------------------------------------------
    // CENTERPIECE: STAR-ATLAS INTERACTIVE BOOKSHELF (Back Center)
    // ------------------------------------------------------------------
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(0.65, 0, -5.32);
    scene.add(shelfGroup);
    addContactShadow(shelfGroup, 4.2, 1.35, 0, 0.15);

    const shelfWidth = 3.85;
    const shelfHeight = 4.85;
    const shelfDepth = 0.92;

    const shelfBack = new THREE.Mesh(
      track(new THREE.BoxGeometry(shelfWidth, shelfHeight, 0.12)),
      walnutMat,
    );
    shelfBack.position.set(0, shelfHeight / 2, -shelfDepth / 2);
    shelfGroup.add(shelfBack);

    [-shelfWidth / 2 + 0.09, shelfWidth / 2 - 0.09].forEach((sx) => {
      const side = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.18, shelfHeight, shelfDepth)),
        warmWoodMat,
      );
      side.position.set(sx, shelfHeight / 2, 0);
      side.castShadow = !isSoftwareGl;
      shelfGroup.add(side);
    });

    // Crown molding & arched top pediment
    const crown = new THREE.Mesh(
      track(new THREE.BoxGeometry(shelfWidth + 0.3, 0.18, shelfDepth + 0.16)),
      walnutMat,
    );
    crown.position.set(0, shelfHeight + 0.06, 0.04);
    shelfGroup.add(crown);

    const shelfYLevels = [0.28, 1.38, 2.48, 3.58];
    shelfYLevels.forEach((sy) => {
      const board = new THREE.Mesh(
        track(new THREE.BoxGeometry(shelfWidth - 0.1, 0.11, shelfDepth)),
        warmWoodMat,
      );
      board.position.set(0, sy, 0);
      board.castShadow = !isSoftwareGl;
      board.receiveShadow = !isSoftwareGl;
      shelfGroup.add(board);

      // Small brass edge trim strip on each shelf
      const brassStrip = new THREE.Mesh(
        track(new THREE.BoxGeometry(shelfWidth - 0.22, 0.02, 0.02)),
        brassMat,
      );
      brassStrip.position.set(0, sy, shelfDepth / 2 + 0.005);
      shelfGroup.add(brassStrip);
    });

    // Richly varied decorative ambient books (vertical + horizontal stacks)
    const ambientColors = [
      '#D6C4B8',
      '#C6B7CE',
      '#E2C9B5',
      '#A9BFA8',
      '#D79CB7',
      '#C9B199',
      '#8FA9A0',
    ];
    const decoGeo = track(new THREE.BoxGeometry(0.16, 0.72, 0.52));
    for (let s = 0; s < 4; s++) {
      const yBase = shelfYLevels[s] + 0.055;
      for (let b = 0; b < 5; b++) {
        const xPos = -1.48 + b * 0.21 + (s % 2 === 0 ? 0 : 1.9);
        const decoMat = track(
          new THREE.MeshStandardMaterial({
            color: ambientColors[(s * 5 + b) % ambientColors.length],
            roughness: 0.76,
          }),
        );
        const decoBook = new THREE.Mesh(decoGeo, decoMat);
        const hScale = 0.84 + ((s + b) % 3) * 0.13;
        decoBook.scale.set(1, hScale, 1);
        decoBook.position.set(xPos, yBase + (0.72 * hScale) / 2, 0.04);
        decoBook.rotation.z = (b + s) % 3 === 0 ? 0.06 : -0.02;
        shelfGroup.add(decoBook);
      }

      // Horizontal stacked books on opposite corner of shelf
      const stackX = s % 2 === 0 ? 1.25 : -1.25;
      for (let h = 0; h < 2; h++) {
        const stackBook = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.58, 0.11, 0.44)),
          track(
            new THREE.MeshStandardMaterial({
              color: ambientColors[(s + h + 2) % ambientColors.length],
              roughness: 0.72,
            }),
          ),
        );
        stackBook.position.set(stackX, yBase + 0.055 + h * 0.11, 0.05);
        stackBook.rotation.y = h === 0 ? 0.08 : -0.1;
        shelfGroup.add(stackBook);
      }
    }

    // Star-Atlas Globe, Ceramic Vase & Trailing Plant on top of Bookshelf
    const globeStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.25, 0.12, 16)), brassMat);
    globeStand.position.set(-1.18, shelfHeight + 0.2, 0.05);
    shelfGroup.add(globeStand);
    const globeBall = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.25, 18, 16)),
      track(new THREE.MeshStandardMaterial({ color: '#B9A4D0', roughness: 0.35, metalness: 0.18 })),
    );
    globeBall.position.set(-1.18, shelfHeight + 0.54, 0.05);
    shelfGroup.add(globeBall);
    const globeRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.31, 0.02, 10, 32)), brassMat);
    globeRing.position.copy(globeBall.position);
    globeRing.rotation.set(0.42, 0.3, 0.2);
    shelfGroup.add(globeRing);

    // Vintage miniature camera prop on upper shelf
    const shelfMiniCam = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.22, 0.18)), plumMat);
    shelfMiniCam.position.set(-0.2, shelfYLevels[3] + 0.17, 0.08);
    shelfMiniCam.rotation.y = 0.3;
    shelfGroup.add(shelfMiniCam);

    const shelfTopPlant = createBotanicalPlant(0.68);
    shelfTopPlant.position.set(1.25, shelfHeight + 0.14, 0.06);
    shelfGroup.add(shelfTopPlant);

    // 4 Interactive Hero Volumes (`01` - `04`) with custom covers & spines
    interface AnimatedBook {
      id: string;
      roomId: RoomId;
      group: THREE.Group;
      coverPivot: THREE.Group;
      baseY: number;
      baseZ: number;
      baseTilt: number;
      hoverProgress: number;
      material: THREE.MeshStandardMaterial;
    }
    const animatedBooks: AnimatedBook[] = [];

    BOOKSHELF_VOLUMES.forEach((vol, idx) => {
      const shelfY = shelfYLevels[vol.shelfIndex] + 0.055;
      const xPos = vol.shelfIndex % 2 === 0 ? 0.52 : -0.62;
      const bookH = 0.88;
      const bookW = vol.thickness;
      const bookD = 0.62;

      const bookGroup = new THREE.Group();
      const baseY = shelfY + bookH / 2 + 0.01;
      const baseZ = 0.12;
      bookGroup.position.set(xPos, baseY, baseZ);
      bookGroup.rotation.z = vol.tilt;

      const spineTex = track(
        createLabeledCardTexture({
          title: vol.spineLabel,
          bgColor: vol.spineColor,
          textColor: '#2B222D',
          width: 256,
          height: 512,
          variant: 'book-spine',
        }),
      );
      const frontCoverTex = track(
        createBookCoverTexture({
          indexLabel: vol.indexLabel,
          title: vol.title,
          subtitle: vol.subtitle,
          bgColor: vol.spineColor,
        }),
      );

      const coverFaceMat = track(
        new THREE.MeshStandardMaterial({
          map: frontCoverTex,
          roughness: 0.44,
          metalness: 0.06,
          emissive: new THREE.Color(vol.spineColor),
          emissiveIntensity: 0.05,
        }),
      );
      const spineFaceMat = track(
        new THREE.MeshStandardMaterial({
          map: spineTex,
          roughness: 0.4,
          emissive: new THREE.Color(vol.spineColor),
          emissiveIntensity: 0.08,
        }),
      );
      const pageMat = track(new THREE.MeshStandardMaterial({ color: '#FAF6EE', roughness: 0.85 }));

      // Book body (spine on +Z face, illustrated cover on +X face)
      const bookMesh = new THREE.Mesh(track(new THREE.BoxGeometry(bookW, bookH, bookD)), [
        coverFaceMat,
        coverFaceMat,
        pageMat,
        coverFaceMat,
        spineFaceMat,
        coverFaceMat,
      ]);
      bookMesh.castShadow = !isSoftwareGl;

      // Hinge pivot so selected volume tilts & swings gracefully
      const coverPivot = new THREE.Group();
      coverPivot.add(bookMesh);
      bookGroup.add(coverPivot);

      registerInteractable(bookMesh, {
        id: vol.id,
        label: `${vol.indexLabel} — ${vol.title}`,
        subtitle: vol.comingSoon ? `${vol.subtitle} · Click to preview` : `Open ${vol.subtitle} Room`,
        type: 'room-book',
        roomId: vol.roomId,
      });

      shelfGroup.add(bookGroup);
      animatedBooks.push({
        id: vol.id,
        roomId: vol.roomId,
        group: bookGroup,
        coverPivot,
        baseY,
        baseZ,
        baseTilt: vol.tilt + idx * 0.002,
        hoverProgress: 0,
        material: spineFaceMat,
      });
    });

    // ------------------------------------------------------------------
    // LIVED-IN CREATIVE DESK, CHAIR, LAMP & STUDIO PROPS (Center)
    // ------------------------------------------------------------------
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0.3, 0, -1.85);
    scene.add(deskGroup);
    addContactShadow(deskGroup, 3.9, 2.2, 0, 0.15);

    const deskTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.12, 1.5)), warmWoodMat);
    deskTop.position.set(0, 1.06, 0);
    deskTop.castShadow = !isSoftwareGl;
    deskTop.receiveShadow = !isSoftwareGl;
    deskGroup.add(deskTop);

    // Desk drawer apron
    const apron = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 0.16, 1.25)), walnutMat);
    apron.position.set(0, 0.94, 0);
    deskGroup.add(apron);

    [
      [-1.48, -0.58],
      [1.48, -0.58],
      [-1.48, 0.58],
      [1.48, 0.58],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.036, 1.04, 12)), walnutMat);
      leg.position.set(lx, 0.52, lz);
      leg.castShadow = !isSoftwareGl;
      deskGroup.add(leg);
    });

    // Mid-Century Curved Wood & Bouclé Studio Chair
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0.05, 0, 0.92);
    chairGroup.rotation.y = 0.18;
    const seatCushion = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.34, 0.1, 20)), boucleMat);
    seatCushion.position.y = 0.62;
    chairGroup.add(seatCushion);
    const chairBack = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.38, 0.38, 0.42, 20, 1, true, Math.PI * 0.68, Math.PI * 0.64)),
      walnutMat,
    );
    chairBack.position.y = 0.92;
    chairGroup.add(chairBack);
    [
      [-0.22, -0.22],
      [0.22, -0.22],
      [-0.22, 0.22],
      [0.22, 0.22],
    ].forEach(([cx, cz]) => {
      const cLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.018, 0.6, 8)), brassMat);
      cLeg.position.set(cx, 0.3, cz);
      chairGroup.add(cLeg);
    });
    deskGroup.add(chairGroup);

    // Animated Studio Display Monitor
    const monitorStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.28, 0.12)), plumMat);
    monitorStand.position.set(0.05, 1.24, -0.28);
    deskGroup.add(monitorStand);
    const monitorBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.03, 0.3)), plumMat);
    monitorBase.position.set(0.05, 1.13, -0.25);
    deskGroup.add(monitorBase);
    const monitorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.44, 0.9, 0.08)), plumMat);
    monitorFrame.position.set(0.05, 1.72, -0.27);
    monitorFrame.castShadow = !isSoftwareGl;
    deskGroup.add(monitorFrame);

    const monitorTex = track(
      createLabeledCardTexture({
        title: "Shreedha's Studio",
        subtitle: 'Editing · Design · AI · Worlds',
        bgColor: '#251F27',
        variant: 'screen',
      }),
    );
    const monitorMat = track(
      new THREE.MeshStandardMaterial({
        map: monitorTex,
        emissiveMap: monitorTex,
        emissive: '#FFFFFF',
        emissiveIntensity: 0.48,
        roughness: 0.25,
      }),
    );
    const monitorScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(1.32, 0.78)), monitorMat);
    monitorScreen.position.set(0.05, 1.72, -0.225);
    deskGroup.add(monitorScreen);
    registerInteractable(monitorScreen, {
      id: 'studio-monitor',
      label: 'Creative Workstation',
      subtitle: 'Click to open Tech & Experiments',
      type: 'desk',
      roomId: 'tech',
    });

    // Keyboard, Sketchbook, Coffee Mug on Saucer & Interactive Contact Envelope
    const keyboard = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.72, 0.032, 0.24)),
      track(new THREE.MeshStandardMaterial({ color: '#EDE4DA', roughness: 0.52 })),
    );
    keyboard.position.set(0.05, 1.135, 0.12);
    deskGroup.add(keyboard);

    const sketchbook = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.52, 0.03, 0.38)),
      track(new THREE.MeshStandardMaterial({ color: '#FAF6EE', roughness: 0.85 })),
    );
    sketchbook.position.set(-0.78, 1.135, 0.26);
    sketchbook.rotation.y = 0.22;
    deskGroup.add(sketchbook);

    const saucer = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.09, 0.02, 16)), boucleMat);
    saucer.position.set(0.95, 1.13, 0.22);
    deskGroup.add(saucer);
    const mug = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.08, 0.072, 0.16, 16)),
      track(new THREE.MeshStandardMaterial({ color: '#E7A2CA', roughness: 0.35 })),
    );
    mug.position.set(0.95, 1.21, 0.22);
    deskGroup.add(mug);

    // Interactive Studio Contact Postcard on right side of desk
    const contactCardMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.42, 0.022, 0.3)),
      track(new THREE.MeshStandardMaterial({ color: '#E5BF45', roughness: 0.4 })),
    );
    contactCardMesh.position.set(1.22, 1.13, -0.18);
    contactCardMesh.rotation.y = -0.28;
    deskGroup.add(contactCardMesh);
    registerInteractable(contactCardMesh, {
      id: 'desk-contact-invite',
      label: 'Studio Contact Invitation',
      subtitle: 'Click for Email, Links & QR Card',
      type: 'contact-card',
      roomId: 'overview',
    });

    // Articulated Brass Architect Desk Lamp
    const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.19, 0.05, 16)), brassMat);
    lampBase.position.set(-1.18, 1.14, -0.25);
    deskGroup.add(lampBase);
    const lampArmLower = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 10)), brassMat);
    lampArmLower.position.set(-1.22, 1.38, -0.25);
    lampArmLower.rotation.z = 0.24;
    deskGroup.add(lampArmLower);
    const lampArmUpper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 10)), brassMat);
    lampArmUpper.position.set(-1.08, 1.72, -0.2);
    lampArmUpper.rotation.z = -0.45;
    deskGroup.add(lampArmUpper);
    const lampShade = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.22, 0.28, 18)),
      track(new THREE.MeshStandardMaterial({ color: '#E5BF45', roughness: 0.34, metalness: 0.35 })),
    );
    lampShade.position.set(-0.9, 1.84, -0.16);
    lampShade.rotation.z = -0.5;
    deskGroup.add(lampShade);

    // ------------------------------------------------------------------
    // COZY LOUNGE NOOK & CORNER PLANTS (Fills negative space intentionally)
    // ------------------------------------------------------------------
    const nookGroup = new THREE.Group();
    nookGroup.position.set(-4.35, 0, 2.35);
    nookGroup.rotation.y = 0.72;
    scene.add(nookGroup);
    addContactShadow(nookGroup, 2.2, 2.0, 0, 0);

    // Bouclé Armchair
    const armBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.42, 1.12)), boucleMat);
    armBase.position.y = 0.32;
    armBase.castShadow = !isSoftwareGl;
    nookGroup.add(armBase);
    const armBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.78, 0.24)), boucleMat);
    armBack.position.set(0, 0.72, -0.44);
    nookGroup.add(armBack);
    [-0.5, 0.5].forEach((ax) => {
      const armSide = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.56, 1.08)), boucleMat);
      armSide.position.set(ax, 0.54, 0);
      nookGroup.add(armSide);
    });
    const pillow = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.46, 0.38, 0.14)),
      track(new THREE.MeshStandardMaterial({ color: '#E7A2CA', roughness: 0.88 })),
    );
    pillow.position.set(0.08, 0.68, -0.24);
    pillow.rotation.set(-0.22, 0, -0.1);
    nookGroup.add(pillow);

    // Round Walnut Side Table next to Armchair
    const sideTableTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 20)), warmWoodMat);
    sideTableTop.position.set(1.05, 0.72, 0.18);
    nookGroup.add(sideTableTop);
    const sideTableLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.18, 0.7, 14)), walnutMat);
    sideTableLeg.position.set(1.05, 0.35, 0.18);
    nookGroup.add(sideTableLeg);

    // Tall corner studio plants
    const plantLeftBack = createBotanicalPlant(1.22);
    plantLeftBack.position.set(-7.6, 0, -5.0);
    scene.add(plantLeftBack);

    const plantRightBack = createBotanicalPlant(1.15);
    plantRightBack.position.set(7.6, 0, -5.1);
    scene.add(plantRightBack);

    // ------------------------------------------------------------------
    // ROOM A: PHOTOGRAPHY ALCOVE — THE VISUAL ARCHIVE (West Wall x ~ -7.6)
    // ------------------------------------------------------------------
    const photoGroup = new THREE.Group();
    photoGroup.position.set(-7.6, 0, -1.4);
    scene.add(photoGroup);

    // Tripod + Multi-part Studio Camera
    const tripodGroup = new THREE.Group();
    tripodGroup.position.set(1.25, 0, 1.15);
    addContactShadow(tripodGroup, 1.1, 1.1, 0, 0);
    const legAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
    legAngles.forEach((a) => {
      const tLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.018, 1.55, 8)), plumMat);
      tLeg.position.set(Math.cos(a) * 0.28, 0.72, Math.sin(a) * 0.28);
      tLeg.rotation.z = Math.cos(a) * 0.34;
      tLeg.rotation.x = -Math.sin(a) * 0.34;
      tripodGroup.add(tLeg);
    });
    const studioCamBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.3, 0.28)), plumMat);
    studioCamBody.position.set(0, 1.54, 0);
    tripodGroup.add(studioCamBody);
    const studioCamTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.47, 0.08, 0.29)), boucleMat);
    studioCamTop.position.set(0, 1.71, 0);
    tripodGroup.add(studioCamTop);
    const studioCamLens = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.12, 0.24, 18)), brassMat);
    studioCamLens.rotation.z = Math.PI / 2;
    studioCamLens.position.set(-0.3, 1.53, 0);
    tripodGroup.add(studioCamLens);
    registerInteractable(studioCamBody, {
      id: 'photo-tripod-camera',
      label: 'Photography Studio Camera',
      subtitle: 'Click to open Visual Archive Gallery',
      type: 'photo',
      roomId: 'photography',
    });
    photoGroup.add(tripodGroup);

    // Studio Softbox Light Stand
    const softboxStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.035, 2.25, 10)), plumMat);
    softboxStand.position.set(0.3, 1.12, -2.05);
    photoGroup.add(softboxStand);
    const softboxHead = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.18, 0.65, 0.65)),
      track(
        new THREE.MeshStandardMaterial({
          color: '#FFFDF8',
          emissive: '#FFF4DC',
          emissiveIntensity: 0.55,
          roughness: 0.4,
        }),
      ),
    );
    softboxHead.position.set(0.32, 2.3, -2.05);
    softboxHead.rotation.y = 0.55;
    photoGroup.add(softboxHead);

    // 4 Wall-mounted Framed Photographs
    PHOTOGRAPHY_ITEMS.slice(0, 4).forEach((item, i) => {
      const zOff = -1.6 + i * 1.15;
      const yOff = i % 2 === 0 ? 2.55 : 2.02;
      const frameGroup = new THREE.Group();
      frameGroup.position.set(-1.38, yOff, zOff);
      frameGroup.rotation.y = Math.PI / 2;

      const outerFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.94, 1.1, 0.06)), walnutMat);
      frameGroup.add(outerFrame);

      const plateTex = track(
        createLabeledCardTexture({
          title: item.title.replace(/^Archival Plate \d+\s+—\s+/, ''),
          bgColor: '#FAF6F0',
          accentColor: item.paletteSwatch,
          variant: 'photo-plate',
        }),
      );
      const plateMesh = new THREE.Mesh(
        track(new THREE.PlaneGeometry(0.78, 0.94)),
        track(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45 })),
      );
      plateMesh.position.z = 0.036;
      frameGroup.add(plateMesh);

      registerInteractable(plateMesh, {
        id: item.id,
        label: item.title,
        subtitle: `${item.collection} · Click to view gallery`,
        type: 'photo',
        roomId: 'photography',
        itemId: item.id,
      });

      photoGroup.add(frameGroup);
    });

    // Hanging Polaroid String cleanly above frames
    const stringLine = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.008, 0.008, 3.2, 6)),
      walnutMat,
    );
    stringLine.rotation.x = Math.PI / 2;
    stringLine.position.set(-1.3, 3.92, 0.1);
    photoGroup.add(stringLine);

    PHOTOGRAPHY_ITEMS.slice(4, 6).forEach((item, i) => {
      const polaroid = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.55, 0.68, 0.025)),
        track(new THREE.MeshStandardMaterial({ color: '#FAF7F2', roughness: 0.6 })),
      );
      polaroid.position.set(-1.26, 3.55, -0.55 + i * 1.35);
      polaroid.rotation.y = Math.PI / 2;
      polaroid.rotation.z = i === 0 ? -0.07 : 0.08;
      registerInteractable(polaroid, {
        id: item.id,
        label: item.title,
        subtitle: `${item.presentation} · Click to inspect`,
        type: 'photo',
        roomId: 'photography',
        itemId: item.id,
      });
      photoGroup.add(polaroid);
    });

    // ------------------------------------------------------------------
    // ROOM B: GRAPHIC DESIGN ATELIER — HANGING ID CARDS & EASEL (x ~ -4.55)
    // ------------------------------------------------------------------
    const designGroup = new THREE.Group();
    designGroup.position.set(-4.55, 0, -5.35);
    scene.add(designGroup);

    const designRail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.034, 0.034, 4.7, 14)), brassMat);
    designRail.rotation.z = Math.PI / 2;
    designRail.position.set(0, 3.72, 0);
    designGroup.add(designRail);

    interface AnimatedIdCard {
      id: string;
      pivot: THREE.Group;
      phase: number;
      hoverProgress: number;
    }
    const animatedIdCards: AnimatedIdCard[] = [];

    GRAPHIC_DESIGN_CARDS.forEach((card, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const xPos = -1.5 + col * 1.5;
      const hangTopY = 3.72;
      const dropLength = row === 0 ? 0.62 : 1.72;

      const pivot = new THREE.Group();
      pivot.position.set(xPos, hangTopY, row === 0 ? 0.2 : 0.05);
      designGroup.add(pivot);

      const cord = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.008, 0.008, dropLength, 6)),
        plumMat,
      );
      cord.position.y = -dropLength / 2;
      pivot.add(cord);

      const cardTex = track(
        createLabeledCardTexture({
          title: card.roleTitle,
          subtitle: card.organizationOrContext,
          kicker: card.category,
          bgColor: '#FCF8F3',
          accentColor: card.badgeColor,
          width: 420,
          height: 540,
          variant: 'id-card',
        }),
      );
      const cardMat = track(
        new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.36, metalness: 0.04 }),
      );
      const cardSideMat = track(new THREE.MeshStandardMaterial({ color: '#EAE1D6', roughness: 0.5 }));
      const cardMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 1.06, 0.03)), [
        cardSideMat,
        cardSideMat,
        cardSideMat,
        cardSideMat,
        cardMat,
        cardSideMat,
      ]);
      cardMesh.position.y = -(dropLength + 0.52);
      cardMesh.castShadow = !isSoftwareGl;
      pivot.add(cardMesh);

      registerInteractable(cardMesh, {
        id: card.id,
        label: card.roleTitle,
        subtitle: `${card.category} · Click for floating info panel`,
        type: 'design-card',
        roomId: 'design',
        itemId: card.id,
      });

      animatedIdCards.push({
        id: card.id,
        pivot,
        phase: idx * 1.1,
        hoverProgress: 0,
      });
    });

    // Display Poster Board leaning on small credenza under the Hanging Cards
    const posterTex = track(
      createLabeledCardTexture({
        title: 'TYPOGRAPHY SPECIMEN',
        subtitle: 'ANURAG ATELIER',
        bgColor: '#FCF9F4',
        accentColor: '#B9A4D0',
        variant: 'poster',
      }),
    );
    const posterBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.75, 0.96, 0.04)),
      track(new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.5 })),
    );
    posterBoard.position.set(-2.3, 0.48, 0.08);
    posterBoard.rotation.set(-0.14, 0.25, 0);
    designGroup.add(posterBoard);

    // ------------------------------------------------------------------
    // ROOM C: TECH & EXPERIMENTS LAB — 6 HANGING CARDS & WORKSTATION (x ~ 7.55)
    // ------------------------------------------------------------------
    const techGroup = new THREE.Group();
    techGroup.position.set(7.55, 0, -1.4);
    scene.add(techGroup);

    // Sleek Walnut & Ivory Side Tech Workstation + Mini Technical Bookshelf
    const techDesk = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.08, 2.2)), warmWoodMat);
    techDesk.position.set(0.72, 0.92, -0.35);
    techGroup.add(techDesk);
    addContactShadow(techGroup, 1.4, 2.5, 0.72, -0.35);

    const techBookColors = ['#63C6A2', '#A68AC8', '#342D36', '#DFB030'];
    techBookColors.forEach((col, bi) => {
      const tb = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.32, 0.42, 0.09)),
        track(new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 })),
      );
      tb.position.set(0.72, 1.16, -1.15 + bi * 0.12);
      techGroup.add(tb);
    });

    // Pedestal + Floating Holographic Neural Core with Dual Brass Gimbal Rings
    const pedestal = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.45, 0.58, 1.12, 20)),
      boucleMat,
    );
    pedestal.position.set(-0.95, 0.56, 0.95);
    techGroup.add(pedestal);
    addContactShadow(techGroup, 1.3, 1.3, -0.95, 0.95);

    const holoCubeGroup = new THREE.Group();
    holoCubeGroup.position.set(-0.95, 1.72, 0.95);
    const holoCore = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(0.32, 0)),
      track(
        new THREE.MeshStandardMaterial({
          color: '#80D6B7',
          emissive: '#80D6B7',
          emissiveIntensity: 0.4,
          roughness: 0.2,
          metalness: 0.38,
        }),
      ),
    );
    holoCubeGroup.add(holoCore);
    const holoRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.52, 0.022, 10, 32)), brassMat);
    holoRing.rotation.x = Math.PI * 0.32;
    holoCubeGroup.add(holoRing);
    const holoRing2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.016, 10, 28)), brassMat);
    holoRing2.rotation.y = Math.PI * 0.4;
    holoCubeGroup.add(holoRing2);
    techGroup.add(holoCubeGroup);
    registerInteractable(holoCore, {
      id: 'tech-neural-core',
      label: 'The Machine Library — Lab Core',
      subtitle: 'AI, ML, Games & Research · Click to inspect',
      type: 'tech-card',
      roomId: 'tech',
      techCategory: 'All',
    });

    // Perforated Wall Pegboard holding ALL 6 Interactive Hanging Tech Cards (3x2)
    const pegboard = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.09, 2.7, 4.7)),
      track(new THREE.MeshStandardMaterial({ map: pegboardTex, roughness: 0.8 })),
    );
    pegboard.position.set(1.36, 2.42, 0);
    techGroup.add(pegboard);

    TECH_HANGING_CARDS.forEach((tCard, idx) => {
      const row = idx < 3 ? 0 : 1;
      const col = idx % 3;
      const zPos = -1.45 + col * 1.45;
      const yPos = row === 0 ? 3.05 : 1.92;

      const cardTex = track(
        createLabeledCardTexture({
          title: tCard.title,
          subtitle: tCard.subtitle,
          kicker: 'THE MACHINE LIBRARY',
          bgColor: '#FCF8F3',
          accentColor: tCard.accentColor,
          width: 400,
          height: 360,
          variant: 'id-card',
        }),
      );
      const pCard = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.86, 1.02)), [
        track(new THREE.MeshStandardMaterial({ color: '#FAF6F0' })),
        track(new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.35 })),
        track(new THREE.MeshStandardMaterial({ color: '#FAF6F0' })),
        track(new THREE.MeshStandardMaterial({ color: '#FAF6F0' })),
        track(new THREE.MeshStandardMaterial({ color: '#FAF6F0' })),
        track(new THREE.MeshStandardMaterial({ color: '#FAF6F0' })),
      ]);
      pCard.position.set(1.27, yPos, zPos);
      registerInteractable(pCard, {
        id: tCard.id,
        label: tCard.title,
        subtitle: `${tCard.subtitle} · Click to inspect`,
        type: 'tech-card',
        roomId: 'tech',
        techCategory: tCard.category,
        itemId: tCard.linkedProjectId,
      });
      techGroup.add(pCard);
    });

    // ------------------------------------------------------------------
    // ROOM D: FILM & VIDEOGRAPHY — THE FILM CABINET (South-East x ~ 5.55, z ~ 2.65)
    // ------------------------------------------------------------------
    const filmGroup = new THREE.Group();
    filmGroup.position.set(5.55, 0, 2.65);
    filmGroup.rotation.y = -0.58;
    scene.add(filmGroup);

    const crate = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.96, 0.88)), walnutMat);
    crate.position.set(-0.7, 0.48, 0.55);
    crate.castShadow = !isSoftwareGl;
    filmGroup.add(crate);
    addContactShadow(filmGroup, 1.5, 1.3, -0.7, 0.55);

    const projectorBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.34, 0.34)), plumMat);
    projectorBody.position.set(-0.7, 1.13, 0.55);
    filmGroup.add(projectorBody);
    const projectorLens = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.1, 0.24, 16)), brassMat);
    projectorLens.rotation.z = Math.PI / 2;
    projectorLens.position.set(-0.34, 1.13, 0.55);
    filmGroup.add(projectorLens);

    const filmReels: THREE.Group[] = [];
    [-0.86, -0.52].forEach((rx) => {
      const reelGroup = new THREE.Group();
      reelGroup.position.set(rx, 1.45, 0.55);
      const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.2, 0.025, 8, 24)), brassMat);
      reelGroup.add(rim);
      const spoke = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.03, 0.02)), brassMat);
      reelGroup.add(spoke);
      const spoke2 = spoke.clone();
      spoke2.rotation.z = Math.PI / 2;
      reelGroup.add(spoke2);
      filmGroup.add(reelGroup);
      filmReels.push(reelGroup);
    });

    // Subtle projector light cone beam
    const beamCone = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.45, 1.25, 20, 1, true)),
      track(
        new THREE.MeshBasicMaterial({
          color: '#FFE9B8',
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      ),
    );
    beamCone.rotation.z = Math.PI / 2;
    beamCone.position.set(0.35, 1.18, 0.55);
    filmGroup.add(beamCone);

    const screenStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 10)), plumMat);
    screenStand.position.set(1.02, 0.7, 0.55);
    filmGroup.add(screenStand);

    const cinemaTex = track(
      createLabeledCardTexture({
        title: 'COMING SOON',
        bgColor: '#29222B',
        width: 512,
        height: 320,
        variant: 'cinema',
      }),
    );
    const cinemaScreen = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.25, 1.95)), [
      plumMat,
      track(
        new THREE.MeshStandardMaterial({
          map: cinemaTex,
          emissiveMap: cinemaTex,
          emissive: '#FFFFFF',
          emissiveIntensity: 0.42,
          roughness: 0.3,
        }),
      ),
      plumMat,
      plumMat,
      plumMat,
      plumMat,
    ]);
    cinemaScreen.position.set(1.02, 1.55, 0.55);
    filmGroup.add(cinemaScreen);
    registerInteractable(cinemaScreen, {
      id: 'film-cinema-screen',
      label: 'The Film Cabinet (Coming Soon)',
      subtitle: 'Click for Film & Video Editing info',
      type: 'film-corner',
      roomId: 'film',
    });

    // Stacked brass film canisters & clapperboard
    const canister = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 18)), brassMat);
    canister.position.set(-0.98, 1.0, 0.25);
    filmGroup.add(canister);

    const clapper = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.24, 0.03)), plumMat);
    clapper.position.set(-0.7, 1.07, 0.88);
    clapper.rotation.set(-0.3, 0.25, 0);
    filmGroup.add(clapper);

    // ------------------------------------------------------------------
    // POINTER RAYCASTING & HOVER
    // ------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    const clientPointer = { x: 0, y: 0 };
    let pointerDirty = false;
    let pointerDownPos = { x: 0, y: 0 };
    let hoveredMeta: InteractableMeta | null = null;
    let lastHoverId: string | null = null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      clientPointer.x = e.clientX;
      clientPointer.y = e.clientY;
      pointerDirty = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactableObjects, false);
      if (hits.length === 0) return;

      const interactId = hits[0].object.userData.interactId as string | undefined;
      if (!interactId) return;
      const meta = interactableMetaMap.get(interactId);
      if (!meta) return;

      if (meta.type === 'room-book') {
        callbacksRef.current.onEnterRoom(meta.roomId);
      } else if (meta.type === 'photo') {
        callbacksRef.current.onEnterRoom('photography');
        callbacksRef.current.onSelectPhoto(meta.itemId);
      } else if (meta.type === 'design-card' && meta.itemId) {
        callbacksRef.current.onEnterRoom('design');
        callbacksRef.current.onSelectDesignCard(meta.itemId);
      } else if (meta.type === 'tech-card' || meta.type === 'desk') {
        callbacksRef.current.onEnterRoom('tech');
        callbacksRef.current.onSelectTechCard(meta.techCategory ?? 'All', meta.itemId);
      } else if (meta.type === 'film-corner') {
        callbacksRef.current.onEnterRoom('film');
        callbacksRef.current.onSelectFilmRoom();
      } else if (meta.type === 'contact-card') {
        callbacksRef.current.onOpenContact();
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ------------------------------------------------------------------
    // ANIMATION LOOP
    // ------------------------------------------------------------------
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;
    let disposed = false;
    const timers: number[] = [];

    const registerTimer = (id: number) => {
      timers.push(id);
    };

    const onResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const animate = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) * 0.001, 0.08);
      const elapsed = (now - startTime) * 0.001;
      lastTime = now;

      if (pointerDirty && !userDragging) {
        pointerDirty = false;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(interactableObjects, false);
        const hitId = hits.length > 0 ? (hits[0].object.userData.interactId as string) : null;
        hoveredMeta = hitId ? interactableMetaMap.get(hitId) ?? null : null;

        renderer.domElement.style.cursor = hoveredMeta ? 'pointer' : 'grab';

        if (hitId !== lastHoverId || hoveredMeta) {
          lastHoverId = hitId;
          if (hoveredMeta) {
            setHoveredHint({
              label: hoveredMeta.label,
              subtitle: hoveredMeta.subtitle,
              x: clientPointer.x,
              y: clientPointer.y,
            });
          } else {
            setHoveredHint(null);
          }
        }
      }

      if (animatingPoseRef.current) {
        const currentPose: CameraPose = {
          position: [camera.position.x, camera.position.y, camera.position.z],
          target: [controls.target.x, controls.target.y, controls.target.z],
          fov: camera.fov,
        };
        const nextPose = dampCameraPose(currentPose, targetPoseRef.current, 6.8, dt, reduced);
        camera.position.set(...nextPose.position);
        controls.target.set(...nextPose.target);
        if (Math.abs(camera.fov - nextPose.fov) > 0.05) {
          camera.fov = nextPose.fov;
          camera.updateProjectionMatrix();
        }
        if (poseDistance(nextPose, targetPoseRef.current) < 0.025) {
          animatingPoseRef.current = false;
        }
      } else if (!reduced && !userDragging && !isSoftwareGl) {
        const target = targetPoseRef.current;
        const parallaxX = pointerNdc.x * 0.22;
        const parallaxY = pointerNdc.y * 0.1;
        controls.target.x = dampScalar(controls.target.x, target.target[0] + parallaxX, 2.2, dt);
        controls.target.y = dampScalar(controls.target.y, target.target[1] + parallaxY, 2.2, dt);
      }

      controls.update();

      // Bookshelf Volume Hover + Pull-out & Cover Open Animation
      animatedBooks.forEach((book, i) => {
        const isTarget = hoveredMeta?.id === book.id || activeVolumeIdRef.current === book.id;
        book.hoverProgress = dampScalar(book.hoverProgress, isTarget ? 1 : 0, 7, dt);
        const idleBob = reduced ? 0 : Math.sin(elapsed * 1.4 + i * 1.3) * 0.012;
        book.group.position.z = book.baseZ + book.hoverProgress * 0.34;
        book.group.position.y = book.baseY + idleBob + book.hoverProgress * 0.04;
        book.group.rotation.z = book.baseTilt * (1 - book.hoverProgress * 0.75);
        book.coverPivot.rotation.y = -book.hoverProgress * 0.42;
        book.coverPivot.rotation.x = book.hoverProgress * 0.14;
        book.material.emissiveIntensity = 0.08 + book.hoverProgress * 0.32;
      });

      animatedIdCards.forEach((card) => {
        const isHovered = hoveredMeta?.id === card.id;
        card.hoverProgress = dampScalar(card.hoverProgress, isHovered ? 1 : 0, 7, dt);
        const sway = reduced ? 0 : Math.sin(elapsed * 1.15 + card.phase) * 0.022;
        card.pivot.rotation.z = sway;
        card.pivot.rotation.x = -card.hoverProgress * 0.14;
      });

      if (!reduced) {
        holoCubeGroup.rotation.y += dt * 0.55;
        holoRing2.rotation.x += dt * 0.42;
        holoCubeGroup.position.y = 1.72 + Math.sin(elapsed * 1.8) * 0.06;
        globeRing.rotation.y += dt * 0.3;
        monitorMat.emissiveIntensity = 0.44 + Math.sin(elapsed * 2.2) * 0.05;
        filmReels.forEach((reel, idx) => {
          reel.rotation.z -= dt * (idx === 0 ? 1.6 : 1.4);
        });
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDrawPaced(renderer, animate, registerTimer, 80);
      } else {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      disposed = true;
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      if (rafId) window.cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F3EDE4]">
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label="Interactive 3D Creative Studio World"
      />

      {hoveredHint && (
        <div
          className="fixed z-30 pointer-events-none px-3.5 py-2 bg-[#FCF9F4] border border-[#302832]/15 shadow-lg max-w-[270px]"
          style={{
            left: Math.min(hoveredHint.x + 16, window.innerWidth - 290),
            top: Math.max(hoveredHint.y - 14, 16),
          }}
        >
          <p className="font-serif text-sm font-semibold text-[#302832] leading-snug">
            {hoveredHint.label}
          </p>
          <p className="font-mono text-[10px] tracking-wider uppercase text-[#765C48] mt-0.5">
            {hoveredHint.subtitle}
          </p>
        </div>
      )}
    </div>
  );
}
