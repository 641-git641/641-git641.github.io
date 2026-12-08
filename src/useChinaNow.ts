import { useEffect, useState } from 'react';

export type ChinaParts = {
  hour: string;
  minute: string;
  second: string;
  year: number;
  month: number;
  day: number;
  dateLabel: string;
  lunarLabel: string;
};

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const dateFmt = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
});

const lunarFmt = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const ymdFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const LUNAR_DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

function lunarDayName(n: number): string {
  if (n <= 10) return `初${LUNAR_DIGITS[n]}`;
  if (n < 20) return `十${LUNAR_DIGITS[n - 10]}`;
  if (n === 20) return '二十';
  if (n < 30) return `廿${LUNAR_DIGITS[n - 20]}`;
  return '三十';
}

function partsMap(parts: Intl.DateTimeFormatPart[]) {
  return Object.fromEntries(parts.map((part) => [part.type, part.value]));
}

export function getChinaParts(now: Date): ChinaParts {
  const time = partsMap(timeFmt.formatToParts(now));
  const date = partsMap(dateFmt.formatToParts(now));
  const lunar = partsMap(lunarFmt.formatToParts(now));
  const ymd = ymdFmt.format(now).split('-').map(Number);

  const lunarDay = Number(lunar.day);
  const lunarLabel = Number.isFinite(lunarDay)
    ? `${lunar.yearName ?? ''}年${lunar.month ?? ''}${lunarDayName(lunarDay)}`
    : lunarFmt.format(now);

  return {
    hour: time.hour ?? '00',
    minute: time.minute ?? '00',
    second: time.second ?? '00',
    year: ymd[0] ?? now.getFullYear(),
    month: ymd[1] ?? now.getMonth() + 1,
    day: ymd[2] ?? now.getDate(),
    dateLabel: `${date.month ?? ''}月${date.day ?? ''}日${date.weekday ?? ''}`,
    lunarLabel,
  };
}

/** Re-renders once a second, always in China Standard Time. */
export function useChinaNow(): ChinaParts {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return getChinaParts(now);
}
