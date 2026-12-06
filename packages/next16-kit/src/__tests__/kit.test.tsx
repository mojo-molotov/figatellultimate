// @vitest-environment happy-dom
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { describe, expect, it } from 'vitest';

import { NextPostFooter, NextPostMeta, NextPostSeries, NextPostSeriesPager, NextSeriesPage } from '../blog.js';
import { NextEntryPage, NextPostCard, NextSiteFooter, NextSiteShell, NextUiProvider } from '../index.js';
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

  it('renders NextSiteFooter and NextEntryPage with Pagefind metadata and LLM discovery links', () => {
    const site = { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' };
    const navigation = [
      { kind: 'entry' as const, url: '/', title: 'Home', key: '' },
      { kind: 'section' as const, label: 'nav.docs', url: '/docs', children: [] },
    ];
    const { container: footerContainer } = render(
      <NextSiteFooter
        navigation={navigation}
        translate={(key) => (key === 'nav.docs' ? 'Docs' : key)}
        navLabel="Footer"
        siteName="Demo"
        madeLabel="Made with"
        loveLabel="love"
        extraLinks={[{ url: '/archive', label: 'Archive' }]}
      />,
    );

    expect(footerContainer.querySelector('footer[data-slot="site-footer"]')?.textContent).toContain('Docs');
    expect(footerContainer.querySelector('footer[data-slot="site-footer"]')?.textContent).toContain('Archive');

    const { container: entryContainer } = render(
      <NextEntryPage
        site={site}
        collection="pages"
        entry={{ url: '/docs/cli', locale: 'en', alternates: {}, data: { title: 'CLI' } }}
        fields={{ title: 'title' }}
        title="CLI"
        headings={[]}
        cover="/covers/cli.png"
        navigation={navigation}
        translate={(key) => (key === 'nav.docs' ? 'Docs' : key)}
        renderHeader={({ url }) => <header data-url={url}>Hdr</header>}
        tocLabels={{ title: 'On this page', toggle: 'TOC' }}
        breadcrumbLabel="Breadcrumb"
        llmsExposed
        llmsTxtUrl="/en/llms.txt"
        body={<p>CLI body</p>}
      />,
    );

    expect(entryContainer.querySelector('[data-pagefind-body]')?.textContent).toBe('CLI body');
    expect(document.head.querySelector('link[type="text/markdown"]')?.getAttribute('href')).toBe('/docs/cli.md');
    expect(document.head.querySelector('link[rel="describedby"]')?.getAttribute('href')).toBe('/en/llms.txt');
  });

  it('renders NextSeriesPage and post chrome components', () => {
    const site = { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' };
    const card = {
      href: '/blog/part-1',
      title: 'Part 1',
      locale: 'en',
      tags: [],
      authors: [],
      labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
    };
    const series = {
      key: 'type-discipline',
      title: 'Type Discipline',
      description: 'Notes',
      url: '/series/type-discipline',
      navigation: {
        position: 1,
        total: 2,
        previous: undefined,
        next: { url: '/blog/part-2', title: 'Part 2' },
        parts: [
          { url: '/blog/part-1', title: 'Part 1', order: 1, current: true },
          { url: '/blog/part-2', title: 'Part 2', order: 2, current: false },
        ],
      },
    };
    const { container } = render(
      <>
        <NextSeriesPage
          site={site}
          locale="en"
          url="/series/type-discipline"
          title="Type Discipline"
          description="Notes"
          header={<header>H</header>}
          parts={[{ url: '/blog/part-1', title: 'Part 1' }]}
          cards={{ '/blog/part-1': card }}
        />
        <NextPostMeta
          date="2026-05-01"
          locale="en"
          updated="2026-05-05"
          formatUpdated={(date) => `Updated ${date}`}
          reading="3 min"
        />
        <NextPostSeries series={series} labels={{ nav: 'Series', progress: '1 / 2', overview: 'All' }} />
        <NextPostSeriesPager series={series} labels={{ nav: 'Parts', previous: 'Prev', next: 'Next' }} />
        <NextPostFooter
          site={site}
          url="/blog/part-1"
          title="Part 1"
          date="2026-05-01"
          locale="en"
          tags={[{ key: 'ts', label: 'TS' }]}
          authors={[{ key: 'ada', name: 'Ada', bio: 'Bio', avatar: '/a.png', url: '/authors/ada' }]}
          related={[]}
          shareLabels={{ share: 'Share', copy: 'Copy', copied: 'Copied' }}
          labels={{ tags: 'Tags', authors: 'Authors', related: 'Related' }}
        />
      </>,
    );

    expect(container.querySelector('[data-slot="series-header"] h1')?.textContent).toBe('Type Discipline');
    expect(container.querySelector('[data-slot="post-meta"]')?.textContent).toContain('3 min');
    expect(container.querySelector('[data-slot="post-footer"]')?.textContent).toContain('Ada');
  });
});
