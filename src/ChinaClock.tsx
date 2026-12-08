type Props = {
  hour: string;
  minute: string;
  second: string;
};

const SWEEP_R = 101.5;

export default function ChinaClock({ hour, minute, second }: Props) {
  const h = Number(hour) % 12;
  const m = Number(minute);
  const s = Number(second);

  const hourAngle = (h + m / 60) * 30;
  const minuteAngle = (m + s / 60) * 6;
  const secondAngle = s * 6;
  const sweep = 2 * Math.PI * SWEEP_R;

  return (
    <div
      className="clock"
      role="img"
      aria-label={`中国时间 ${hour}:${minute}:${second}`}
    >
      <span className="clock__aperture" aria-hidden="true" />

      <svg className="clock__face" viewBox="0 0 208 208" aria-hidden="true">
        <circle
          cx="104"
          cy="104"
          r={SWEEP_R}
          className="clock__sweep"
          strokeDasharray={`${(s / 60) * sweep} ${sweep}`}
          transform="rotate(-90 104 104)"
        />

        {Array.from({ length: 12 }, (_, i) => {
          const major = i % 3 === 0;
          return (
            <line
              key={i}
              x1="104"
              y1="15"
              x2="104"
              y2={major ? 5 : 9}
              className={`clock__tick${major ? ' is-major' : ''}${
                i === 0 ? ' is-north' : ''
              }`}
              transform={`rotate(${i * 30} 104 104)`}
            />
          );
        })}

        <line
          x1="104"
          y1="104"
          x2="104"
          y2="64"
          className="clock__hand clock__hand--hour"
          transform={`rotate(${hourAngle} 104 104)`}
        />
        <line
          x1="104"
          y1="104"
          x2="104"
          y2="46"
          className="clock__hand clock__hand--minute"
          transform={`rotate(${minuteAngle} 104 104)`}
        />
        <line
          x1="104"
          y1="112"
          x2="104"
          y2="32"
          className="clock__hand clock__hand--second"
          transform={`rotate(${secondAngle} 104 104)`}
        />
        <circle cx="104" cy="104" r="2" className="clock__pin" />
      </svg>
    </div>
  );
}
