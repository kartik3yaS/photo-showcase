import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useParticleCanvas } from '../hooks/useParticleCanvas';
import type { DominantColors } from '../utils/colorExtractor';
import './ParticleReveal.css';

interface ParticleRevealProps {
  active: boolean;
  imageSrc: string;
  colors: DominantColors | null;
  onComplete: () => void;
}

/**
 * Renders a canvas that animates thousands of particles
 * from screen edges into the assembled photograph shape.
 */
export function ParticleReveal({ active, imageSrc, colors, onComplete }: ParticleRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useParticleCanvas(canvasRef, { active, imageSrc, colors, onComplete });

  return (
    <motion.div
      className="particle-reveal-wrap"
      initial={{ opacity: 0 }}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.6 }}
    >
      <canvas ref={canvasRef} className="particle-canvas" />
    </motion.div>
  );
}
