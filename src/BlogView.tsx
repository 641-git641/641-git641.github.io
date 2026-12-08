import { useLayoutEffect, useRef, useState } from 'react';
import type { Post, PostBlock } from './posts';
import { POSTS } from './posts';

type Props = {
  current: boolean;
};

function pad(value: number) {
  return String(value).padStart(2, '0');
}

function Block({ block }: { block: PostBlock }) {
  switch (block.kind) {
    case 'h':
      return <h3 className="blog__body-h">{block.text}</h3>;
    case 'quote':
      return <blockquote className="blog__body-quote">{block.text}</blockquote>;
    case 'list':
      return (
        <ul className="blog__body-list">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'code':
      return <pre className="blog__body-code">{block.text}</pre>;
    default:
      return <p>{block.text}</p>;
  }
}

function Reader({ post, index }: { post: Post; index: number }) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const gaugeRef = useRef<HTMLSpanElement | null>(null);

  // Reset both the reading position and the gauge whenever the post changes.
  useLayoutEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;

    scroll.scrollTop = 0;
    if (gaugeRef.current) gaugeRef.current.style.transform = 'translateY(0)';
  }, [post.slug]);

  const onScroll = () => {
    const scroll = scrollRef.current;
    const gauge = gaugeRef.current;
    if (!scroll || !gauge) return;

    const max = scroll.scrollHeight - scroll.clientHeight;
    const progress = max > 0 ? scroll.scrollTop / max : 0;
    gauge.style.transform = `translateY(${progress * (scroll.clientHeight - 34)}px)`;
  };

  return (
    <article className="blog__reader" aria-label={`文章：${post.title}`}>
      <span className="blog__folio" aria-hidden="true">
        {pad(index + 1)}
      </span>

      <div
        className="blog__scroll"
        ref={scrollRef}
        onScroll={onScroll}
        tabIndex={0}
        aria-label="文章正文，可滚动"
      >
        <div className="blog__article" key={post.slug}>
          <header className="blog__head">
            <p className="blog__meta">
              <span>{post.date}</span>
              <span className="blog__meta-dot" aria-hidden="true" />
              <span>{post.minutes} 分钟</span>
              <span className="blog__meta-dot" aria-hidden="true" />
              <span className="blog__meta-tag">{post.tag}</span>
            </p>

            <h2 className="blog__title">{post.title}</h2>
            <p className="blog__summary">{post.excerpt}</p>
          </header>

          <div className="blog__rule" aria-hidden="true" />

          <div className="blog__body">
            {post.blocks.map((block, blockIndex) => (
              <Block key={blockIndex} block={block} />
            ))}
          </div>

          <footer className="blog__foot">
            <span className="blog__foot-date">{post.date}</span>
          </footer>
        </div>
      </div>

      <span className="blog__gauge" aria-hidden="true">
        <span className="blog__gauge-thumb" ref={gaugeRef} />
      </span>
    </article>
  );
}

export default function BlogView({ current }: Props) {
  const [active, setActive] = useState(0);
  // Keep a stale selection from pointing past a shortened post list.
  const selected = Math.min(active, POSTS.length - 1);
  const post = POSTS[selected];

  return (
    <div
      className={`view view--blog${current ? ' is-current' : ''}`}
      aria-hidden={!current}
      inert={!current}
    >
      <aside className="blog__index" aria-label="文章索引">
        <div className="blog__index-head">
          <span className="blog__index-label">索引</span>
          <span className="blog__index-count">{pad(POSTS.length)}</span>
        </div>

        <ol className="blog__list">
          {POSTS.map((entry, index) => {
            const isActive = index === selected;
            return (
              <li key={entry.slug}>
                <button
                  type="button"
                  className={`blog__entry${isActive ? ' is-active' : ''}`}
                  onClick={() => setActive(index)}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span className="blog__entry-row">
                    <span className="blog__entry-index">{pad(index + 1)}</span>
                    <span className="blog__entry-date">{entry.date}</span>
                  </span>
                  <span className="blog__entry-title">{entry.title}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="blog__index-foot">
          <span className="blog__index-year">二〇二六</span>
          <span className="blog__index-position">
            {pad(selected + 1)}
            <small> / {pad(POSTS.length)}</small>
          </span>
        </div>
      </aside>

      <Reader post={post} index={selected} />
    </div>
  );
}
