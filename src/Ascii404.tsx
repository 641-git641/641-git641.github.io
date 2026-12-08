import { useEffect, useRef } from 'react';
import type { Theme } from './ascii-sharks';

const MASK = [
  '00010001110000010',
  '00110010001000110',
  '01010010001001010',
  '11111010001011111',
  '00010010001000010',
  '00010010001000010',
  '00010001110000010',
];

const GLYPHS = ['#', '%', '&', '8'];

const COLS = 17;
const ROWS = 7;

type Props = {
  theme: Theme;
  opened: boolean;
};

export default function Ascii404({ theme, opened }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!opened) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ink = theme === 'light' ? '24, 32, 34' : '232, 242, 236';

    const chars = Array.from({ length: COLS * ROWS }, () => '0');
    const nextRoll = new Float64Array(COLS * ROWS);
    const start = performance.now();

    let width = 0;
    let height = 0;
    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      const cellW = width / COLS;
      const cellH = height / ROWS;
      const size = Math.min(cellW * 1.02, cellH * 1.12);

      ctx.font = `600 ${size}px "Geist Mono", ui-monospace, Menlo, monospace`;
      ctx.textAlign = 'center';
      const scan = (t / 780) % (ROWS + 1);
      ctx.textBaseline = 'middle';

      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          if (MASK[row][col] !== '1') continue;

          const index = row * COLS + col;

          // Cells settle in from the top-left once the panel opens.
          const reveal = Math.min(1, Math.max(0, (t - start - (col + row) * 55) / 260));
          if (reveal <= 0) continue;

          if (t > nextRoll[index]) {
            chars[index] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
            nextRoll[index] = t + 170 + Math.random() * 420;
          }

          const wave = Math.sin(t * 0.0015 + col * 0.5 + row * 0.95);
          const lift = Math.abs(row + 0.5 - scan) < 0.7 ? 0.24 : 0;
          const alpha = Math.min(0.92, (0.5 + 0.38 * (0.5 + 0.5 * wave) + lift) * reveal);

          ctx.fillStyle = `rgba(${ink}, ${alpha.toFixed(3)})`;
          ctx.fillText(chars[index], (col + 0.5) * cellW, (row + 0.52) * cellH);
        }
      }
    };

    if (reduced) {
      draw(performance.now());
    } else {
      const loop = (t: number) => {
        draw(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [theme, opened]);

  return <canvas ref={canvasRef} className="rail__404" aria-hidden="true" />;
}
