// @vitest-environment happy-dom
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { describe, expect, it } from 'vitest';

import { NextPostCard, NextSiteShell, NextUiProvider } from '../index.js';
import { createNextMdxComponents } from '../mdx.js';

describe('@figatellultimate/next16-kit', () => {
  it('renders NextPostCard inside NextUiProvider', () => {
    const { container } = render(
      <NextUiProvider>
        <NextPostCard
          card={{
            href: '/blog/hello',
            title: 'Hello World',
            description: 'Intro post',
            locale: 'en',
            tags: [{ key: 'ts', label: 'TypeScript' }],
            authors: [{ key: 'ada', name: 'Ada' }],
            labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
          }}
        />
      </NextUiProvider>,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Hello World' })).toBeTruthy();
    expect(container.querySelector('[data-key="/blog/hello"]')).toBeTruthy();
  });

  it('renders NextSiteShell in default and article modes', async () => {
    const site = { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' };
    const { container: defaultContainer } = render(
      <NextSiteShell
        site={site}
        url="/docs"
        title="Docs"
        header={<header data-testid="hdr">Header</header>}
        structuredData={[{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Docs' }]}
      >
        <p>Body</p>
      </NextSiteShell>,
    );

    expect(defaultContainer.querySelector('main#content')?.textContent).toBe('Body');
    expect(defaultContainer.querySelector('script[type="application/ld+json"]')?.textContent).toContain(
      '"@type":"WebPage"',
    );

    let articleContainer: HTMLElement | undefined;

    await act(async () => {
      articleContainer = render(
        <Suspense fallback={null}>
          <NextSiteShell
            site={site}
            url="/blog/hello"
            title="Hello"
            header={<header>Header</header>}
            article={{
              headings: [{ id: 'intro', text: 'Intro', depth: 2 }],
              tocLabels: { title: 'On this page', toggle: 'Table of contents' },
              crumbs: <nav aria-label="Breadcrumb">Crumbs</nav>,
            }}
          >
            <article>Post</article>
          </NextSiteShell>
        </Suspense>,
      ).container;
      await Promise.resolve();
    });

    expect(articleContainer?.querySelector('[data-layout="article"]')).toBeTruthy();
    expect(articleContainer?.querySelector('main#content nav')?.textContent).toBe('Crumbs');
  });

  it('builds server MDX components via createNextMdxComponents', async () => {
    const components = createNextMdxComponents({
      getLabels: () => ({
        code: { copy: 'Copy', copied: 'Copied', tabs: 'Code tabs' },
        image: { open: (alt) => `Open ${alt}`, close: 'Close' },
        callouts: { tip: 'Tip', note: 'Note' },
      }),
      getDir: () => 'ltr',
    });
    const callout = await components.aside({ 'data-callout': 'tip', children: 'Helpful tip' });
    const plainAside = await components.aside({ children: 'Plain aside' });
    const { container } = render(
      <>
        {callout}
        {plainAside}
      </>,
    );

    expect(container.querySelector('[data-slot="callout"][data-kind="tip"]')?.textContent).toContain('Tip');
    expect(container.querySelector('aside')?.textContent).toBe('Plain aside');
  });
});
