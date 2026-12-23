import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') {
    cachedSoftwareGl = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function afterDrawPaced(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void,
  delayMs = 80,
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    const id = window.setTimeout(cb, delayMs);
    registerTimer(id);
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    if (!sync) {
      const id = window.setTimeout(cb, delayMs);
      registerTimer(id);
      return;
    }
    const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      const id = window.setTimeout(poll, 5);
      registerTimer(id);
    } else {
      gl.deleteSync(sync);
      const id = window.setTimeout(cb, delayMs);
      registerTimer(id);
    }
  };
  const id = window.setTimeout(poll, 5);
  registerTimer(id);
}

/**
 * Generates a warm wood grain CanvasTexture
 */
export function createWarmWoodTexture(
  baseHex = '#8C6B53',
  grainHex = '#6C4F3B',
  renderer?: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 2) {
      const wave = Math.sin(y * 0.08) * 6 + Math.cos(y * 0.23) * 3;
      ctx.strokeStyle = grainHex;
      ctx.globalAlpha = 0.09 + ((y * 17) % 10) * 0.012;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, y + wave * 0.25);
      ctx.bezierCurveTo(85, y + wave, 170, y - wave, 256, y + wave * 0.25);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (renderer) {
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }
  return tex;
}

/**
 * Generates warm oak plank parquet floor texture with subtle staggered plank joints
 */
