import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePrefersReducedMotion } from './useMotionPrefs';

interface AnimatedContentProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  distancePx?: number;
}

/**
 * Lightweight IntersectionObserver scroll reveal using compositor-only transform + opacity.
 */
export function AnimatedContent({
  children,
  className = '',
  delayMs = 0,
  distancePx = 18,
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reduced);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={`rb-animated-content ${visible ? 'is-visible' : ''} ${className}`}
      style={
        {
          '--rb-reveal-y': `${distancePx}px`,
          transitionDelay: `${reduced ? 0 : delayMs}ms`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
