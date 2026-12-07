import { useEffect, useRef, useState } from 'react';
import { OceanEngine, type SharkSpec } from './ascii-sharks';
import Sunlight from './Sunlight';
import BirdFlock from './BirdFlock';

const SHARKS: SharkSpec[] = [
  { kind: 'whale', size: 1.05 },
  { kind: 'greathammer', size: 0.95 },
  { kind: 'tiger', size: 0.88 },
  { kind: 'thresher', size: 0.82 },
];

const MOBILE_SHARKS: SharkSpec[] = [{ kind: 'whale', size: 0.95 }];

export default function OceanCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [narrow, setNarrow] = useState(() =>
    window.matchMedia('(max-width: 720px)').matches,
  );
  const theme: 'light' | 'dark' =
    new URLSearchParams(window.location.search).get('theme') === 'dark'
      ? 'dark'
      : 'light';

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
      theme,
      contain: true,
      fish: narrow ? 110 : 260,
    });

    return () => engine.destroy();
  }, [narrow, theme]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
        style={{ fontFamily: '"Geist Mono", ui-monospace, Menlo, monospace' }}
      />
      <Sunlight theme={theme} />
      <BirdFlock theme={theme} />
    </>
  );
}
