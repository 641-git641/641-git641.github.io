import { useEffect, useRef, useState } from 'react';
import type { Theme } from './ascii-sharks';
import HomeContent from './HomeContent';

export default function Hero({
  theme,
  onThemeChange,
}: {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}) {
  const [opened, setOpened] = useState(false);
  const clickRef = useRef<HTMLButtonElement | null>(null);

  const open = () => setOpened(true);

  const close = () => {
    setOpened(false);
    // Hand focus back to the button that opened the panel once it returns.
    window.setTimeout(() => clickRef.current?.focus(), 700);
  };

  useEffect(() => {
    if (!opened) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [opened]);

  return (
    <div
      className={`wordmark${theme === 'light' ? ' wordmark--light' : ''}${
        opened ? ' is-open' : ''
      }`}
    >
      <div className="wordmark__lockup">
        <div className="hero__name">
          <h1 className="wordmark__text">641-git641</h1>
          <span className="wordmark__rule" aria-hidden="true" />
          <HomeContent
            opened={opened}
            theme={theme}
            onThemeChange={onThemeChange}
            onClose={close}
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
