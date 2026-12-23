import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDrawPaced,
  detectSoftwareWebGL,
  prefersReducedMotion,
} from './webglUtils';

interface CloudTransitionOverlayProps {
  onRevealStudio?: () => void;
  onComplete: () => void;
  targetLabel?: string;
}

const CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CLOUD_FRAGMENT_SHADER = /* glsl */ `
  precision mediump float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uSunIntensity;
  uniform vec3 uHighlightColor;
  uniform vec3 uShadowColor;
  uniform vec3 uSunColor;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.54;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.05 + vec2(1.9, 7.3);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    centered.x *= 1.08;
    float radialDist = length(centered);

    // Organic domain-warped fBm so clouds form sculpted cumulus billows
    vec2 flow = vec2(uTime * 0.08 + uSeed * 2.7, -uTime * 0.03 + uSeed * 1.4);
    float warp = fbm(vUv * 3.4 + flow);
    float billow = fbm(vUv * 5.2 - flow * 0.55 + vec2(warp * 1.25, warp * 0.85));

    float softMask = smoothstep(1.05, 0.14, radialDist + (billow - 0.5) * 0.72);
    float density = smoothstep(0.32, 0.68, billow * 0.95 + softMask * 0.44) * softMask;

    if (density < 0.02) discard;

    // Strong sunlit upper crests + cool mauve/lavender shadowed bases for sculpted 3D volume
    float lightGrad = clamp((vUv.y * 0.78 + vUv.x * 0.22) + (warp - 0.42) * 0.62, 0.0, 1.0);
    float rimGlow = pow(clamp(1.0 - density * 0.58, 0.0, 1.0), 1.6) * lightGrad * uSunIntensity;

    vec3 baseCol = mix(uShadowColor, uHighlightColor, smoothstep(0.18, 0.78, lightGrad));
    vec3 finalCol = mix(baseCol, uSunColor, clamp(rimGlow * 0.75, 0.0, 0.85));

    gl_FragColor = vec4(finalCol, clamp(density * uOpacity, 0.0, 0.97));
  }
`;

interface CloudLayer {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  baseX: number;
  baseY: number;
  baseZ: number;
  partDir: number;
  driftSpeed: number;
}

