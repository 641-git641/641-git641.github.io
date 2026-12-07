export default function Atmosphere({ theme }: { theme: 'light' | 'dark' }) {
  const dark = theme === 'dark';

  return (
    <>
      <div
        className={`sunlight${dark ? ' sunlight--dark' : ''}`}
        aria-hidden="true"
      >
        <div className="sun-glow" />
        <div className="sun-rays" />
        <div className="fog-bank fog-bank--a" />
        <div className="fog-bank fog-bank--b" />
        <div className="fog-bank fog-bank--c" />
        <div className="fog-bank fog-bank--d" />
        <div className="fog-veil" />
        <div className="chiral-glow" />
      </div>
      <div className={`film${dark ? '' : ' film--light'}`} aria-hidden="true">
        <div className="film-vignette" />
        <div className="film-grain" />
      </div>
    </>
  );
}
