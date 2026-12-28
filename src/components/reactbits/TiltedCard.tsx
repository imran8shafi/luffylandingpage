import { useRef, type PointerEvent, type ReactNode } from 'react';
import { useFinePointer, usePrefersReducedMotion } from './useMotionPrefs';

interface TiltedCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

/**
 * Adds restrained 3D pointer tilt and a subtle directional glare to the hero card.
 * Gracefully stays flat on touch devices and when reduced motion is preferred.
 */
export function TiltedCard({ children, className = '', maxTiltDeg = 5.5 }: TiltedCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const active = !reduced && finePointer;

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * (maxTiltDeg * 2);
    const rotateX = (0.5 - y) * (maxTiltDeg * 2);

    ref.current.style.setProperty('--rb-tilt-rx', `${rotateX.toFixed(2)}deg`);
    ref.current.style.setProperty('--rb-tilt-ry', `${rotateY.toFixed(2)}deg`);
    ref.current.style.setProperty('--rb-glare-x', `${(x * 100).toFixed(1)}%`);
    ref.current.style.setProperty('--rb-glare-y', `${(y * 100).toFixed(1)}%`);
    ref.current.style.setProperty('--rb-glare-o', '1');
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty('--rb-tilt-rx', '0deg');
    ref.current.style.setProperty('--rb-tilt-ry', '0deg');
    ref.current.style.setProperty('--rb-glare-o', '0');
  };

  return (
    <div
      ref={ref}
      className={`rb-tilted-card ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
      {active && <div className="rb-tilted-glare" aria-hidden="true" />}
    </div>
  );
}
