export default function Sunlight({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <div
      className={`sunlight${theme === 'dark' ? ' sunlight--dark' : ''}`}
      aria-hidden="true"
    >
      <div className="sun-glow" />
      <div className="sun-rays" />
    </div>
  );
}
