import { useEffect, useRef } from 'react';

type Theme = 'light' | 'dark';

type Drop = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  length: number;
};

const FONT =
  '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

function random(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/**
 * Timefall: a sparse ASCII drizzle drifting over the water. Thin enough to
 * read as weather, not as another school of creatures.
 */
export default function Timefall({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let raf = 0;
    let last = performance.now();
    let width = 0;
    let height = 0;
    let cellW = 12;
    let cellH = 17;
    let cols = 0;
    let rows = 0;
    let drops: Drop[] = [];

    const seed = () => {
      const count = cols >= 80 ? 56 : 28;
      drops = Array.from({ length: count }, () => ({
        x: random(-4, cols + 2),
        y: random(-6, rows + 2),
        vx: random(3.5, 7.5),
        vy: random(9, 16),
        alpha: random(0.08, 0.2),
        length: Math.random() < 0.4 ? 2 : 1,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cellW = Math.max(8, Math.min(13, Math.round(width / 124)));
      cellH = Math.round(cellW * 1.45);
      cols = Math.ceil(width / cellW);
      rows = Math.ceil(height / cellH);
      seed();
    };

    const update = (dt: number) => {
      for (const drop of drops) {
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;

        if (drop.y > rows + 3) {
          drop.y = random(-8, -2);
          drop.x = random(-4, cols + 2);
        }
        if (drop.x > cols + 3) drop.x = -3;
      }
    };

    const draw = () => {
      const ink: readonly [number, number, number] =
        themeRef.current === 'dark' ? [178, 200, 196] : [52, 72, 74];
      ctx.clearRect(0, 0, width, height);
      ctx.font = `600 ${Math.round(cellH * 0.78)}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const drop of drops) {
        const x = (drop.x + 0.5) * cellW;
        const y = (drop.y + 0.5) * cellH;
        ctx.fillStyle = `rgba(${ink[0]}, ${ink[1]}, ${ink[2]}, ${drop.alpha.toFixed(3)})`;
        ctx.fillText('/', x, y);

        if (drop.length === 2) {
          ctx.fillStyle = `rgba(${ink[0]}, ${ink[1]}, ${ink[2]}, ${(drop.alpha * 0.45).toFixed(3)})`;
          ctx.fillText('/', x - cellW * 0.42, y - cellH * 0.92);
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };

    resize();

    if (reduced) {
      draw();
    } else {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    const observer = new ResizeObserver(() => {
      resize();
      draw();
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="timefall block h-full w-full"
    />
  );
}
