import type { Theme } from './ascii-sharks';

type Props = {
  theme: Theme;
  onChange: (theme: Theme) => void;
};

const OPTIONS: { value: Theme; label: string; aria: string }[] = [
  { value: 'light', label: 'DAY', aria: '日间主题' },
  { value: 'dark', label: 'NIGHT', aria: '夜色主题' },
];

export default function ThemeToggle({ theme, onChange }: Props) {
  return (
    <div
      className={`theme-toggle${theme === 'light' ? ' theme-toggle--light' : ''}`}
      role="group"
      aria-label="界面主题"
    >
      {OPTIONS.map((option, index) => (
        <span key={option.value} className="theme-toggle__item">
          {index > 0 && (
            <span className="theme-toggle__separator" aria-hidden="true" />
          )}
          <button
            type="button"
            className={`theme-toggle__option${
              theme === option.value ? ' is-active' : ''
            }`}
            onClick={() => onChange(option.value)}
            aria-pressed={theme === option.value}
            aria-label={option.aria}
          >
            <span className="theme-toggle__dot" aria-hidden="true" />
            {option.label}
          </button>
        </span>
      ))}
    </div>
  );
}
