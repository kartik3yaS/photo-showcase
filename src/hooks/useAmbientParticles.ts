import { useEffect, useRef } from 'react';

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  pulse: number;
}

/**
 * Renders subtle ambient floating particles in the background.
 * These are separate from the assembly particles — they create
 * the sense of a living, breathing background.
 */
export function useAmbientParticles(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  active: boolean,
  palette: string[]
) {
  const rafRef = useRef<number>(0);
  const particlesRef = useRef<AmbientParticle[]>([]);

  useEffect(() => {
    if (!active || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const COUNT = 80;
    const colors = palette.length > 0 ? palette : ['rgba(99,102,241,0.5)', 'rgba(168,85,247,0.5)'];

    particlesRef.current = Array.from({ length: COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.3 + 0.05,
      color: colors[Math.floor(Math.random() * colors.length)],
      pulse: Math.random() * Math.PI * 2,
    }));

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const now = performance.now();

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;
        if (p.y < -10) p.y = canvas.height + 10;
        if (p.y > canvas.height + 10) p.y = -10;

        const pulseAlpha = p.alpha * (0.5 + 0.5 * Math.sin(now * 0.001 + p.pulse));
        ctx.globalAlpha = pulseAlpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(animate);
    }

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, palette]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);
}
