import { useLayoutEffect, useRef } from 'react';
import Ascii404 from './Ascii404';
import CalendarMonth from './CalendarMonth';
import ChinaClock from './ChinaClock';
import ThemeToggle from './ThemeToggle';
import WeatherBlock from './WeatherBlock';
import { useChinaNow } from './useChinaNow';
import type { Theme } from './ascii-sharks';
import githubAvatar from './assets/github-avatar.jpg';

type Props = {
  opened: boolean;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onClose: () => void;
};

const WEEKDAYS_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5.6c2.5 0 4.3.7 6 1.9v11.9c-1.7-1.2-3.5-1.9-6-1.9V5.6Z" />
      <path d="M20 5.6c-2.5 0-4.3.7-6 1.9v11.9c1.7-1.2 3.5-1.9 6-1.9V5.6Z" />
      <path d="M12 7.5v11.9" />
    </svg>
  );
}

export default function HomeContent({
  opened,
  theme,
  onThemeChange,
  onClose,
}: Props) {
  const china = useChinaNow();
  const weekday =
    WEEKDAYS_CN[new Date(china.year, china.month - 1, china.day).getDay()];

  const consoleRef = useRef<HTMLDivElement | null>(null);

  // Keep the cut-out centred on the dial at every size: the aperture geometry
  // is measured, not guessed.
  useLayoutEffect(() => {
    const root = consoleRef.current;
    if (!root) return;

    const clock = root.querySelector<HTMLElement>('.clock');
    if (!clock) return;

    const sync = () => {
      const box = root.getBoundingClientRect();
      const dial = clock.getBoundingClientRect();
      root.style.setProperty(
        '--hole-y',
        `${dial.top + dial.height / 2 - box.top}px`,
      );
      root.style.setProperty('--hole-r', `${dial.width / 2 - 18}px`);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(root);
    observer.observe(clock);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="hero__content" aria-hidden={!opened}>
      <div className="console" ref={consoleRef}>
        <div className="console__glass" aria-hidden="true" />
        <div className="console__frame" aria-hidden="true" />

        <header className="console__head">
          <p className="console__hello">
            <span className="console__hello-cn">欢迎</span>
            <span className="console__hello-sep" aria-hidden="true" />
            <span className="console__hello-en">Welcome</span>
            <span className="console__hello-sep" aria-hidden="true" />
            <span className="console__hello-jp">ようこそ</span>
          </p>

          <div className="console__controls">
            <ThemeToggle
              theme={theme}
              onChange={onThemeChange}
              disabled={!opened}
            />

            <button
              type="button"
              className="console__back"
              onClick={onClose}
              disabled={!opened}
              tabIndex={opened ? 0 : -1}
              aria-label="返回原界面"
            >
              <span className="console__back-arrow" aria-hidden="true">
                ←
              </span>
              <span>返回</span>
            </button>
          </div>
        </header>

        <section className="rail" aria-label="身份与链接">
          <div className="rail__id">
            <a
              className="rail__avatar"
              href="https://github.com/641-git641"
              target="_blank"
              rel="noreferrer"
              tabIndex={opened ? 0 : -1}
              aria-label="打开 GitHub：641-git641"
            >
              <img src={githubAvatar} alt="" />
            </a>
            <span className="rail__idtext">
              <span className="rail__name">641-git641</span>
              <span className="rail__city">广州</span>
            </span>
          </div>

          <div className="rail__links">
            <div className="rail__article" aria-label="文章，即将开放">
              <span className="rail__article-icon">
                <BookIcon />
              </span>
              <span className="rail__article-text">
                <span className="rail__article-title">文章</span>
                <span className="rail__article-note">即将开放</span>
              </span>
              <span className="rail__article-arrow" aria-hidden="true">
                →
              </span>
            </div>

            <a
              className="rail__link rail__link--external"
              href="https://github.com/641-git641"
              target="_blank"
              rel="noreferrer"
              tabIndex={opened ? 0 : -1}
            >
              GitHub
              <span className="rail__arrow" aria-hidden="true">
                ↗
              </span>
            </a>

            <Ascii404 theme={theme} opened={opened} />
          </div>
        </section>

        <div className="stage">
          <ChinaClock
            hour={china.hour}
            minute={china.minute}
            second={china.second}
          />

          <div className="stage__time" aria-hidden="true">
            <span>
              {china.hour}:{china.minute}
            </span>
            <span className="stage__seconds">:{china.second}</span>
          </div>

          <div className="stage__date">
            <span>
              {china.month}月{china.day}日
            </span>
            <span className="stage__dot" aria-hidden="true" />
            <span>{weekday}</span>
            <span className="stage__dot" aria-hidden="true" />
            <span className="stage__lunar">农历{china.lunarLabel}</span>
          </div>
        </div>

        <aside className="side" aria-label="日历与天气">
          <CalendarMonth
            year={china.year}
            month={china.month}
            day={china.day}
          />
          <WeatherBlock />
        </aside>
      </div>
    </div>
  );
}
