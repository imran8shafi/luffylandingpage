import { useCallback, useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { usePrefersReducedMotion } from './useMotionPrefs';

interface Spark {
  x: number;
  y: number;
  angle: number;
  startTime: number;
  radius: number;
}

interface ClickSparkProps {
  children: ReactNode;
  sparkColor?: string;
  sparkCount?: number;
  sparkRadius?: number;
  durationMs?: number;
  className?: string;
}

/**
 * Renders a crisp burst of straw-gold sparks when a visitor clicks a primary CTA.
 * Non-blocking overlay canvas preserves focus rings, keyboard actions, and form submits.
 */
export function ClickSpark({
  children,
  sparkColor,
  sparkCount = 8,
  sparkRadius = 26,
  durationMs = 380,
  className = '',
}: ClickSparkProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Spark[]>([]);
  const rafRef = useRef<number | null>(null);
  const reduced = usePrefersReducedMotion();

  const resolveColor = useCallback(() => {
    if (sparkColor) return sparkColor;
    if (typeof window === 'undefined') return '#F5C542';
    return (
      getComputedStyle(document.documentElement).getPropertyValue('--lime').trim() || '#F5C542'
    );
  }, [sparkColor]);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const now = performance.now();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const color = resolveColor();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    sparksRef.current = sparksRef.current.filter((spark) => {
      const elapsed = now - spark.startTime;
      if (elapsed >= durationMs) return false;

      const t = elapsed / durationMs;
      const eased = 1 - Math.pow(1 - t, 3);
      const dist = eased * spark.radius * dpr;
      const lineLen = (1 - eased) * 10 * dpr;

      const x1 = spark.x + Math.cos(spark.angle) * dist;
      const y1 = spark.y + Math.sin(spark.angle) * dist;
      const x2 = spark.x + Math.cos(spark.angle) * (dist + lineLen);
      const y2 = spark.y + Math.sin(spark.angle) * (dist + lineLen);

      ctx.strokeStyle = color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 2 * dpr;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      return true;
    });

    ctx.globalAlpha = 1;
    if (sparksRef.current.length > 0) {
      rafRef.current = window.requestAnimationFrame(animate);
    } else {
      rafRef.current = null;
    }
  }, [durationMs, resolveColor]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const rect = wrapper.getBoundingClientRect();
    const pad = 28;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round((rect.width + pad * 2) * dpr);
    const targetH = Math.round((rect.height + pad * 2) * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const originX = (event.clientX - rect.left + pad) * dpr;
    const originY = (event.clientY - rect.top + pad) * dpr;
    const now = performance.now();

    for (let i = 0; i < sparkCount; i += 1) {
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.25;
      sparksRef.current.push({
        x: originX,
        y: originY,
        angle,
        startTime: now,
        radius: sparkRadius * (0.85 + Math.random() * 0.3),
      });
    }

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(animate);
    }
  };

  return (
    <div ref={wrapperRef} className={`rb-click-spark ${className}`} onClickCapture={handleClick}>
      {children}
      <canvas ref={canvasRef} className="rb-click-spark-canvas" aria-hidden="true" />
    </div>
  );
}
