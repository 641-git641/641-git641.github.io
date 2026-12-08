import { useEffect, useRef, useState } from 'react';
import OceanCanvas from './OceanCanvas';
import type { Theme } from './ascii-sharks';

const STORAGE_KEY = 'ocean-theme';

type ThemePeriod = 'day' | 'night';

type StoredTheme = {
  theme: Theme;
  period: ThemePeriod;
};

type InitialTheme = StoredTheme & {
  fromUrl: boolean;
};

const chinaTimeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function chinaSeconds(now = new Date()): number {
  const [hour, minute, second] = chinaTimeFmt
    .format(now)
    .split(':')
    .map(Number);
  return (hour || 0) * 3600 + (minute || 0) * 60 + (second || 0);
}

/** Beijing time: 06:00–18:59 is day, 19:00–05:59 is night. */
function periodAt(now = new Date()): ThemePeriod {
  const hour = Math.floor(chinaSeconds(now) / 3600);
  return hour >= 6 && hour < 19 ? 'day' : 'night';
}

function defaultThemeFor(period: ThemePeriod): Theme {
  return period === 'day' ? 'light' : 'dark';
}

/**
 * A manual choice lasts for the current day/night period. When the period
 * flips, the schedule becomes the default again.
 */
function readStoredTheme(period: ThemePeriod): Theme | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    if (raw === 'light' || raw === 'dark') {
      const entry: StoredTheme = { theme: raw, period };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
      return raw;
    }

    const parsed = JSON.parse(raw) as Partial<StoredTheme>;
    if (parsed.theme !== 'light' && parsed.theme !== 'dark') return null;

    if (parsed.period !== period) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return parsed.theme;
  } catch {
    return null;
  }
}

function readInitialTheme(): InitialTheme {
  const period = periodAt();
  const param = new URLSearchParams(window.location.search).get('theme');

  if (param === 'light' || param === 'dark') {
    return { theme: param, period, fromUrl: true };
  }

  const stored = readStoredTheme(period);
  return {
    theme: stored ?? defaultThemeFor(period),
    period,
    fromUrl: false,
  };
}

export default function App() {
  const [initial] = useState(readInitialTheme);
  const [theme, setTheme] = useState<Theme>(initial.theme);
  const periodRef = useRef<ThemePeriod>(initial.period);

  // A URL that named a theme still works once; then the URL stays clean so
  // the Beijing schedule can take over.
  useEffect(() => {
    if (!initial.fromUrl) return;

    const url = new URL(window.location.href);
    url.searchParams.delete('theme');
    window.history.replaceState(null, '', url);

    try {
      const entry: StoredTheme = {
        theme: initial.theme,
        period: initial.period,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage failures: the current visit still uses the URL theme.
    }
  }, [initial]);

  // Cross 06:00 or 19:00 and the default theme follows the new period.
  useEffect(() => {
    let boundaryTimer = 0;

    const syncToSchedule = () => {
      const period = periodAt();
      if (period === periodRef.current) return;

      periodRef.current = period;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage failures.
      }
      setTheme(defaultThemeFor(period));
    };

    const scheduleBoundary = () => {
      const boundary = periodAt() === 'day' ? 19 * 3600 : 6 * 3600;
      const wait = ((boundary - chinaSeconds() + 86_400) % 86_400) + 1;

      boundaryTimer = window.setTimeout(() => {
        syncToSchedule();
        scheduleBoundary();
      }, wait * 1000);
    };

    syncToSchedule();
    scheduleBoundary();
    // A fallback for clocks changing or a suspended tab.
    const fallback = window.setInterval(syncToSchedule, 15_000);

    const onVisibility = () => {
      if (!document.hidden) syncToSchedule();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearTimeout(boundaryTimer);
      window.clearInterval(fallback);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const changeTheme = (next: Theme) => {
    const period = periodAt();
    periodRef.current = period;
    setTheme(next);

    try {
      const entry: StoredTheme = { theme: next, period };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage failures: the toggle still works for this visit.
    }
  };

  return (
    <main
      className={`relative h-full w-full overflow-hidden ${
        theme === 'dark' ? 'bg-[#05090a]' : 'bg-[#e9eeeb]'
      }`}
    >
      <OceanCanvas theme={theme} onThemeChange={changeTheme} />
    </main>
  );
}
