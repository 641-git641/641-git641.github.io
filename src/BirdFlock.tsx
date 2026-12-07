import { useEffect, useRef } from 'react';

type Theme = 'light' | 'dark';

type Bird = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  alpha: number;
};

const FONT =
  '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

function random(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export default function BirdFlock({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hazeRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const haze = hazeRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let raf = 0;
    let last = performance.now();
    let time = 0;
    let timer = 0;
    let width = 0;
    let height = 0;
    let cellW = 12;
    let cellH = 17;
    let fontSize = 13;
    let birdFontSize = 15;
    let cols = 0;
    let rows = 0;
    let birds: Bird[] = [];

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
      fontSize = Math.round(cellH * 0.74);
      birdFontSize = Math.round(fontSize * 1.3);
      cols = Math.ceil(width / cellW);
      rows = Math.ceil(height / cellH);
      ctx.font = `600 ${birdFontSize}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    };

    const spawn = (initial = false) => {
      void initial;
      const count =
        cols >= 80
          ? 22 + Math.floor(Math.random() * 11)
          : 12 + Math.floor(Math.random() * 7);
      // Aim from the lower-left toward the upper-right for the current aspect.
      const angle = Math.atan2(-rows * 0.8, cols) + random(-0.06, 0.06);
      const speed = random(6.5, 9.5);
      // Start the whole flock near the inside of the lower-left corner. The
      // formation is compact, so the rear birds are not stranded off-screen.
      const startX = cols * 0.03;
      const startY = rows * 0.92;

      for (let i = 0; i < count; i += 1) {
        const trail = i * 0.65 + random(0, 0.25);
        const side =
          (i % 2 === 0 ? 1 : -1) * Math.ceil(i / 2) * 0.75 + random(-0.2, 0.2);
        const x = startX - Math.cos(angle) * trail - Math.sin(angle) * side;
        const y = startY - Math.sin(angle) * trail + Math.cos(angle) * side;

        birds.push({
          x,
          y,
          vx: Math.cos(angle) * speed * random(0.95, 1.05),
          vy: Math.sin(angle) * speed * random(0.95, 1.05),
          phase: random(0, Math.PI * 2),
          alpha: random(0.58, 0.74),
        });
      }

      timer = random(12, 20);
    };

    const update = (dt: number) => {
      for (const bird of birds) {
        bird.x += bird.vx * dt;
        bird.y += bird.vy * dt;
      }
      birds = birds.filter(
        (bird) =>
          bird.x > -70 &&
          bird.x < cols + 50 &&
          bird.y > -60 &&
          bird.y < rows + 70,
      );

      timer -= dt;
      if (timer <= 0 && birds.length === 0) spawn();
    };

    const draw = () => {
      const dark = themeRef.current === 'dark';
      const ink: readonly [number, number, number] = dark
        ? [214, 224, 220]
        : [42, 56, 60];
      ctx.clearRect(0, 0, width, height);
      ctx.font = `600 ${birdFontSize}px ${FONT}`;

      // Local depth-of-field: feather a blur patch around the flock so the
      // birds read as a separate layer above the crisp water.
      if (haze) {
        const visible = birds.filter(
          (bird) =>
            bird.x > -2 &&
            bird.x < cols + 2 &&
            bird.y > -2 &&
            bird.y < rows + 2,
        );

        if (visible.length) {
          let cx = 0;
          let cy = 0;
          for (const bird of visible) {
            cx += bird.x;
            cy += bird.y;
          }
          cx = ((cx / visible.length) + 0.5) * cellW;
          cy = ((cy / visible.length) + 0.5) * cellH;
          haze.style.opacity = '1';
          haze.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
        } else {
          haze.style.opacity = '0';
        }
      }

      for (const bird of birds) {
        const flap = Math.sin(time * 7.5 + bird.phase) > 0 ? '^' : 'v';
        const x = (bird.x + 0.5) * cellW;
        const y = (bird.y + 0.5) * cellH;

        if (!dark) {
          ctx.fillStyle = `rgba(${ink[0]}, ${ink[1]}, ${ink[2]}, ${(
            bird.alpha * 0.18
          ).toFixed(3)})`;
          ctx.fillText(flap, x + cellW * 1.1, y + cellH * 0.75);
        }

        ctx.fillStyle = `rgba(${ink[0]}, ${ink[1]}, ${ink[2]}, ${bird.alpha.toFixed(3)})`;
        ctx.fillText(flap, x, y);
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      update(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };

    resize();
    spawn(true);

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
    <>
      <div ref={hazeRef} className="bird-haze" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] block h-full w-full"
      />
    </>
  );
}
