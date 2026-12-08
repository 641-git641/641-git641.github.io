import { useEffect, useState } from 'react';

type WeatherState = {
  temp: number;
  humidity: number | null;
  wind: number | null;
  code: number;
} | null;

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=23.1291&longitude=113.2644' +
  '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code' +
  '&timezone=Asia%2FShanghai';

type Glyph = 'sun' | 'partly' | 'cloud' | 'rain' | 'snow' | 'fog' | 'storm';

function glyphFor(code: number): Glyph {
  if (code === 0) return 'sun';
  if (code === 1 || code === 2) return 'partly';
  if (code === 3) return 'cloud';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 57) || (code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return 'rain';
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 95) return 'storm';
  return 'cloud';
}

function labelFor(code: number): string {
  if (code === 0) return '晴';
  if (code === 1) return '晴间多云';
  if (code === 2) return '多云';
  if (code === 3) return '阴';
  if (code === 45 || code === 48) return '雾';
  if (code >= 51 && code <= 57) return '毛毛雨';
  if (code >= 61 && code <= 67) return '雨';
  if (code >= 71 && code <= 77) return '雪';
  if (code >= 80 && code <= 82) return '阵雨';
  if (code === 85 || code === 86) return '阵雪';
  if (code >= 95) return '雷雨';
  return '—';
}

function WeatherIcon({ kind }: { kind: Glyph }) {
  if (kind === 'sun') {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="5.4" />
        <path d="M16 3.5v3M16 25.5v3M3.5 16h3M25.5 16h3M7.2 7.2l2.1 2.1M22.7 22.7l2.1 2.1M7.2 24.8l2.1-2.1M22.7 9.3l2.1-2.1" />
      </svg>
    );
  }

  if (kind === 'partly') {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="12" cy="11" r="3.6" />
        <path d="M12 4.5v2M4.5 11h2M6.7 5.7l1.4 1.4M6.7 16.3l1.4-1.4" />
        <path d="M10 23h13a4 4 0 0 0 .4-8 6 6 0 0 0-11.4-1.3A4.6 4.6 0 0 0 10 23Z" />
      </svg>
    );
  }

  if (kind === 'fog') {
    return (
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M5 12.5h22M8 17h18M5 21.5h19M10 26h14" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M9 20h14a4 4 0 0 0 .4-8 6 6 0 0 0-11.4-1.3A4.6 4.6 0 0 0 9 20Z" />
      {kind === 'rain' && (
        <path d="M11.5 23.5l-1 3M16 23.5l-1 3M20.5 23.5l-1 3" />
      )}
      {kind === 'snow' && (
        <path d="M11 24.2v2.6M9.8 24.8l2.4 1.4M9.8 26.2l2.4-1.4M16 24.2v2.6M14.8 24.8l2.4 1.4M14.8 26.2l2.4-1.4M21 24.2v2.6M19.8 24.8l2.4 1.4M19.8 26.2l2.4-1.4" />
      )}
      {kind === 'storm' && <path d="M16 22l-2.5 4.5h3.8L15 31" />}
    </svg>
  );
}

function round(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.round(value)
    : null;
}

export default function WeatherBlock() {
  const [weather, setWeather] = useState<WeatherState>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    let controller: AbortController | null = null;

    const load = async () => {
      controller?.abort();
      controller = new AbortController();

      try {
        const response = await fetch(WEATHER_URL, { signal: controller.signal });
        if (!response.ok) throw new Error(`weather ${response.status}`);
        const data = (await response.json()) as {
          current?: {
            temperature_2m?: number;
            relative_humidity_2m?: number;
            wind_speed_10m?: number;
            weather_code?: number;
          };
        };
        if (!alive) return;

        const temp = data.current?.temperature_2m;
        const code = data.current?.weather_code;
        if (typeof temp === 'number' && typeof code === 'number') {
          setWeather({
            temp: Math.round(temp),
            humidity: round(data.current?.relative_humidity_2m),
            wind: round(data.current?.wind_speed_10m),
            code,
          });
          setFailed(false);
        } else {
          setFailed(true);
        }
      } catch (error) {
        if (!alive) return;
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setFailed(true);
      }
    };

    load();
    const id = window.setInterval(load, 10 * 60 * 1000);

    return () => {
      alive = false;
      controller?.abort();
      window.clearInterval(id);
    };
  }, []);

  const glyph = weather ? glyphFor(weather.code) : 'cloud';
  const label = weather ? labelFor(weather.code) : failed ? '暂不可用' : '读取中';

  return (
    <div className="weather">
      <div className="weather__row">
        <span className="weather__icon">
          <WeatherIcon kind={glyph} />
        </span>
        <span className="weather__cond">{label}</span>
        <span className="weather__temp">
          {weather ? weather.temp : '—'}
          <small>°</small>
        </span>
      </div>

      <div className="weather__row weather__row--meta">
        <span>湿度 {weather?.humidity ?? '—'}%</span>
        <span>风 {weather?.wind ?? '—'} km/h</span>
      </div>
    </div>
  );
}
