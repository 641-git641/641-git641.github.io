import { useEffect, useRef, useState } from 'react';
import { OceanEngine, type SharkSpec, type Theme } from './ascii-sharks';
import Atmosphere from './Atmosphere';
import Timefall from './Timefall';
import BirdFlock from './BirdFlock';

const SHARKS: SharkSpec[] = [
  { kind: 'whale', size: 1.05 },
  { kind: 'greathammer', size: 0.95 },
  { kind: 'tiger', size: 0.88 },
  { kind: 'thresher', size: 0.82 },
];

const MOBILE_SHARKS: SharkSpec[] = [{ kind: 'whale', size: 0.95 }];

export default function OceanCanvas({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<OceanEngine | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const [narrow, setNarrow] = useState(() =>
    window.matchMedia('(max-width: 720px)').matches,
  );

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', theme === 'dark' ? '#05090a' : '#e9eeeb');
    document.body.style.background = theme === 'dark' ? '#05090a' : '#e9eeeb';
    document.body.style.color = theme === 'dark' ? '#dfe5e1' : '#1a2426';
  }, [theme]);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 720px)');
    const update = () => setNarrow(query.matches);

    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new OceanEngine(canvas, narrow ? MOBILE_SHARKS : SHARKS, {
      theme: themeRef.current,
      contain: true,
      fish: narrow ? 110 : 260,
    });
    // Sharks sit slightly back in the fog instead of glaring out of it.
    engine.renderer.sharkOpacity = themeRef.current === 'dark' ? 0.86 : 1;
    engineRef.current = engine;

    return () => {
      engine.destroy();
      if (engineRef.current === engine) engineRef.current = null;
    };
  }, [narrow]);

  // Swap palettes in place so the school keeps swimming across a theme change.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    engine.renderer.setTheme(theme);
    engine.renderer.sharkOpacity = theme === 'dark' ? 0.86 : 1;
    engine.renderer.render(engine.world, 1 / 60);
  }, [theme]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
        style={{ fontFamily: '"Geist Mono", ui-monospace, Menlo, monospace' }}
      />
      <Atmosphere theme={theme} />
      <Timefall theme={theme} />
      <BirdFlock theme={theme} />
      <div className={`wordmark${theme === 'light' ? ' wordmark--light' : ''}`}>
        <div className="wordmark__lockup">
          <h1 className="wordmark__text">641-git641</h1>
          <span className="wordmark__rule" aria-hidden="true" />
        </div>
      </div>
    </>
  );
}
