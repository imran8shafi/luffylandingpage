import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { useFinePointer, usePrefersReducedMotion } from './useMotionPrefs';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  role?: string;
}

/**
 * Adds a subtle pointer-following radial glow across card surfaces and borders.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(245, 197, 66, 0.16)',
  role,
}: SpotlightCardProps) {
  const ref = useRef<HTMLElement | null>(null);
  const finePointer = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const active = finePointer && !reduced;

  const handleMove = (event: PointerEvent<HTMLElement>) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--rb-spot-x', `${(event.clientX - rect.left).toFixed(1)}px`);
    ref.current.style.setProperty('--rb-spot-y', `${(event.clientY - rect.top).toFixed(1)}px`);
    ref.current.style.setProperty('--rb-spot-o', '1');
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty('--rb-spot-o', '0');
  };

  return (
    <article
      ref={ref}
      role={role}
      className={`rb-spotlight-card ${className}`}
      style={{ '--rb-spot-color': spotlightColor } as CSSProperties}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </article>
  );
}
