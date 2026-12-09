import { useEffect, useRef } from 'react';
import type { Theme } from './ascii-sharks';

const NAME = '641-GIT641';
const GLYPH_W = 4;
const GLYPH_H = 6;
const GAP = 1;
const COLS = NAME.length * GLYPH_W + (NAME.length - 1) * GAP;
const ROWS = GLYPH_H;
const GLYPHS = ['#', '%', '&', '8'];

const FONT: Record<string, string[]> = {
  '6': ['0110', '1000', '1110', '1001', '1001', '0110'],
  '4': ['0010', '0110', '1010', '1111', '0010', '0010'],
  '1': ['0100', '1100', '0100', '0100', '0100', '1110'],
  '-': ['0000', '0000', '1110', '0000', '0000', '0000'],
  G: ['0110', '1000', '1011', '1001', '1001', '0110'],
  I: ['1110', '0100', '0100', '0100', '0100', '1110'],
  T: ['1110', '0100', '0100', '0100', '0100', '0100'],
};

const PALETTES: Record<Theme, [number, number, number][]> = {
  dark: [
    [255, 157, 92],
    [255, 209, 102],
    [92, 225, 178],
    [88, 166, 255],
    [255, 124, 168],
  ],
  light: [
    [180, 83, 9],
    [154, 103, 0],
    [15, 118, 110],
    [29, 78, 216],
    [190, 24, 93],
  ],
};

function buildMask(): Uint8Array {
  const cells = new Uint8Array(COLS * ROWS);
  let x = 0;

  for (const char of NAME) {
    const glyph = FONT[char];
    if (glyph) {
      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < GLYPH_W; col += 1) {
          if (glyph[row][col] === '1') cells[row * COLS + x + col] = 1;
        }
      }
    }
    x += GLYPH_W + GAP;
  }

  return cells;
}

const MASK = buildMask();

type Props = {
  opened: boolean;
  theme: Theme;
};

/** The small identity line, drawn as a colourful 404-style ASCII bitmap. */
export default function AsciiName({ opened, theme }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!opened) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = PALETTES[theme];
    const chars = Array.from(
      { length: COLS * ROWS },
      (_, index) => GLYPHS[index % GLYPHS.length],
    );
    const nextRoll = new Float64Array(COLS * ROWS);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    const colorAt = (position: number) => {
      const raw = (((position % 1) + 1) % 1) * palette.length;
      const index = Math.floor(raw) % palette.length;
      const next = (index + 1) % palette.length;
      const mix = raw - Math.floor(raw);
      const a = palette[index];
      const b = palette[next];
      return [
        Math.round(a[0] + (b[0] - a[0]) * mix),
        Math.round(a[1] + (b[1] - a[1]) * mix),
        Math.round(a[2] + (b[2] - a[2]) * mix),
      ];
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      const cellW = width / COLS;
      const cellH = height / ROWS;
      const size = Math.min(cellW * 1.25, cellH * 1.2);
      const scan = (t / 900) % (ROWS + 1);

      ctx.font = `600 ${size}px "Geist Mono", ui-monospace, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let row = 0; row < ROWS; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          const index = row * COLS + col;
          if (MASK[index] === 0) continue;

          const reveal = Math.min(
            1,
            Math.max(0, (t - start - col * 14 - row * 22) / 480),
          );
          if (reveal <= 0) continue;

          if (t > nextRoll[index]) {
            chars[index] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
            nextRoll[index] = t + 240 + Math.random() * 460;
          }

          const wave = Math.sin(t * 0.002 + col * 0.5 + row * 0.9);
          const scanLift = Math.abs(row + 0.5 - scan) < 0.8 ? 0.24 : 0;
          const [r, g, b] = colorAt(
            (col / COLS) * 1.2 + t * 0.0001 + row * 0.02,
          );
          const alpha = Math.min(
            1,
            (0.62 + 0.3 * (0.5 + 0.5 * wave) + scanLift) * reveal,
          );

          ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.35)`;
          ctx.shadowBlur = 2.5;
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.fillText(chars[index], (col + 0.5) * cellW, (row + 0.52) * cellH);
        }
      }
    };

    if (reduced) {
      draw(start + 2000);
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

  return (
    <canvas
      ref={canvasRef}
      className="rail__name-ascii"
      role="img"
      aria-label="641-GIT641"
    />
  );
}
