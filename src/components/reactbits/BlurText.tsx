import { useEffect, useState, type CSSProperties } from 'react';
import { usePrefersReducedMotion } from './useMotionPrefs';

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  stepMs?: number;
}

/**
 * Transitions words smoothly into crisp focus on mount while keeping text
 * immediately present in the DOM for accessibility and fast scanning.
 */
export function BlurText({ text, className = '', delay = 40, stepMs = 55 }: BlurTextProps) {
  const reduced = usePrefersReducedMotion();
  const [revealed, setRevealed] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setRevealed(true);
      return;
    }
    const raf = window.requestAnimationFrame(() => setRevealed(true));
    return () => window.cancelAnimationFrame(raf);
  }, [reduced, text]);

  const words = text.split(' ').filter(Boolean);

  return (
    <span className={`rb-blur-text ${className}`}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className={`rb-blur-word ${revealed ? 'is-revealed' : ''}`}
          style={
            {
              transitionDelay: `${reduced ? 0 : delay + index * stepMs}ms`,
            } as CSSProperties
          }
        >
          {word}
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  );
}
