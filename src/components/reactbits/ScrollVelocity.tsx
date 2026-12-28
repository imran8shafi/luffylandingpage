import { useEffect, useRef, type ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import { usePrefersReducedMotion } from './useMotionPrefs';

interface ScrollVelocityProps {
  items: string[];
  baseSpeed?: number;
  className?: string;
  separator?: ReactNode;
}

/**
 * Continuous kinetic marquee that subtly accelerates in response to page scroll speed.
 */
export function ScrollVelocity({
  items,
  baseSpeed = 38,
  className = '',
  separator,
}: ScrollVelocityProps) {
  const reduced = usePrefersReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const group = groupRef.current;
    if (!track || !group || reduced || items.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    let lastScrollY = window.scrollY;
    let velocityBoost = 0;
    let groupWidth = group.getBoundingClientRect().width || 1;
    let direction = 1;

    const resizeObserver = new ResizeObserver(() => {
      groupWidth = group.getBoundingClientRect().width || 1;
    });
    resizeObserver.observe(group);

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      if (delta !== 0) {
        direction = delta > 0 ? 1 : -1;
        velocityBoost = Math.min(260, velocityBoost + Math.abs(delta) * 2.4);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      velocityBoost *= Math.pow(0.08, dt);
      const speed = baseSpeed + velocityBoost;
      offset += speed * dt * direction;

      if (offset >= groupWidth) offset -= groupWidth;
      if (offset < 0) offset += groupWidth;

      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      resizeObserver.disconnect();
    };
  }, [baseSpeed, items, reduced]);

  const renderGroup = (isClone: boolean) => (
    <div
      ref={isClone ? undefined : groupRef}
      className="rb-velocity-group"
      aria-hidden={isClone ? 'true' : undefined}
    >
      {items.map((word, idx) => (
        <span key={`${word}-${idx}-${isClone ? 'c' : 'o'}`} className="rb-velocity-item">
          <span>{word}</span>
          {separator ?? <Sparkles size={16} aria-hidden="true" />}
        </span>
      ))}
    </div>
  );

  if (reduced) {
    return (
      <div className={`wrap ${className}`}>
        {items.map((word, idx) => (
          <span key={`${word}-${idx}`} style={{ display: 'contents' }}>
            <span>{word}</span>
            {idx < items.length - 1 && (separator ?? <Sparkles size={16} aria-hidden="true" />)}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className={`rb-velocity-viewport ${className}`}>
      <div ref={trackRef} className="rb-velocity-track">
        {renderGroup(false)}
        {renderGroup(true)}
        {renderGroup(true)}
      </div>
    </div>
  );
}
