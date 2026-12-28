import React, { useEffect, useRef } from 'react';
import { SnowDensity } from '../types';

interface SnowOverlayProps {
  density: SnowDensity;
}

interface Flake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  drift: number;
  phase: number;
  alpha: number;
  gold: boolean;
}

const COUNT_MAP: Record<SnowDensity, number> = {
  off: 0,
  light: 32,
  medium: 68,
  blizzard: 128,
};

export const SnowOverlay: React.FC<SnowOverlayProps> = ({ density }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = COUNT_MAP[density];
    if (count === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const resize = () => {
      canvas.width = canvas.offsetWidth || window.innerWidth;
      canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const flakes: Flake[] = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() < 0.25 ? 4 : Math.random() < 0.65 ? 3 : 2,
      speedY: (density === 'blizzard' ? 68 : 26) + Math.random() * (density === 'blizzard' ? 75 : 42),
      drift: (density === 'blizzard' ? -38 : 12) + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.5,
      gold: Math.random() < 0.08,
    }));

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        f.x += (f.drift + Math.sin(now * 0.001 + f.phase) * 14) * dt;

        if (f.y > canvas.height + 6) {
          f.y = -6;
          f.x = Math.random() * canvas.width;
        }
        if (f.x < -8) f.x = canvas.width + 6;
        if (f.x > canvas.width + 8) f.x = -6;

        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.gold ? '#fde68a' : '#f1f5f9';
        // Crisp square pixel snowflakes
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [density]);

  if (density === 'off') return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="snow-canvas"
      className="absolute inset-0 w-full h-full pointer-events-none z-30 pixelated"
    />
  );
};
