'use client';

/**
 * Example-only preview of the site configured on the home page: a small travel site in a browser window. Its menu,
 * search, guide, posts, sign-up, languages and dark mode work, in the chosen layout and palette.
 *
 * Key design decision: buttons, not links. Nothing here has an address, and a link would leave the page.
 */
import { THEME_SWATCHES } from '@figatellultimate/themes';
import Image from 'next/image';
import { useState, type CSSProperties, type ReactNode } from 'react';

import {
  PREVIEW_COVERS,
  PREVIEW_TEXT,
  previewPage,
  slugifySiteName,
  type PlaygroundConfig,
  type PlaygroundLocale,
  type PreviewPage,
} from './home-playground-state';

interface PreviewVars extends CSSProperties {
  readonly '--preview-bg': string;
  readonly '--preview-fg': string;
  readonly '--preview-accent': string;
  readonly '--preview-accent-fg': string;
  readonly '--preview-bar': string;
  readonly '--preview-bar-fg': string;
}

const INK = '#111827';
const PAPER = '#f8fafc';

/** Localized names of the preview's controls. */
export interface PlaygroundPreviewCopy {
  readonly label: string;
  readonly language: string;
  readonly dark: string;
}

/**
 * A working miniature of the configured site.
 *
 * @param props - The reader's choices, the name to show and the controls' names.
 * @returns The browser window (`data-slot="playground-preview"`).
 */
