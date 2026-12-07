import { useState } from 'react';
import OceanCanvas from './OceanCanvas';
import ThemeToggle from './ThemeToggle';
import type { Theme } from './ascii-sharks';

const STORAGE_KEY = 'ocean-theme';

function readInitialTheme(): Theme {
  const param = new URLSearchParams(window.location.search).get('theme');
  if (param === 'light' || param === 'dark') return param;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Storage can be unavailable; fall through to the night default.
  }

  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  const changeTheme = (next: Theme) => {
    setTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures: the toggle still works for this visit.
    }

    const url = new URL(window.location.href);
    url.searchParams.set('theme', next);
    window.history.replaceState(null, '', url);
  };

  return (
    <main
      className={`relative h-full w-full overflow-hidden ${
        theme === 'dark' ? 'bg-[#05090a]' : 'bg-[#e9eeeb]'
      }`}
    >
      <OceanCanvas theme={theme} />
      <ThemeToggle theme={theme} onChange={changeTheme} />
    </main>
  );
}
