/**
 * Extracts dominant colors from an image using canvas pixel sampling.
 * Returns an array of CSS color strings for use in glow/ambient effects.
 */

export interface DominantColors {
  primary: string;
  secondary: string;
  accent: string;
  palette: string[];
}

interface RGB {
  r: number;
  g: number;
  b: number;
  count: number;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [h * 360, s * 100, l * 100];
}

function quantizeColor(r: number, g: number, b: number, factor = 32): string {
  const qr = Math.round(r / factor) * factor;
  const qg = Math.round(g / factor) * factor;
  const qb = Math.round(b / factor) * factor;
  return `${qr},${qg},${qb}`;
}

export async function extractDominantColors(src: string): Promise<DominantColors> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 100; // Downsample for performance
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        const colorMap: Map<string, RGB> = new Map();

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
          if (a < 128) continue; // Skip transparent
          const [, sat, lum] = rgbToHsl(r, g, b);
          if (lum < 10 || lum > 92 || sat < 8) continue; // Skip near-black/white/gray
          const key = quantizeColor(r, g, b);
          const existing = colorMap.get(key);
          if (existing) {
            existing.count++;
          } else {
            colorMap.set(key, { r, g, b, count: 1 });
          }
        }

        const sorted = Array.from(colorMap.values())
          .sort((a, b) => b.count - a.count)
          .slice(0, 8);

        if (sorted.length === 0) {
          resolve({
            primary: '#6366f1',
            secondary: '#a855f7',
            accent: '#ec4899',
            palette: ['#6366f1', '#a855f7', '#ec4899', '#f59e0b'],
          });
          return;
        }

        const toRgba = (c: RGB, alpha = 0.8) =>
          `rgba(${c.r},${c.g},${c.b},${alpha})`;

        resolve({
          primary: toRgba(sorted[0]),
          secondary: toRgba(sorted[Math.min(1, sorted.length - 1)]),
          accent: toRgba(sorted[Math.min(2, sorted.length - 1)]),
          palette: sorted.map((c) => toRgba(c, 0.7)),
        });
      } catch {
        resolve({
          primary: '#6366f1',
          secondary: '#a855f7',
          accent: '#ec4899',
          palette: ['#6366f1', '#a855f7', '#ec4899'],
        });
      }
    };
    img.onerror = () => {
      resolve({
        primary: '#6366f1',
        secondary: '#a855f7',
        accent: '#ec4899',
        palette: ['#6366f1', '#a855f7', '#ec4899'],
      });
    };
    img.src = src;
  });
}
