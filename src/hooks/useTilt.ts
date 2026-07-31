import { useEffect, useState, useRef } from 'react';

export interface MousePosition {
  x: number; // normalized -1 to 1
  y: number; // normalized -1 to 1
}

/**
 * Tracks normalized mouse position across the viewport.
 * Returns values in range [-1, 1] for use in 3D tilt calculations.
 */
export function useMousePosition(): MousePosition {
  const [pos, setPos] = useState<MousePosition>({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      setPos({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      });
    };
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return pos;
}

/**
 * Tracks device orientation for mobile gyroscope tilt.
 * Returns values in range [-1, 1].
 */
export function useDeviceOrientation(): MousePosition | null {
  const [orientation, setOrientation] = useState<MousePosition | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (!isMobile) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const gamma = e.gamma ?? 0; // left-right tilt, -90 to 90
      const beta = e.beta ?? 0;   // front-back tilt, -180 to 180
      setOrientation({
        x: Math.max(-1, Math.min(1, gamma / 30)),
        y: Math.max(-1, Math.min(1, (beta - 45) / 30)),
      });
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, []);

  return orientation;
}

/**
 * Smoothly interpolates a value toward a target using spring-like lerp.
 */
export function useSmoothValue(target: number, factor = 0.08): number {
  const current = useRef(target);
  const [value, setValue] = useState(target);

  useEffect(() => {
    let raf: number;
    const animate = () => {
      current.current += (target - current.current) * factor;
      setValue(current.current);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [target, factor]);

  return value;
}
