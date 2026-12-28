import type { CSSProperties, ReactNode } from 'react';

interface StarBorderProps {
  children: ReactNode;
  className?: string;
  color?: string;
  speedSec?: number;
  radiusPx?: number;
}

/**
 * Sends a clean travelling light trace around the perimeter of a featured card
 * (used on the peak Gear V tier and the Lifetime Access card).
 */
export function StarBorder({
  children,
  className = '',
  color = 'var(--lime)',
  speedSec = 6,
  radiusPx = 12,
}: StarBorderProps) {
  return (
    <div
      className={`rb-star-border ${className}`}
      style={
        {
          '--rb-star-color': color,
          '--rb-star-duration': `${speedSec}s`,
          '--rb-star-radius': `${radiusPx}px`,
        } as CSSProperties
      }
    >
      <div className="rb-star-border-beam" aria-hidden="true" />
      <div className="rb-star-border-inner">{children}</div>
    </div>
  );
}
