import { useRef } from 'react';
import { useAmbientParticles } from '../hooks/useAmbientParticles';
import './Background.css';

interface BackgroundProps {
  colors: string[];
  active: boolean;
}

/**
 * Multi-layered cinematic background:
 * 1. Animated gradient base
 * 2. Soft floating light blobs
 * 3. SVG noise texture overlay
 * 4. Ambient particle canvas
 * 5. Vignette
 */
export function Background({ colors, active }: BackgroundProps) {
  const ambientCanvasRef = useRef<HTMLCanvasElement>(null);
  useAmbientParticles(ambientCanvasRef, active, colors);

  const c0 = colors[0] ?? 'rgba(30,20,60,0.8)';
  const c1 = colors[1] ?? 'rgba(20,10,40,0.8)';
  const c2 = colors[2] ?? 'rgba(10,5,30,0.8)';

  return (
    <div className="bg-root">
      {/* Animated gradient base */}
      <div
        className="bg-gradient"
        style={{
          background: `radial-gradient(ellipse 80% 60% at 20% 30%, ${c0}, transparent 70%),
                       radial-gradient(ellipse 60% 80% at 80% 70%, ${c1}, transparent 70%),
                       radial-gradient(ellipse 100% 100% at 50% 50%, ${c2}, transparent 80%),
                       #020205`,
        }}
      />

      {/* Floating light blobs */}
      <div className="bg-blobs">
        <div className="blob blob-1" style={{ background: c0 }} />
        <div className="blob blob-2" style={{ background: c1 }} />
        <div className="blob blob-3" style={{ background: c2 }} />
      </div>

      {/* Noise texture */}
      <div className="bg-noise" />

      {/* Ambient particles canvas */}
      <canvas ref={ambientCanvasRef} className="bg-ambient-canvas" />

      {/* Vignette overlay */}
      <div className="bg-vignette" />
    </div>
  );
}