export default function CloudTransitionOverlay({
  onRevealStudio,
  onComplete,
  targetLabel = 'Entering the Studio',
}: CloudTransitionOverlayProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const revealedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onRevealRef = useRef(onRevealStudio);
  onCompleteRef.current = onComplete;
  onRevealRef.current = onRevealStudio;

  const [backdropOpacity, setBackdropOpacity] = useState(0.25);

  const finishImmediately = () => {
    if (!revealedRef.current) {
      revealedRef.current = true;
      onRevealRef.current?.();
    }
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current();
    }
  };

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      setBackdropOpacity(0.92);
      const t1 = window.setTimeout(() => {
        if (!revealedRef.current) {
          revealedRef.current = true;
          onRevealRef.current?.();
        }
        setBackdropOpacity(0);
      }, 180);
      const t2 = window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
        }
      }, 420);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 9.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Warm golden-hour sun halo behind the cloud canyon
    const sunGeo = new THREE.PlaneGeometry(22, 22);
    const sunMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uOpacity: { value: 0.9 },
      },
      vertexShader: CLOUD_VERTEX_SHADER,
      fragmentShader: /* glsl */ `
        precision mediump float;
        varying vec2 vUv;
        uniform float uOpacity;
        void main() {
          float d = length((vUv - 0.5) * 2.0);
          float glow = exp(-d * d * 2.1);
          vec3 col = mix(vec3(0.96, 0.84, 0.78), vec3(1.0, 0.94, 0.78), glow);
          gl_FragColor = vec4(col, glow * uOpacity * 0.85);
        }
      `,
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(1.2, 0.8, -19);
    scene.add(sunMesh);

    const cloudGeo = new THREE.PlaneGeometry(7.8, 5.2);
    const cloudCount = isSoftwareGl ? 18 : 30;
    const clouds: CloudLayer[] = [];

    const shadowPalettes = [
      new THREE.Color('#977BA0'), // sculpted mauve shadow depth
      new THREE.Color('#8E7DB3'), // lavender volumetric base
      new THREE.Color('#B59987'), // warm taupe cloud underside
    ];
    const highlightColor = new THREE.Color('#FFFFFF');
    const sunTint = new THREE.Color('#FFDD9B');

    for (let i = 0; i < cloudCount; i++) {
      const zProgress = i / (cloudCount - 1);
      const z = 5.2 - zProgress * 22.0;
      const side = i % 2 === 0 ? -1 : 1;
      // Keep foreground clouds tighter around center early, wider as they frame the viewport
      const spreadX = (0.45 + ((i * 37) % 9) * 0.22) * side;
      const spreadY = Math.sin(i * 1.47) * 1.5 + (i % 3 === 0 ? 0.35 : -0.25);
      const scale = 1.15 + ((i * 19) % 7) * 0.16;

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uSeed: { value: i * 1.37 + 0.5 },
          uOpacity: { value: 0.7 },
          uSunIntensity: { value: 1.2 },
          uHighlightColor: { value: highlightColor },
          uShadowColor: { value: shadowPalettes[i % shadowPalettes.length] },
          uSunColor: { value: sunTint },
        },
        vertexShader: CLOUD_VERTEX_SHADER,
        fragmentShader: CLOUD_FRAGMENT_SHADER,
      });

      const mesh = new THREE.Mesh(cloudGeo, mat);
      mesh.position.set(spreadX, spreadY, z);
      mesh.scale.set(scale, scale * 0.92, 1);
      mesh.rotation.z = Math.sin(i * 2.1) * 0.16;
      scene.add(mesh);

      clouds.push({
        mesh,
        baseX: spreadX,
        baseY: spreadY,
        baseZ: z,
        partDir: side,
        driftSpeed: 0.5 + (i % 5) * 0.2,
      });
    }

    const totalDurationMs = isSoftwareGl ? 1900 : 2400;
    const startTime = performance.now();
    let rafId = 0;
    let disposed = false;
    const timers: number[] = [];

    const registerTimer = (id: number) => {
      timers.push(id);
    };

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const step = () => {
      if (disposed) return;

      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / totalDurationMs);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      // Sky gradient sits BEHIND the 3D clouds (0.88 max opacity so studio reveals smoothly as clouds part)
      const veilOpacity =
        t < 0.22
          ? 0.25 + (t / 0.22) * 0.67
          : t < 0.58
            ? 0.92
            : Math.max(0, 0.92 * (1 - (t - 0.58) / 0.42));
      setBackdropOpacity(veilOpacity);

      if (t >= 0.48 && !revealedRef.current) {
        revealedRef.current = true;
        onRevealRef.current?.();
      }

      // Smooth dolly forward through the parting volumetric clouds
      camera.position.z = 9.2 - ease * 21.0;
      camera.position.y = 0.2 - Math.sin(t * Math.PI) * 0.3;
      camera.lookAt(0, 0, camera.position.z - 10);

      const cloudEnvelope =
        t < 0.16
          ? 0.45 + (t / 0.16) * 0.55
          : t > 0.76
            ? Math.max(0, 1 - (t - 0.76) / 0.24)
            : 1;

      sunMat.uniforms.uOpacity.value = cloudEnvelope;

      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.mesh.material.uniforms.uTime.value = elapsed * 0.001 * c.driftSpeed;
        c.mesh.material.uniforms.uOpacity.value = cloudEnvelope * 0.95;

        const distToCam = Math.max(0, 1 - Math.abs(c.baseZ - camera.position.z) / 8.0);
        const partOffset = (ease * 1.9 + distToCam * 3.1) * c.partDir;
        c.mesh.position.x = c.baseX + partOffset;
        c.mesh.position.y = c.baseY + Math.sin(elapsed * 0.0008 + i) * 0.14;
      }

      renderer.render(scene, camera);

      if (t >= 1) {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
        }
        return;
      }

      if (isSoftwareGl) {
        afterDrawPaced(renderer, step, registerTimer, 70);
      } else {
        rafId = window.requestAnimationFrame(step);
      }
    };

    step();

    return () => {
      disposed = true;
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      cloudGeo.dispose();
      sunGeo.dispose();
      sunMat.dispose();
      clouds.forEach((c) => c.mesh.material.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden select-none"
      aria-live="polite"
      aria-label="Transitioning through clouds into the 3D creative studio"
    >
      {/* Atmospheric Dusk-Peach & Lavender Sky behind volumetric 3D clouds */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-150"
        style={{
          opacity: backdropOpacity,
          background:
            'radial-gradient(circle at 60% 35%, #FCE6C8 0%, #E7D2DF 48%, #CFC0DA 100%)',
        }}
      />

      {/* Volumetric Shader Cloud Canvas */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Quiet Editorial Caption & Skip Action */}
      <div className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-3 pointer-events-none px-4">
        <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-[#302832] bg-[#FCF9F4] px-4 py-1.5 border border-[#302832]/15 shadow-sm">
          {targetLabel}
        </p>
        <button
          type="button"
          onClick={finishImmediately}
          className="pointer-events-auto text-xs font-medium tracking-wider uppercase text-[#302832] bg-[#FCF9F4]/90 px-3 py-1 hover:bg-[#302832] hover:text-[#FCF9F4] transition-colors cursor-pointer"
        >
          Skip Transition
        </button>
      </div>
    </div>
  );
}
