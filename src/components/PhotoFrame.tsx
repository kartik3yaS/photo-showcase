import { useRef } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { useMousePosition, useDeviceOrientation } from '../hooks/useTilt';
import type { DominantColors } from '../utils/colorExtractor';
import './PhotoFrame.css';

interface PhotoFrameProps {
  src: string;
  colors: DominantColors | null;
  visible: boolean;
  showCaption: boolean;
}

/**
 * The hero photo frame with 3D tilt, animated glow, and glassmorphism styling.
 * Mouse movement drives subtle perspective rotation (max ±6°).
 */
export function PhotoFrame({ src, colors, visible, showCaption }: PhotoFrameProps) {
  const mouse = useMousePosition();
  const gyro = useDeviceOrientation();

  // Use gyro on mobile, mouse on desktop
  const rawX = gyro ? gyro.x : mouse.x;
  const rawY = gyro ? gyro.y : mouse.y;

  const MAX_ROTATE = 6; // degrees

  // Spring-based smooth rotation
  const springConfig = { stiffness: 60, damping: 20, mass: 0.8 };
  const rotateY = useSpring(rawX * MAX_ROTATE, springConfig);
  const rotateX = useSpring(-rawY * MAX_ROTATE, springConfig);

  // Parallax shift for glow
  const glowX = useTransform(rotateY, [-MAX_ROTATE, MAX_ROTATE], ['-12px', '12px']);
  const glowY = useTransform(rotateX, [-MAX_ROTATE, MAX_ROTATE], ['12px', '-12px']);

  const primary = colors?.primary ?? 'rgba(99,102,241,0.6)';
  const secondary = colors?.secondary ?? 'rgba(168,85,247,0.6)';
  const accent = colors?.accent ?? 'rgba(236,72,153,0.4)';

  return (
    <div className="photo-scene-wrap">
      <motion.div
        className="photo-scene"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.92 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Animated ambient glow behind photo */}
        <motion.div
          className="photo-glow"
          style={{
            x: glowX,
            y: glowY,
            background: `radial-gradient(ellipse 70% 60% at 50% 50%, ${primary}, ${secondary}, ${accent}, transparent)`,
          }}
          animate={{
            scale: [1, 1.06, 1, 1.04, 1],
            opacity: [0.45, 0.6, 0.5, 0.55, 0.45],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* 3D tilt container */}
        <motion.div
          className="photo-tilt"
          style={{
            rotateX,
            rotateY,
            transformPerspective: 900,
          }}
        >
          {/* Glassmorphism backdrop */}
          <div
            className="photo-glass"
            style={{
              boxShadow: `
                0 0 0 1px rgba(255,255,255,0.06),
                0 24px 64px rgba(0,0,0,0.7),
                0 0 80px ${primary},
                0 0 160px ${secondary}
              `,
            }}
          >
            {/* The photograph */}
            <motion.img
              src={src}
              alt="Featured photograph"
              className="photo-img"
              initial={{ filter: 'blur(16px)', opacity: 0 }}
              animate={
                visible
                  ? { filter: 'blur(0px)', opacity: 1 }
                  : { filter: 'blur(16px)', opacity: 0 }
              }
              transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            />

            {/* Subtle inner highlight */}
            <div className="photo-highlight" />
          </div>
        </motion.div>
      </motion.div>

      {/* Caption */}
      <motion.p
        className="photo-caption"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: showCaption ? 1 : 0, y: showCaption ? 0 : 12 }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
      >
        Some things deserve better rendering.
      </motion.p>
    </div>
  );
}
