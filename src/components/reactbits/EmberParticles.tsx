import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from './useMotionPrefs';

interface EmberParticlesProps {
  className?: string;
}

interface Ember {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  crimson: boolean;
}

/**
 * Low-density ambient straw-gold & crimson embers drifting behind the hero section.
 * Automatically pauses when scrolled offscreen or when reduced motion is enabled.
 */
export function EmberParticles({ className = '' }: EmberParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let running = true;
    let width = 0;
    let height = 0;
    let embers: Ember[] = [];

    const readAccent = () =>
      getComputedStyle(document.documentElement).getPropertyValue('--lime').trim() || '#F5C542';

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 760 ? 14 : 26;
      embers = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(0.18 + Math.random() * 0.34),
        alpha: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        crimson: Math.random() < 0.28,
      }));
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      (entries) => {
        running = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    let time = 0;
    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!running || width === 0 || height === 0) return;

      time += 0.016;
      ctx.clearRect(0, 0, width, height);
      const accent = readAccent();

      for (const e of embers) {
        e.x += e.vx + Math.sin(time + e.phase) * 0.14;
        e.y += e.vy;

        if (e.y < -8) {
          e.y = height + 8;
          e.x = Math.random() * width;
        }
        if (e.x < -8) e.x = width + 8;
        if (e.x > width + 8) e.x = -8;

        const twinkle = 0.72 + Math.sin(time * 2.1 + e.phase) * 0.28;
        ctx.globalAlpha = e.alpha * twinkle;
        ctx.fillStyle = e.crimson ? '#E63946' : accent;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [reduced]);

  if (reduced) return null;

  return <canvas ref={canvasRef} className={`rb-ember-canvas ${className}`} aria-hidden="true" />;
}
