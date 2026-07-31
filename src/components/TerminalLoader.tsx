import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './TerminalLoader.css';

interface TerminalLoaderProps {
  onComplete: () => void;
}

const COMMANDS = [
  { text: '> Initializing render engine...', delay: 600 },
  { text: '> Loading image assets...', delay: 500 },
  { text: '> Scanning pixel matrix...', delay: 700 },
  { text: '> Building render graph...', delay: 800 },
  { text: '> Compiling shader programs...', delay: 600 },
  { text: '> Optimizing color space...', delay: 500 },
  { text: '> Generating particle mesh...', delay: 900 },
  { text: '> Rendering...', delay: 1200 },
  { text: '', delay: 400 }, // spacer
  { text: '> Render Complete.', delay: 0 },
];

const TYPING_SPEED = 38; // ms per character
const VARIATION = 18;    // random variation

/**
 * Simulates a realistic terminal typing experience before revealing the photo.
 */
export function TerminalLoader({ onComplete }: TerminalLoaderProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [currentLine, setCurrentLine] = useState('');
  const [commandIndex, setCommandIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [visible, setVisible] = useState(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (commandIndex >= COMMANDS.length) {
      // All commands typed — show "Render Complete" blink then fade
      setTimeout(() => {
        setIsDone(true);
        setTimeout(() => {
          setVisible(false);
          setTimeout(onComplete, 800);
        }, 1200);
      }, 600);
      return;
    }

    const cmd = COMMANDS[commandIndex];

    if (cmd.text === '') {
      // Spacer line — just push empty and move on
      setTimeout(() => {
        setLines(prev => [...prev, '']);
        setCommandIndex(i => i + 1);
        setCharIndex(0);
        setCurrentLine('');
      }, cmd.delay);
      return;
    }

    if (charIndex < cmd.text.length) {
      const speed = TYPING_SPEED + (Math.random() * VARIATION - VARIATION / 2);
      timeoutRef.current = setTimeout(() => {
        setCurrentLine(prev => prev + cmd.text[charIndex]);
        setCharIndex(i => i + 1);
      }, speed);
    } else {
      // Line done — pause then move to next
      timeoutRef.current = setTimeout(() => {
        setLines(prev => [...prev, cmd.text]);
        setCurrentLine('');
        setCharIndex(0);
        setCommandIndex(i => i + 1);
      }, cmd.delay);
    }

    return () => clearTimeout(timeoutRef.current);
  }, [commandIndex, charIndex]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="terminal-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
        >
          <motion.div
            className="terminal-window"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            {/* Terminal header dots */}
            <div className="terminal-header">
              <span className="dot dot-red" />
              <span className="dot dot-yellow" />
              <span className="dot dot-green" />
              <span className="terminal-title">render.sh</span>
            </div>

            <div className="terminal-body">
              {lines.map((line, i) => (
                <div key={i} className={`terminal-line ${line.includes('Complete') ? 'line-complete' : ''}`}>
                  {line}
                </div>
              ))}

              {/* Current typing line */}
              {currentLine && (
                <div className="terminal-line">
                  {currentLine}
                  <span className={`cursor ${isDone ? 'cursor-blink' : 'cursor-solid'}`}>█</span>
                </div>
              )}

              {/* Idle cursor when waiting for next command */}
              {!currentLine && commandIndex < COMMANDS.length && (
                <div className="terminal-line">
                  <span className="cursor cursor-blink">█</span>
                </div>
              )}

              {isDone && (
                <div className="terminal-line line-complete">
                  <span className="cursor cursor-blink">█</span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
