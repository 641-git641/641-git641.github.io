type Props = {
  year: number;
  month: number;
  day: number;
};

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

function buildCells(year: number, month: number): (number | null)[] {
  const first = new Date(year, month - 1, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = Array.from({ length: lead }, () => null);

  for (let d = 1; d <= days; d += 1) cells.push(d);
  while (cells.length < 42) cells.push(null);

  return cells;
}

function isoWeek(year: number, month: number, day: number): number {
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - weekday);

  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.ceil(((date.getTime() - start) / 86400000 + 1) / 7);
}

export default function CalendarMonth({ year, month, day }: Props) {
  const cells = buildCells(year, month);
  const today = new Date(year, month - 1, day);
  const weekStart = new Date(
    year,
    month - 1,
    day - ((today.getDay() + 6) % 7),
  );
  const week = WEEKDAYS.map((label, index) => {
    const date = new Date(
      weekStart.getFullYear(),
      weekStart.getMonth(),
      weekStart.getDate() + index,
    );

    return {
      label,
      date,
      outside: date.getMonth() !== month - 1,
      today:
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day,
    };
  });

  return (
    <>
      <div
        className="cal cal--month"
        role="group"
        aria-label={`${year}年${month}月日历`}
      >
        <div className="cal__head">
          <span className="cal__month">
            {year}.{String(month).padStart(2, '0')}
          </span>
          <span className="cal__week">第 {isoWeek(year, month, day)} 周</span>
        </div>

        <div className="cal__weekdays" aria-hidden="true">
          {WEEKDAYS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="cal__grid">
          {cells.map((value, index) => {
            if (value === null) {
              return <span key={`blank-${index}`} className="cal__blank" />;
            }

            const isToday = value === day;
            return (
              <span
                key={value}
                className={`cal__day${isToday ? ' is-today' : ''}`}
                aria-current={isToday ? 'date' : undefined}
              >
                {value}
              </span>
            );
          })}
        </div>
      </div>

      <div
        className="cal cal--week"
        role="group"
        aria-label={`${year}年${month}月本周日历`}
      >
        <div className="cal__head">
          <span className="cal__month">
            {year}.{String(month).padStart(2, '0')}
          </span>
          <span className="cal__week">第 {isoWeek(year, month, day)} 周</span>
        </div>

        <div className="cal__strip">
          {week.map((item) => (
            <span
              key={`${item.date.getFullYear()}-${item.date.getMonth()}-${item.date.getDate()}`}
              className={`cal__strip-day${item.today ? ' is-today' : ''}${
                item.outside ? ' is-outside' : ''
              }`}
              aria-current={item.today ? 'date' : undefined}
            >
              <span className="cal__strip-w">{item.label}</span>
              <span className="cal__strip-n">{item.date.getDate()}</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
