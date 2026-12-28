import type { ReactNode } from 'react';

interface ShinyTextProps {
  children: ReactNode;
  className?: string;
  speedSec?: number;
}

/**
 * Sweeps a restrained straw-gold to warm-ivory sheen across display accent text.
 */
export function ShinyText({ children, className = '', speedSec = 4.6 }: ShinyTextProps) {
  return (
    <span
      className={`rb-shiny-text ${className}`}
      style={{ animationDuration: `${speedSec}s` }}
    >
      {children}
    </span>
  );
}