export function createParquetFloorTexture(renderer?: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#CBA987';
    ctx.fillRect(0, 0, 512, 512);

    const plankH = 64;
    const plankW = 128;
    const tones = ['#CFAF8E', '#C39F7B', '#D4B696', '#BE9873'];

    for (let row = 0; row < 512 / plankH; row++) {
      const offset = (row % 2) * (plankW / 2);
      for (let col = -1; col <= 512 / plankW; col++) {
        const x = col * plankW + offset;
        const y = row * plankH;
        const tone = tones[(row * 5 + col + 8) % tones.length];
        ctx.fillStyle = tone;
        ctx.fillRect(x, y, plankW - 2, plankH - 2);

        // Subtle grain streaks inside each plank
        ctx.strokeStyle = 'rgba(104, 72, 46, 0.14)';
        ctx.lineWidth = 1;
        for (let g = 8; g < plankH - 4; g += 9) {
          ctx.beginPath();
          ctx.moveTo(x + 4, y + g);
          ctx.quadraticCurveTo(x + plankW * 0.5, y + g + ((row + col) % 2 === 0 ? 3 : -3), x + plankW - 6, y + g);
          ctx.stroke();
        }
      }
      // Horizontal plank seam
      ctx.fillStyle = 'rgba(90, 62, 40, 0.22)';
      ctx.fillRect(0, (row + 1) * plankH - 2, 512, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  if (renderer) {
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }
  return tex;
}

/**
 * Generates warm architectural plaster wall texture with subtle tonal depth
 */
export function createPlasterWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#F5EFE6');
    grad.addColorStop(1, '#EBE1D4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic plaster mottling
    for (let i = 0; i < 160; i++) {
      const x = (i * 73) % 256;
      const y = (i * 139) % 256;
      const r = 10 + (i % 18);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 252, 246, 0.22)' : 'rgba(196, 178, 162, 0.08)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

/**
 * Generates a woven pastel studio rug texture with geometric framing & fringe feel
 */
export function createWovenRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EFE6EA';
    ctx.fillRect(0, 0, 512, 384);

    // Outer dusty-lavender border frame
    ctx.strokeStyle = '#CBB6D4';
    ctx.lineWidth = 22;
    ctx.strokeRect(26, 26, 460, 332);

    // Inner warm mustard & pink hairline accents
    ctx.strokeStyle = '#E5BF45';
    ctx.lineWidth = 3;
    ctx.strokeRect(52, 52, 408, 280);

    // Subtle diamond star-atlas center medallion
    ctx.strokeStyle = 'rgba(167, 125, 152, 0.38)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(256, 98);
    ctx.lineTo(352, 192);
    ctx.lineTo(256, 286);
    ctx.lineTo(160, 192);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 192, 36, 0, Math.PI * 2);
    ctx.stroke();

    // Fine woven thread texture
    ctx.fillStyle = 'rgba(48, 40, 50, 0.035)';
    for (let y = 0; y < 384; y += 6) {
      ctx.fillRect(0, y, 512, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates perforated studio pegboard texture
 */
export function createPegboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#E7DDD0';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(72, 58, 52, 0.24)';
    for (let y = 12; y < 256; y += 16) {
      for (let x = 12; x < 256; x += 16) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

/**
 * Generates bespoke illustrated front cover texture for each interactive hero book
 */
export function createBookCoverTexture(options: {
  indexLabel: string;
  title: string;
  subtitle: string;
  bgColor: string;
}): THREE.CanvasTexture {
  const w = 384;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = options.bgColor;
    ctx.fillRect(0, 0, w, h);

    // Subtle linen spine crease
    ctx.fillStyle = 'rgba(48, 40, 50, 0.14)';
    ctx.fillRect(0, 0, 26, h);

    // Gilded Star-Atlas foil double border
    ctx.strokeStyle = '#F6DDA0';
    ctx.lineWidth = 4;
    ctx.strokeRect(38, 28, w - 62, h - 56);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, 38, w - 82, h - 76);

    // Index badge
    ctx.fillStyle = '#F6DDA0';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(options.indexLabel, w / 2 + 6, 86);

    // Celestial compass motif
    ctx.strokeStyle = 'rgba(246, 221, 160, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2 + 6, 200, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w / 2 + 6, 146);
    ctx.lineTo(w / 2 + 6, 254);
    ctx.moveTo(w / 2 - 48, 200);
    ctx.lineTo(w / 2 + 60, 200);
    ctx.stroke();

    ctx.fillStyle = '#2A222C';
    ctx.font = '700 30px "Cinzel", Georgia, serif';
    wrapCanvasText(ctx, options.title, w / 2 + 6, 315, w - 110, 38);

    ctx.fillStyle = '#3E3342';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    wrapCanvasText(ctx, options.subtitle, w / 2 + 6, 418, w - 120, 26);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an editorial card/book/screen CanvasTexture with crisp typography
 */
export function createLabeledCardTexture(options: {
  title: string;
  subtitle?: string;
  kicker?: string;
  bgColor: string;
  textColor?: string;
  accentColor?: string;
  width?: number;
  height?: number;
  variant?: 'book-spine' | 'id-card' | 'photo-plate' | 'screen' | 'cinema' | 'poster';
}): THREE.CanvasTexture {
  const w = options.width ?? 512;
  const h = options.height ?? 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = options.bgColor;
    ctx.fillRect(0, 0, w, h);

    const textColor = options.textColor ?? '#302832';
    const accent = options.accentColor ?? '#A77D98';

    if (options.variant === 'id-card') {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w, 92);
      ctx.fillStyle = '#FDFCF9';
      ctx.beginPath();
      ctx.roundRect(w * 0.36, 22, w * 0.28, 16, 8);
      ctx.fill();

      ctx.strokeStyle = 'rgba(48, 40, 50, 0.14)';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, w - 40, h - 40);

      if (options.kicker) {
        ctx.fillStyle = '#FDFCF9';
        ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(options.kicker.toUpperCase(), w / 2, 72);
      }

      ctx.fillStyle = textColor;
      ctx.font = '600 34px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      wrapCanvasText(ctx, options.title, w / 2, 188, w - 80, 44);

      if (options.subtitle) {
        ctx.fillStyle = '#765C48';
        ctx.font = '400 23px "Plus Jakarta Sans", sans-serif';
        wrapCanvasText(ctx, options.subtitle, w / 2, 340, w - 90, 32);
      }

      ctx.fillStyle = accent;
      ctx.fillRect(48, h - 78, w - 96, 3);
      ctx.fillStyle = '#817786';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText('STUDIO ATELIER · SHREEDHA', w / 2, h - 44);
    } else if (options.variant === 'photo-plate') {
      ctx.strokeStyle = 'rgba(118, 92, 72, 0.28)';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      const grad = ctx.createLinearGradient(56, 56, w - 56, h - 130);
      grad.addColorStop(0, accent + '55');
      grad.addColorStop(1, '#E6DCCE');
      ctx.fillStyle = grad;
      ctx.fillRect(56, 56, w - 112, h - 186);

      ctx.strokeStyle = 'rgba(48, 40, 50, 0.34)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(w / 2, (h - 70) / 2, 54, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = textColor;
      ctx.font = '500 22px "Italiana", Georgia, serif';
      ctx.textAlign = 'center';
      wrapCanvasText(ctx, options.title, w / 2, h - 88, w - 96, 28);
    } else if (options.variant === 'poster') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 20, w - 40, h - 40);

      ctx.fillStyle = accent + '40';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.42, w * 0.28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = textColor;
      ctx.font = '700 44px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      wrapCanvasText(ctx, options.title, w / 2, h * 0.42, w - 100, 52);

      if (options.subtitle) {
        ctx.fillStyle = '#765C48';
        ctx.font = '500 20px "JetBrains Mono", monospace';
        ctx.fillText(options.subtitle, w / 2, h - 64);
      }
    } else if (options.variant === 'cinema') {
      ctx.strokeStyle = '#E5BF45';
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.strokeStyle = 'rgba(229, 191, 69, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, w - 64, h - 64);

      ctx.fillStyle = '#E5BF45';
      ctx.font = '600 24px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('THE FILM CABINET', w / 2, h * 0.34);

      ctx.fillStyle = '#F8F3EE';
      ctx.font = '600 48px "Cinzel", Georgia, serif';
      ctx.fillText('COMING SOON', w / 2, h * 0.56);

      ctx.fillStyle = '#E7A2CA';
      ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Video Editing active across the Studio', w / 2, h * 0.74);
    } else if (options.variant === 'screen') {
      ctx.fillStyle = '#251F27';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#342D36';
      ctx.fillRect(24, 24, w - 48, 36);
      ctx.fillStyle = '#E7A2CA';
      ctx.beginPath();
      ctx.arc(46, 42, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E5BF45';
      ctx.beginPath();
      ctx.arc(68, 42, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#80D6B7';
      ctx.beginPath();
      ctx.arc(90, 42, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F8F3EE';
      ctx.font = '500 32px "Cinzel", serif';
      ctx.textAlign = 'left';
      ctx.fillText(options.title, 42, 124);

      ctx.fillStyle = '#80D6B7';
      ctx.font = '400 20px "JetBrains Mono", monospace';
      ctx.fillText(options.subtitle ?? 'creative.studio()', 42, 166);

      // Subtle code & waveform lines
      ctx.fillStyle = 'rgba(231, 162, 202, 0.4)';
      ctx.fillRect(42, 200, 180, 8);
      ctx.fillStyle = 'rgba(128, 214, 183, 0.35)';
      ctx.fillRect(42, 218, 260, 8);

      ctx.strokeStyle = '#B9A4D0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 42; x < w - 42; x += 14) {
        const y = 300 + Math.sin(x * 0.04) * 28 + Math.cos(x * 0.09) * 14;
        if (x === 42) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else {
      // Book spine with gilded ribs
      ctx.strokeStyle = '#F5DCA0';
      ctx.lineWidth = 5;
      ctx.strokeRect(18, 22, w - 36, h - 44);
      ctx.fillStyle = '#F5DCA0';
      ctx.fillRect(18, 66, w - 36, 5);
      ctx.fillRect(18, 82, w - 36, 2);
      ctx.fillRect(18, h - 70, w - 36, 5);
      ctx.fillRect(18, h - 86, w - 36, 2);

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = textColor;
      ctx.font = '700 30px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(options.title, 0, 0);
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): void {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[i] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
  }
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(48, 40, 50, 0.36)');
    grad.addColorStop(0.6, 'rgba(48, 40, 50, 0.13)');
    grad.addColorStop(1, 'rgba(48, 40, 50, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
