import { useEffect, useLayoutEffect, useRef } from 'react';
import Ascii404 from './Ascii404';
import AsciiName from './AsciiName';
import BlogView from './BlogView';
import CalendarMonth from './CalendarMonth';
import ChinaClock from './ChinaClock';
import ThemeToggle from './ThemeToggle';
import WeatherBlock from './WeatherBlock';
import { useChinaNow } from './useChinaNow';
import { POSTS } from './posts';
import type { Theme } from './ascii-sharks';
import githubAvatar from './assets/github-avatar.jpg';

export type ConsoleView = 'home' | 'blog';

type Props = {
  opened: boolean;
  view: ConsoleView;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onClose: () => void;
  onOpenBlog: () => void;
  onBackHome: () => void;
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
  view,
  theme,
  onThemeChange,
  onClose,
  onOpenBlog,
  onBackHome,
}: Props) {
  const china = useChinaNow();
  const weekday =
    WEEKDAYS_CN[new Date(china.year, china.month - 1, china.day).getDay()];

  const consoleRef = useRef<HTMLDivElement | null>(null);
  const articleRef = useRef<HTMLButtonElement | null>(null);
  const previousView = useRef<ConsoleView>(view);

  const homeActive = opened && view === 'home';
  const blogActive = opened && view === 'blog';

  // Move focus with the page: the entry you came from stays reachable.
  useEffect(() => {
    const previous = previousView.current;
    previousView.current = view;

    if (!opened || previous === view) return;

    if (view === 'blog') {
      const entry = consoleRef.current?.querySelector<HTMLButtonElement>(
        '.blog__entry.is-active',
      );
      entry?.focus({ preventScroll: true });
    } else {
      articleRef.current?.focus({ preventScroll: true });
    }
  }, [view, opened]);

  // Keep the cut-out centred on the dial at every size: the aperture geometry
  // is measured, not guessed.
  useLayoutEffect(() => {
    const root = consoleRef.current;
    if (!root) return;

    const clock = root.querySelector<HTMLElement>('.clock');
    if (!clock) return;

    const wordmark = root.closest<HTMLElement>('.wordmark');

    const sync = () => {
      const box = root.getBoundingClientRect();
      const dial = clock.getBoundingClientRect();
      root.style.setProperty(
        '--hole-y',
        `${dial.top + dial.height / 2 - box.top}px`,
      );
      root.style.setProperty('--hole-r', `${dial.width / 2 - 18}px`);
      // Phones centre the whole page from the sheet's real height.
      wordmark?.style.setProperty('--console-h', `${box.height}px`);
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(root);
    observer.observe(clock);

    return () => observer.disconnect();
  }, [view]);

  return (
    <div className="hero__content" aria-hidden={!opened}>
      <div
        className={`console${view === 'blog' ? ' is-blog' : ''}`}
        ref={consoleRef}
      >
        <div className="console__glass" aria-hidden="true" />
        <div className="console__seal" aria-hidden="true" />

        <header className="console__head">
          <div className="console__titles">
            <p
              className={`console__hello${view === 'blog' ? ' is-off' : ''}`}
              aria-hidden={view === 'blog'}
            >
              <span className="console__hello-cn">欢迎</span>
              <span className="console__hello-sep" aria-hidden="true" />
              <span className="console__hello-en">Welcome</span>
              <span className="console__hello-sep" aria-hidden="true" />
              <span className="console__hello-jp">ようこそ</span>
            </p>

            <p
              className={`console__section${view === 'blog' ? ' is-on' : ''}`}
              aria-hidden={view !== 'blog'}
            >
              <span className="console__section-cn">文章索引</span>
            </p>
          </div>

          <div className="console__controls">
            <ThemeToggle
              theme={theme}
              onChange={onThemeChange}
              disabled={!opened}
            />

            <button
              type="button"
              className="console__back"
              onClick={view === 'blog' ? onBackHome : onClose}
              disabled={!opened}
              tabIndex={opened ? 0 : -1}
              aria-label={view === 'blog' ? '返回主面板' : '返回原界面'}
            >
              <span className="console__back-arrow" aria-hidden="true">
                ←
              </span>
              <span>返回</span>
            </button>
          </div>
        </header>

        <div className="console__body">
          <div
            className={`view view--home${homeActive ? ' is-current' : ''}`}
            aria-hidden={!homeActive}
            inert={!homeActive}
          >
            <section className="rail" aria-label="身份与链接">
              <div className="rail__id">
                <a
                  className="rail__avatar"
                  href="https://github.com/641-git641"
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={homeActive ? 0 : -1}
                  aria-label="打开 GitHub：641-git641"
                >
                  <img src={githubAvatar} alt="" />
                </a>
                <span className="rail__idtext">
                  <AsciiName opened={homeActive} theme={theme} />
                  <span className="rail__city">广州</span>
                </span>
              </div>

              <div className="rail__links">
                <button
                  type="button"
                  className="rail__article"
                  onClick={onOpenBlog}
                  ref={articleRef}
                  disabled={!homeActive}
                  tabIndex={homeActive ? 0 : -1}
                  aria-label="打开文章索引"
                >
                  <span className="rail__article-icon">
                    <BookIcon />
                  </span>
                  <span className="rail__article-text">
                    <span className="rail__article-title">文章</span>
                    <span className="rail__article-note">
                      共 {POSTS.length} 篇
                    </span>
                  </span>
                  <span className="rail__article-arrow" aria-hidden="true">
                    →
                  </span>
                </button>

                <div className="rail__social">
                  <div className="rail__pair">
                    <a
                      className="rail__link rail__link--external"
                      href="https://github.com/641-git641"
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={homeActive ? 0 : -1}
                    >
                      GitHub
                      <span className="rail__arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>

                    <a
                      className="rail__link rail__link--external"
                      href="https://github.com/641-git641/OmniDesk-Only-Display"
                      target="_blank"
                      rel="noreferrer"
                      tabIndex={homeActive ? 0 : -1}
                    >
                      项目推荐
                      <span className="rail__arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  </div>

                  <Ascii404 theme={theme} opened={homeActive} />
                </div>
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

          <BlogView current={blogActive} />
        </div>

        <div className="console__frame" aria-hidden="true" />
        <div className="console__scan" aria-hidden="true" />
      </div>
    </div>
  );
}