export function PlaygroundPreview({
  config,
  siteName,
  copy,
}: {
  readonly config: PlaygroundConfig;
  readonly siteName: string;
  readonly copy: PlaygroundPreviewCopy;
}): ReactNode {
  const [view, setView] = useState<{ readonly page: PreviewPage; readonly index: number }>({ page: 'home', index: 0 });
  const [wantedLocale, setWantedLocale] = useState<PlaygroundLocale | undefined>(undefined);
  const [query, setQuery] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [dark, setDark] = useState(false);
  const page = previewPage(view.page, config.sections);

  const locale =
    wantedLocale !== undefined && config.locales.includes(wantedLocale) ? wantedLocale : (config.locales[0] ?? 'fr');

  const text = PREVIEW_TEXT[locale];
  const swatch = THEME_SWATCHES[config.palette];
  const hasBlog = config.sections.includes('blog');
  const chapter = text.chapters[view.index] ?? text.chapters[0];
  const post = text.posts[view.index] ?? text.posts[0];
  const cover = PREVIEW_COVERS[view.index] ?? PREVIEW_COVERS[0];
  const searched = config.features.includes('search') ? query.trim().toLowerCase() : '';

  const style: PreviewVars = {
    '--preview-bg': dark ? swatch.dark : swatch.light,
    '--preview-fg': dark ? PAPER : INK,
    '--preview-accent': dark ? swatch.nightAccent : swatch.accent,
    '--preview-accent-fg': dark ? INK : '#ffffff',
    '--preview-bar': dark ? swatch.dark : swatch.bar,
    '--preview-bar-fg': dark || config.palette === 'calanque' ? PAPER : INK,
  };

  const open = (next: PreviewPage, index = 0): void => {
    setView({ page: next, index });
    setQuery('');
  };

  const results = [
    ...text.chapters.map(({ title }, index) => ({ title, page: 'docs' as const, index })),
    ...(hasBlog ? text.posts.map(({ title }, index) => ({ title, page: 'post' as const, index })) : []),
  ].filter(({ title }) => title.toLowerCase().includes(searched));

  const posts = (
    <div data-slot="preview-posts">
      {text.posts.map(({ title, date }, index) => (
        <button key={PREVIEW_COVERS[index]} type="button" onClick={() => open('post', index)}>
          <Image src={PREVIEW_COVERS[index] ?? PREVIEW_COVERS[0]} alt="" width={640} height={360} sizes="20rem" />
          <b>{title}</b>
          <small>{date}</small>
        </button>
      ))}
    </div>
  );

  const pages: Readonly<Record<PreviewPage, ReactNode>> = {
    home: (
      <>
        <div data-slot="preview-hero">
          <strong>{text.hero}</strong>
          <p data-slot="preview-text">{text.intro}</p>
          <button type="button" data-slot="preview-action" onClick={() => open('docs')}>
            {text.read}
          </button>
        </div>
        {hasBlog ? (
          <>
            <b data-slot="preview-heading">{text.latest}</b>
            {posts}
          </>
        ) : null}
      </>
    ),
    docs: (
      <>
        <div data-slot="preview-chapters">
          {text.chapters.map(({ title }, index) => (
            <button
              key={title}
              type="button"
              aria-current={title === chapter.title ? 'page' : undefined}
              onClick={() => open('docs', index)}
            >
              {title}
            </button>
          ))}
        </div>
        <div>
          <strong>{chapter.title}</strong>
          <p data-slot="preview-text">{chapter.text}</p>
          <button
            type="button"
            data-slot="preview-action"
            onClick={() => open('docs', (view.index + 1) % text.chapters.length)}
          >
            {text.next}
          </button>
        </div>
      </>
    ),
    blog: (
      <>
        <strong>{text.latest}</strong>
        {posts}
      </>
    ),
    post: (
      <>
        <button type="button" data-slot="preview-back" onClick={() => open('blog')}>
          <span aria-hidden="true">← </span>
          {text.back}
        </button>
        <Image src={cover} alt="" width={1280} height={720} sizes="(min-width: 1024px) 56rem, 100vw" />
        <strong>{post.title}</strong>
        <small>{post.date}</small>
        <p data-slot="preview-text">{post.text}</p>
      </>
    ),
    landing: (
      <div data-slot="preview-landing">
        <strong>{text.landingTitle}</strong>
        <p data-slot="preview-text">{text.landingText}</p>
        <button type="button" data-slot="preview-action" onClick={() => setSubscribed(!subscribed)}>
          {subscribed ? text.landingDone : text.landingAction}
        </button>
      </div>
    ),
  };

  return (
    <div
      data-slot="playground-preview"
      data-layout={config.layout}
      role="group"
      aria-label={copy.label}
      lang={locale}
      style={style}
    >
      <div data-slot="preview-window" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{slugifySiteName(config.siteName)}.example</span>
      </div>
      <div data-slot="preview-bar">
        <button type="button" data-slot="preview-name" onClick={() => open('home')}>
          {siteName}
        </button>
        <span data-slot="preview-menu">
          {(['docs', ...config.sections] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-current={page === id || (page === 'post' && id === 'blog') ? 'page' : undefined}
              onClick={() => open(id)}
            >
              {text[id]}
            </button>
          ))}
        </span>
        <span data-slot="preview-tools">
          {config.features.includes('search') ? (
            <input
              type="search"
              aria-label={text.search}
              placeholder={text.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          ) : null}
          {config.locales.length > 1 ? (
            <button
              type="button"
              aria-label={copy.language}
              onClick={() => setWantedLocale(locale === 'fr' ? 'en' : 'fr')}
            >
              {locale.toUpperCase()}
            </button>
          ) : null}
          <button type="button" aria-label={copy.dark} aria-pressed={dark} onClick={() => setDark(!dark)}>
            <span aria-hidden="true">{dark ? '☾' : '☀'}</span>
          </button>
        </span>
      </div>
      <div data-slot="preview-page" data-page={searched === '' ? page : 'search'}>
        {searched === '' ? (
          pages[page]
        ) : (
          <div data-slot="preview-chapters">
            {results.map((result) => (
              <button key={result.title} type="button" onClick={() => open(result.page, result.index)}>
                {result.title}
              </button>
            ))}
            {results.length === 0 ? <p data-slot="preview-text">{text.noResult}</p> : null}
          </div>
        )}
      </div>
    </div>
  );
}
