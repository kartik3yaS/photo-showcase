import { useState, useEffect, useCallback } from 'react';
import { TerminalLoader } from './components/TerminalLoader';
import { ParticleReveal } from './components/ParticleReveal';
import { PhotoFrame } from './components/PhotoFrame';
import { Background } from './components/Background';
import { extractDominantColors, type DominantColors } from './utils/colorExtractor';
import './App.css';

// The photograph to showcase
const PHOTO_SRC = '/photo.jpg';

/**
 * Application state machine:
 * terminal → particles → photo → complete
 */
type AppPhase =
  | 'terminal'      // Terminal typing animation
  | 'particles'     // Particle assembly animation
  | 'photo'         // Photo visible, caption fading in
  | 'complete';     // Everything settled

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('terminal');
  const [colors, setColors] = useState<DominantColors | null>(null);
  const [showCaption, setShowCaption] = useState(false);

  // Extract dominant colors early (runs in background during terminal)
  useEffect(() => {
    extractDominantColors(PHOTO_SRC).then(setColors);
  }, []);

  const handleTerminalComplete = useCallback(() => {
    setPhase('particles');
  }, []);

  const handleParticlesComplete = useCallback(() => {
    setPhase('photo');
    // Show caption after photo has settled
    setTimeout(() => setShowCaption(true), 2200);
    setTimeout(() => setPhase('complete'), 4000);
  }, []);

  const palette = colors?.palette ?? [];

  return (
    <div className="app-root">
      {/* Cinematic background — always present */}
      <Background colors={palette} active={phase !== 'terminal'} />

      {/* Phase 1: Terminal loading */}
      {phase === 'terminal' && (
        <TerminalLoader onComplete={handleTerminalComplete} />
      )}

      {/* Phase 2: Particle assembly canvas */}
      <ParticleReveal
        active={phase === 'particles'}
        imageSrc={PHOTO_SRC}
        colors={colors}
        onComplete={handleParticlesComplete}
      />

      {/* Phase 3+: The photo hero */}
      <main className="app-main">
        <PhotoFrame
          src={PHOTO_SRC}
          colors={colors}
          visible={phase === 'photo' || phase === 'complete'}
          showCaption={showCaption}
        />
      </main>
    </div>
  );
}
