import type { Theme } from './ascii-sharks';

type Props = {
  theme: Theme;
  onChange: (theme: Theme) => void;
  disabled?: boolean;
};

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5Z" />
    </svg>
  );
}

export default function ThemeToggle({ theme, onChange, disabled }: Props) {
  return (
    <div className="theme-switch" role="group" aria-label="界面主题">
      <button
        type="button"
        className={`theme-switch__button${theme === 'light' ? ' is-active' : ''}`}
        onClick={() => onChange('light')}
        aria-pressed={theme === 'light'}
        aria-label="日间主题"
        disabled={disabled}
      >
        <SunIcon />
      </button>
      <span className="theme-switch__separator" aria-hidden="true" />
      <button
        type="button"
        className={`theme-switch__button${theme === 'dark' ? ' is-active' : ''}`}
        onClick={() => onChange('dark')}
        aria-pressed={theme === 'dark'}
        aria-label="夜色主题"
        disabled={disabled}
      >
        <MoonIcon />
      </button>
    </div>
  );
}
