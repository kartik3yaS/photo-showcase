import { useEffect, useRef } from 'react';
import type { DominantColors } from '../utils/colorExtractor';

interface Particle {
  // Starting position (screen edge)
  initX: number;
  initY: number;
  // Current position
  x: number;
  y: number;
  // Target position in image
  tx: number;
  ty: number;
  // Image pixel color
  imageColor: string;
  // Pre-assembly palette color
  paletteColor: string;
  size: number;
  alpha: number;
  // 0..1 — controls how early/late this particle starts moving
  delay: number;
  // For post-assembly drift
  phase: number;
}

interface UseParticleCanvasOptions {
  active: boolean;
  imageSrc: string;
  colors: DominantColors | null;
  onComplete: () => void;
}

const PARTICLE_COUNT = 3000;
const ASSEMBLY_DURATION = 3800; // ms total for all particles to arrive

/**
 * High-performance Canvas-based particle assembly system.
 *
 * Flow:
 * 1. Particles spawn on all 4 screen edges with palette colors.
 * 2. Over ASSEMBLY_DURATION ms, they travel (with staggered delays)
 *    to their target positions in the image grid.
 * 3. Color transitions from palette → image pixel color.
 * 4. After assembly, particles gently drift in place.
 */
export function useParticleCanvas(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  options: UseParticleCanvasOptions
) {
  const { active, imageSrc, colors, onComplete } = options;
  const rafRef = useRef<number>(0);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!active || !canvasRef.current || !colors) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = W;
    canvas.height = H;

    completedRef.current = false;
    cancelAnimationFrame(rafRef.current);

    // ── 1. Load the image and sample pixel colors ──────────────────────────
    const img = new Image();
    img.src = imageSrc;

    img.onload = () => {
      // Calculate image display bounds (centered, scaled to fit)
      const maxW = Math.min(W * 0.72, 700);
      const maxH = H * 0.72;
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
      const iw = Math.floor(img.naturalWidth * scale);
      const ih = Math.floor(img.naturalHeight * scale);
      const ix = Math.floor((W - iw) / 2);
      const iy = Math.floor((H - ih) / 2);

      // Downsample image into a temporary canvas to read pixel data
      const tmp = document.createElement('canvas');
      tmp.width = iw;
      tmp.height = ih;
      const tCtx = tmp.getContext('2d')!;
      tCtx.drawImage(img, 0, 0, iw, ih);
      const imgData = tCtx.getImageData(0, 0, iw, ih);

      // ── 2. Build particle grid ──────────────────────────────────────────
      const palette = colors.palette;
      const particles: Particle[] = [];

      const aspectRatio = iw / ih;
      const gridCols = Math.ceil(Math.sqrt(PARTICLE_COUNT * aspectRatio));
      const gridRows = Math.ceil(PARTICLE_COUNT / gridCols);
      const cellW = iw / gridCols;
      const cellH = ih / gridRows;

      for (let row = 0; row < gridRows; row++) {
        for (let col = 0; col < gridCols; col++) {
          if (particles.length >= PARTICLE_COUNT) break;

          // Sample image color at this cell center
          const px = Math.min(Math.floor(col * cellW + cellW / 2), iw - 1);
          const py = Math.min(Math.floor(row * cellH + cellH / 2), ih - 1);
          const i4 = (py * iw + px) * 4;
          const r = imgData.data[i4];
          const g = imgData.data[i4 + 1];
          const b = imgData.data[i4 + 2];

          // Target position in display coordinates
          const tx = ix + col * cellW + cellW / 2;
          const ty = iy + row * cellH + cellH / 2;

          // Random spawn position on one of the 4 screen edges
          const edge = Math.floor(Math.random() * 4);
          let sx = 0, sy = 0;
          switch (edge) {
            case 0: sx = Math.random() * W;      sy = -8; break;     // top
            case 1: sx = W + 8;                  sy = Math.random() * H; break; // right
            case 2: sx = Math.random() * W;      sy = H + 8; break;  // bottom
            case 3: sx = -8;                     sy = Math.random() * H; break; // left
          }

          particles.push({
            initX: sx,
            initY: sy,
            x: sx,
            y: sy,
            tx,
            ty,
            imageColor: `rgb(${r},${g},${b})`,
            paletteColor: palette[Math.floor(Math.random() * palette.length)],
            size: Math.random() * 1.4 + 0.4,
            alpha: Math.random() * 0.5 + 0.4,
            delay: Math.random() * 0.35, // stagger 0..35% of duration
            phase: Math.random() * Math.PI * 2,
          });
        }
      }

      // ── 3. Animation loop ───────────────────────────────────────────────
      const startTime = performance.now();
      let notifiedComplete = false;

      /** Smooth easing for realistic travel */
      const easeOutExpo = (t: number) =>
        t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

      /** Linearly interpolate a color channel */
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

      /** Parse "rgb(r,g,b)" string */
      const parseRgb = (s: string): [number, number, number] => {
        const m = s.match(/[\d.]+/g);
        return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128];
      };

      /** Parse "rgba(r,g,b,a)" string */
      const parseRgba = (s: string): [number, number, number] => {
        const m = s.match(/[\d.]+/g);
        return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128];
      };

      function drawFrame() {
        const now = performance.now();
        const elapsed = now - startTime;
        const globalT = Math.min(elapsed / ASSEMBLY_DURATION, 1);

        ctx.clearRect(0, 0, W, H);

        for (const p of particles) {
          // Each particle has a staggered start within the global progress
          const localT = Math.max(0, (globalT - p.delay) / (1 - p.delay));
          const eased = easeOutExpo(Math.min(localT, 1));

          // Position interpolation
          p.x = lerp(p.initX, p.tx, eased);
          p.y = lerp(p.initY, p.ty, eased);

          // Color interpolation: palette → image pixel
          const [pr, pg, pb] = parseRgba(p.paletteColor);
          const [ir, ig, ib] = parseRgb(p.imageColor);
          const colorT = Math.min(localT * 1.6, 1); // color arrives slightly before position
          const cr = Math.round(lerp(pr, ir, colorT));
          const cg = Math.round(lerp(pg, ig, colorT));
          const cb = Math.round(lerp(pb, ib, colorT));

          // Alpha: fade in at start, stay solid during assembly
          const alpha = p.alpha * Math.min(localT * 4, 1);

          ctx.globalAlpha = alpha;
          ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 1;

        if (globalT < 1) {
          rafRef.current = requestAnimationFrame(drawFrame);
        } else {
          // Transition to drift loop
          if (!notifiedComplete) {
            notifiedComplete = true;
            onComplete();
          }
          rafRef.current = requestAnimationFrame(driftFrame);
        }
      }

      /** After assembly: particles gently float in place */
      function driftFrame() {
        const now = performance.now();
        ctx.clearRect(0, 0, W, H);

        for (const p of particles) {
          const dx = Math.sin(now * 0.00075 + p.phase) * 1.6;
          const dy = Math.cos(now * 0.00055 + p.phase) * 1.1;
          p.x = p.tx + dx;
          p.y = p.ty + dy;

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.imageColor;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 1;
        rafRef.current = requestAnimationFrame(driftFrame);
      }

      rafRef.current = requestAnimationFrame(drawFrame);
    };

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [active, imageSrc, colors]);

  // Global cleanup
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);
}
