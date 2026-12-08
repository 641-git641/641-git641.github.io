import { useEffect, useRef, useState } from 'react';
import type { Theme } from './ascii-sharks';
import HomeContent, { type ConsoleView } from './HomeContent';

export default function Hero({
  theme,
  onThemeChange,
}: {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}) {
  const [opened, setOpened] = useState(false);
  const [view, setView] = useState<ConsoleView>('home');
  const clickRef = useRef<HTMLButtonElement | null>(null);

  const open = () => setOpened(true);

  const close = () => {
    setOpened(false);
    setView('home');
    // Hand focus back to the button that opened the panel once it returns.
    window.setTimeout(() => clickRef.current?.focus(), 700);
  };

  useEffect(() => {
    if (!opened) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      if (view === 'blog') {
        setView('home');
        return;
      }

      close();
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opened, view]);

  return (
    <div
      className={`wordmark${theme === 'light' ? ' wordmark--light' : ''}${
        opened ? ' is-open' : ''
      }${view === 'blog' ? ' is-blog' : ''}`}
    >
      <div className="wordmark__lockup">
        <div className="hero__name">
          <h1
            className={`wordmark__text${view === 'blog' ? ' is-blog' : ''}`}
            aria-label={view === 'blog' ? '文章' : '641-git641'}
          >
            <span
              className="wordmark__word wordmark__word--brand"
              aria-hidden="true"
            >
              641-git641
            </span>
            <span
              className="wordmark__word wordmark__word--alt"
              aria-hidden="true"
            >
              文章
            </span>
          </h1>
          <span className="wordmark__rule" aria-hidden="true" />
          <HomeContent
            opened={opened}
            view={view}
            theme={theme}
            onThemeChange={onThemeChange}
            onClose={close}
            onOpenBlog={() => setView('blog')}
            onBackHome={() => setView('home')}
          />
        </div>

        <button
          ref={clickRef}
          type="button"
          className="hero__click"
          onClick={open}
          disabled={opened}
          aria-hidden={opened}
          aria-label="展开首页内容"
        >
          click
        </button>
      </div>
    </div>
  );
}
