// @vitest-environment happy-dom
import { THEME_APPEARANCE } from '@figatellultimate/themes';
import type { CodeGroupProps, NavbarPosition } from '@figatellultimate/ui';
import { SITE_PALETTE_STORAGE_KEY } from '@figatellultimate/ui/scripts';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ThemeProvider } from '@wrksz/themes';
import type { IBrowserSettings } from 'happy-dom';
import type { Metadata } from 'next';
import { isValidElement, Suspense, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation.js', () => ({
  usePathname: () => '/archive',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

import { paginationLabelsFrom } from '../blog.js';
import {
  createNextSite,
  NextEntryPage,
  NextLocaleDocument,
  NextSiteFooter,
  NextSiteShell,
  NextUiProvider,
  type NextLocaleDocumentProps,
} from '../index.js';
import { createNextMdxComponents } from '../mdx.js';
import { NextSiteHeader, type NextSiteHeaderProps } from '../site-header.js';
import { createNextArchiveBatches, createNextSectionBatches, createNextSiteCore } from '../routes.js';
import { createNextSections, NextArchivePages } from '../sections.js';
import { loadSectionBatch } from '../section-loaders.js';

async function renderCodeGroup(element: ReactNode): Promise<ReactNode> {
  const isServerComponent = (type: unknown): type is (props: CodeGroupProps) => Promise<ReactNode> =>
    typeof type === 'function';

  return isValidElement<CodeGroupProps>(element) && isServerComponent(element.type)
    ? await element.type(element.props)
    : element;
}

describe('@figatellultimate/next16/kit: site', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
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
    expect(articleContainer?.querySelector('[data-with-toc]')).toBeTruthy();
    expect(articleContainer?.querySelector('main#content nav')?.textContent).toBe('Crumbs');
  });

  it('builds server MDX components via createNextMdxComponents', async () => {
    const components = createNextMdxComponents({
      getLabels: () => ({
        code: { copy: 'Copy', copied: 'Copied', tabs: 'Code tabs' },
        image: { open: (alt) => `Open ${alt}`, close: 'Close' },
        callouts: { tip: 'Tip', note: 'Note' },
        translateGroup: (group, tab) =>
          tab === undefined ? (group === 'routes' ? 'Routes' : 'Package manager') : tab === 'One' ? 'One route' : tab,
      }),
      getDir: () => 'ltr',
    });

    const callout = await components.aside({ 'data-callout': 'tip', children: 'Helpful tip' });
    const plainAside = await components.aside({ children: 'Plain aside' });

    const code = await components.pre({ className: 'shiki', children: <code>npm install</code> });
    const markup = renderToString(code);

    expect(markup).toContain('<code>npm install</code>');
    expect(markup).toContain('aria-label="Copy"');
    expect(markup).not.toContain('<!--$');

    const tab = (label: string) => (
      <div key={label} data-label={label}>
        <pre>{label}</pre>
      </div>
    );

    const group = (props: Parameters<typeof components.div>[0]): Promise<ReactNode> =>
      renderCodeGroup(components.div(props));

    const remembered = await group({
      'data-code-group': 'package-manager',
      'data-code-group-remembered': '',
      children: [tab('npm'), tab('pnpm')],
    });

    const routes = await group({
      'data-code-group': 'routes',
      'data-code-group-label': 'Routes',
      children: [tab('One'), tab('Two')],
    });

    const { container } = render(
      <>
        {callout}
        {plainAside}
        {remembered}
        {routes}
      </>,
    );

    expect(await screen.findByRole('tablist', { name: 'Package manager' })).toBeTruthy();
    expect(await screen.findByRole('tablist', { name: 'Routes' })).toBeTruthy();
    expect(await screen.findByRole('tab', { name: 'One route' })).toBeTruthy();
    expect(container.querySelector('[data-slot="callout"][data-kind="tip"]')?.textContent).toContain('Tip');
    expect(container.querySelector('aside')?.textContent).toBe('Plain aside');
  });

  it('renders NextSiteFooter and NextEntryPage with Pagefind metadata and LLM discovery links', () => {
    const site = { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' };

    const navigation = [
      { kind: 'entry' as const, url: '/', title: 'Home', key: '' },
      { kind: 'section' as const, label: 'nav.docs', url: '/docs', children: [] },
      { kind: 'entry' as const, url: '/about', title: 'About', key: 'about' },
      { kind: 'section' as const, label: 'Blog', url: '/blog', children: [] },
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
        backToTopLabel="Top"
      />,
    );

    expect(
      Array.from(footerContainer.querySelectorAll('[data-slot="site-footer-links"] a'), (link) => link.textContent),
    ).toEqual(['Home', 'Docs', 'Blog', 'About', 'Archive']);
    expect(
      footerContainer.querySelector('[data-slot="site-footer-repo"] > [data-slot="back-to-top-inline"]')?.textContent,
    ).toBe('Top');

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
        footer={<span>Own footer</span>}
      />,
    );

    expect(entryContainer.querySelector('[data-pagefind-body]')?.textContent).toBe('CLI body');
    expect(entryContainer.textContent).toContain('Own footer');
    expect(document.head.querySelector('link[type="text/markdown"]')?.getAttribute('href')).toBe('/docs/cli.md');
    expect(document.head.querySelector('link[rel="describedby"]')?.getAttribute('href')).toBe('/en/llms.txt');
  });

  it.each([
    [undefined, 2, undefined, true],
    [true, 2, undefined, true],
    [false, 2, undefined, false],
    [undefined, 4, undefined, false],
    [undefined, 4, 4, true],
  ])('sets article and TOC for layout %s, h%s, max %s: %s', async (article, depth, maxDepth, expected) => {
    const navigation = [{ kind: 'entry' as const, url: '/', title: 'Home', key: '' }];
    const Heading = depth === 2 ? 'h2' : 'h4';
    let container: HTMLElement | undefined;

    await act(async () => {
      container = render(
        <Suspense fallback={null}>
          <NextEntryPage
            site={{ name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' }}
            collection="pages"
            entry={{ url: '/about', locale: 'en', alternates: {}, data: { title: 'About' } }}
            fields={{ title: 'title' }}
            title="About"
            headings={[{ id: 'team', text: 'Team', depth }]}
            navigation={navigation}
            translate={(key) => key}
            renderHeader={() => <header>Header</header>}
            toc={{ maxDepth }}
            tocLabels={{ title: 'On this page', toggle: 'Table of contents' }}
            breadcrumbLabel="Breadcrumb"
            body={<Heading id="team">Team</Heading>}
            {...(article === undefined ? {} : { article })}
          />
        </Suspense>,
      ).container;
      await Promise.resolve();
    });

    expect(container?.querySelector('#team')?.textContent).toBe('Team');
    expect(container?.querySelector('[data-layout="article"]')?.getAttribute('data-layout')).toBe(
      expected ? 'article' : undefined,
    );
    expect(container?.querySelector('[data-slot="toc-link"][href="#team"]')?.textContent).toBe(
      expected ? 'Team' : undefined,
    );
  });

  it('creates bound site and section kits via createNextSite and createNextSections', async () => {
    let codeGroup: ReactNode;

    const translator = Object.assign(
      vi.fn((key: string): string => key),
      {
        has: (key: string): boolean => !key.startsWith('codeGroups.'),
      },
    );

    const compiler = <K extends string>(key: K): { readonly key: K; readonly message: string } => ({
      key,
      message: '',
    });

    const entry = {
      kind: 'entry' as const,
      collection: 'pages' as const,
      entry: {
        url: '/docs',
        locale: 'en' as const,
        alternates: {},
        data: { title: 'Docs', headings: [], mdx: '' },
        body: 'Docs body',
      },
    };

    type Found = typeof entry | { readonly kind: 'folder' | 'term' };

    const localesList = ['en'] as const;

    const siteCore = createNextSiteCore(
      {
        locales: { list: localesList, default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [
            { url: '/docs', locale: 'en', collection: 'pages', key: 'docs', alternates: {} },
            { url: '/tags/a', locale: 'en', collection: 'tags', key: 'a', alternates: {}, llms: true },
          ],
          findByUrl: (url): Promise<Found | undefined> => Promise.resolve(url === '/docs' ? entry : undefined),
          pageAt: (): Promise<Found | undefined> => Promise.resolve(entry),
          routeParamsOf: (base) => (base === 'lp' ? [{ locale: 'en', url: ['launch'] }] : [{ locale: 'en', url: [] }]),
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: { pages: { title: 'title', publishedTime: 'date' } },
          pageSegment: 'page',
        },
        exposedTermOf: (url) =>
          url === '/tags/a' ? { locale: 'en', title: 'taxonomies.tags.a.label', entries: ['/docs'] } : undefined,
        navigationOf: () => [
          {
            kind: 'section',
            label: 'nav.docs',
            url: '/docs',
            children: [
              { kind: 'entry', url: '/docs/a', title: 'A', key: 'a' },
              { kind: 'entry', url: '/docs/b', title: 'B', key: 'b' },
            ],
          },
        ],
      },
      {
        site: { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' },
        i18n: {
          getTranslations: () => Promise.resolve(translator),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(compiler),
        },
        toMarkdown: (body) => body,
      },
    );

    // A tag exposed to LLMs is written in its locale's messages, with the title of each of its entries.
    expect(await siteCore.llms.exposedMarkdownOf('/tags/a')).toBe('# taxonomies.tags.a.label\n\n- [Docs](/docs)\n');

    const sectionBatches = createNextSectionBatches(
      siteCore,
      { collection: 'pages', findByUrl: () => Promise.resolve({ data: { title: 'A' } }) },
      { batchSize: 1 },
    );

    const siteKit = createNextSite(siteCore, {
      appearance: { ...THEME_APPEARANCE, stylesheetBase: '/themes/' },
      mdx: {
        lazyComponents: { Questions: () => null, Demo: () => null },
        render: (code, components) => {
          if (code === 'Code tabs') {
            codeGroup = components.div({
              'data-code-group': 'package-manager',
              'data-code-group-label': 'Package manager',
              children: ['npm', 'pnpm'].map((tab) => (
                <div key={tab} data-label={tab}>
                  <pre>{tab}</pre>
                </div>
              )),
            });

            return null;
          }

          return (
            <p>
              {code}: {['Questions', 'Demo'].filter((name) => Object.hasOwn(components, name)).join(', ') || 'none'}
            </p>
          );
        },
      },
      search: {
        collections: () => ({ pages: 'Pages' }),
      },
    });

    const archiveBatches = createNextArchiveBatches(
      siteCore,
      {
        collection: 'pages',
        index: [
          {
            locale: 'en',
            reserved: false,
            url: '/blog/a',
            load: () => Promise.resolve({ data: { title: 'A', date: '2026-05-01' } }),
          },
          {
            locale: 'en',
            reserved: false,
            url: '/blog/b',
            load: () => Promise.resolve({ data: { title: 'B', date: '2026-04-01' } }),
          },
          {
            locale: 'en',
            reserved: false,
            url: '/blog/c',
            load: () => Promise.resolve({ data: { title: 'C', date: '2025-12-01' } }),
          },
          // Two undated posts, which would fill a page of their own: the archive places none of them.
          ...['d', 'e'].map((slug) => ({
            locale: 'en',
            reserved: false,
            url: `/blog/${slug}`,
            published: null,
            load: () => Promise.resolve({ data: { title: slug } }),
          })),
        ],
      },
      { segments: ['archive'], batchSize: 2 },
    );

    const sections = createNextSections(siteKit, sectionBatches, { base: '', archive: archiveBatches });

    expect(siteKit.generateLocaleStaticParams()).toEqual([{ locale: 'en' }]);
    expect(siteCore.isEntry(entry)).toBe(true);
    expect(siteCore.isEntry({ kind: 'folder' })).toBe(false);
    expect(siteCore.robots().sitemap).toBe('https://example.com/sitemap.xml');
    expect(await siteCore.sitemapRoute.GET().text()).toContain('<loc>https://example.com');
    expect(siteKit.entryRoute('lp').generateStaticParams()).toEqual([{ locale: 'en', url: ['launch'] }]);
    expect(sectionBatches.batches.batchUrl('en', '/docs', 1)).toBe('/section-batches/docs/1');
    expect(sectionBatches.sectionBatchesRoute.generateStaticParams()).toEqual([
      { locale: 'en', slug: ['docs', '0'] },
      { locale: 'en', slug: ['docs', '1'] },
    ]);
    expect(archiveBatches.pageUrlOf('en')).toBe('/archive');
    expect(await archiveBatches.batchesOf('en')).toHaveLength(2);
    expect(archiveBatches.batchCountOf('en')).toBe(2);
    expect(archiveBatches.batchUrl('en', 1)).toBe('/archive-batches/1');

    // A collection that does not say which field dates it: its index dates nothing, its entries may all have a `date`.
    const undeclared = createNextArchiveBatches(
      { ...siteCore, urls: { ...siteCore.urls, metadataFields: { pages: { title: 'title' } } } },
      {
        collection: 'pages',
        index: ['a', 'b', 'c'].map((slug) => ({
          locale: 'en',
          reserved: false,
          url: `/notes/${slug}`,
          published: null,
          load: () => Promise.resolve({ data: { title: slug, date: '2026-05-01' } }),
        })),
      },
      { segments: ['notes'], batchSize: 2 },
    );

    expect(await undeclared.batchesOf('en')).toHaveLength(2);
    expect(undeclared.batchCountOf('en')).toBe(2);
    expect(archiveBatches.archiveBatchesRoute.generateStaticParams()).toEqual([
      { locale: 'en', batch: '0' },
      { locale: 'en', batch: '1' },
    ]);
    expect(sections.pagesRoute.generateStaticParams()).toEqual([
      { locale: 'en', url: [] },
      { locale: 'en', url: ['docs', 'page', '2'] },
      { locale: 'en', url: ['archive', 'page', '2'] },
    ]);

    const produced = await sectionBatches.sectionBatchesRoute.GET(
      new Request('https://example.com/en/section-batches/docs/0'),
      { params: Promise.resolve({ locale: 'en', slug: ['docs', '0'] }) },
    );

    const payload: unknown = await produced.clone().json();

    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(produced)),
    );
    expect(await loadSectionBatch('/section-batches/contract')).toEqual(payload);

    const { container } = render(
      <NextUiProvider>
        <NextArchivePages
          batches={[[{ year: 2026, url: '/blog/a', title: 'A', date: '2026-05-01', formattedDate: 'May 1' }]]}
          url="/archive"
          pageSegment="page"
          batchSize={2}
          batchUrl={(i) => `/archive-batches/${String(i)}`}
          locale="en"
          paginationLabels={paginationLabelsFrom({ t: translator, compile: compiler })}
          batchLabels={{ unavailable: 'Unavailable', retry: 'Retry', more: 'More' }}
          toggleLabels={{ showAll: 'Show all', paginate: 'Paginate' }}
        />
      </NextUiProvider>,
    );

    expect(container.querySelector('[data-slot="archive-link"]')?.textContent).toBe('A');

    render(
      <>
        <siteKit.Body code="Static" componentNames={[]} />
        <siteKit.Body code="Selective" componentNames={['Questions']} />
        <siteKit.Body code="Legacy" />
        <siteKit.Body code="Code tabs" />
      </>,
    );
    expect(screen.getByText('Static: none')).toBeTruthy();
    expect(screen.getByText('Selective: Questions')).toBeTruthy();
    expect(screen.getByText('Legacy: Questions, Demo')).toBeTruthy();
    render(<Suspense fallback={null}>{await renderCodeGroup(codeGroup)}</Suspense>);
    expect((await screen.findByRole('tablist')).getAttribute('aria-label')).toBe('Package manager');
    expect(screen.getByRole('tab', { name: 'npm' })).toBeTruthy();
    expect(translator).not.toHaveBeenCalledWith('codeGroups.package-manager.label');
  });

  describe('what the options of createNextSite turn on', () => {
    const translator = (key: string): string => key;

    const entryAt = (url: string) => ({
      kind: 'entry' as const,
      collection: 'pages' as const,
      entry: {
        url,
        locale: 'en' as const,
        alternates: {},
        data: { title: 'Page', headings: [], mdx: 'code' },
        body: '',
      },
    });

    const kitWith = ({
      headingLinks,
      ...options
    }: {
      readonly headingLinks?: readonly (2 | 3 | 4)[] | false;
      readonly search?: { readonly collections: () => { readonly pages: string } };
      readonly header?: {
        readonly navbar?: NavbarPosition | ((page: { readonly url: string }) => NavbarPosition | undefined) | undefined;
      };
      readonly head?: { readonly feedSegment: string; readonly feedCollection?: string | undefined };
    } = {}) =>
      createNextSite(
        createNextSiteCore(
          {
            locales: { list: ['en'], default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
            urls: {
              mounted: [],
              findByUrl: () => Promise.resolve(undefined),
              pageAt: () => Promise.resolve(undefined),
              routeParamsOf: () => [],
              segmentsOf: (url) => url.split('/').filter(Boolean),
              urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
              metadataFields: { pages: { title: 'title' } },
              pageSegment: 'page',
            },
            navigationOf: () => [],
          },
          {
            site: { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' },
            i18n: {
              getTranslations: () => Promise.resolve(translator),
              getLocale: () => Promise.resolve('en'),
              compileFor: () => Promise.resolve(<K extends string>(key: K) => ({ key, message: '' })),
            },
            toMarkdown: (body) => body,
          },
        ),
        {
          appearance: { ...THEME_APPEARANCE, stylesheetBase: '/themes/' },
          mdx: {
            render: (_code, components) => (
              <>
                {components.h2({ id: 'part', children: 'Part' })}
                {components.h3({ id: 'detail', children: 'Detail' })}
              </>
            ),
            ...(headingLinks === undefined ? {} : { headingLinks }),
          },
          ...options,
        },
      );

    const linksIn = (body: ReactNode): (string | null)[] =>
      [...render(body).container.querySelectorAll('h2, h3')].map(
        (heading) => heading.querySelector(':scope > a[data-slot="mdx-a"]')?.getAttribute('href') ?? null,
      );

    it.each([
      ['a page', '/docs', undefined, ['#part', '#detail']],
      ["a locale's home page", '/', undefined, [null, null]],
      ["a locale's home page asking for them", '/', true, ['#part', '#detail']],
      ['a page doing without them', '/docs', false, [null, null]],
    ])('links the headings of %s to themselves as its route asks', async (_, url, headingLinks, expected) => {
      const page = await kitWith().EntryPage({
        found: entryAt(url),
        ...(headingLinks === undefined ? {} : { headingLinks }),
      });

      expect(isValidElement<{ readonly body: ReactNode }>(page)).toBe(true);

      if (isValidElement<{ readonly body: ReactNode }>(page)) expect(linksIn(page.props.body)).toEqual(expected);
    });

    it.each([
      ['the levels given', [2] as const, ['#part', null]],
      ['false', false as const, [null, null]],
    ])("links the site's headings at %s", (_, headingLinks, expected) => {
      const { Body } = kitWith({ headingLinks });

      expect(linksIn(<Body code="code" />)).toEqual(expected);
    });

    it.each([
      ['one position for every page', 'sticky' as const, ['sticky', 'sticky']],
      [
        'a function of the page',
        ({ url }: { url: string }) => (url === '/' ? ('page' as const) : undefined),
        ['page', null],
      ],
      ['nothing', undefined, [null, null]],
    ])('places the navbar from %s', async (_, navbar, expected) => {
      const { SiteHeader } = kitWith({ header: { navbar } });

      const positions = await Promise.all(
        ['/', '/docs'].map(async (url) => {
          const container = document.createElement('div');

          container.innerHTML = renderToString(
            <ThemeProvider>
              <NextUiProvider>{await SiteHeader({ locale: 'en', url })}</NextUiProvider>
            </ThemeProvider>,
          );

          return container.querySelector('[data-slot="navbar"]')?.getAttribute('data-position') ?? null;
        }),
      );

      expect(positions).toEqual(expected);
    });

    it.each([
      ['the button, the dialog and its shortcut', { search: { collections: () => ({ pages: 'Pages' }) } }, 1],
      ['none of them without one', {}, 0],
    ])('gives the header of a site with a search %s', async (_, options, expected) => {
      const header = await kitWith(options).SiteHeader({ locale: 'en', url: '/docs' });

      const page = (
        <ThemeProvider>
          <NextUiProvider>{header}</NextUiProvider>
        </ThemeProvider>
      );

      // Rendered on the server then hydrated, as Next does: React runs no script it creates in the browser.
      const container = document.body.appendChild(document.createElement('div'));

      container.innerHTML = renderToString(page);
      render(page, { container, hydrate: true });

      expect(screen.getAllByRole('button', { name: 'ui.appearance.trigger' })).toHaveLength(1);
      expect(screen.queryAllByRole('button', { name: /ui\.search\.trigger/ })).toHaveLength(expected);
      expect(container.querySelectorAll('header > script')).toHaveLength(1 + expected);

      fireEvent.keyDown(window, { key: 'k', ctrlKey: true });

      expect(screen.queryAllByRole('dialog')).toHaveLength(expected);
    });

    it.each([
      [
        'the feed it names',
        { head: { feedSegment: 'news.xml' } },
        { url: 'https://example.com/news.xml', title: 'Demo' },
      ],
      ['no feed when it names none', {}, undefined],
    ])('announces %s', (_, options, expected) => {
      const types = { 'text/markdown': '/mine.md' };
      const page = { title: 'Mine', alternates: { canonical: '/mine', types } };
      const { alternates } = kitWith(options).announceFeeds(page, 'en');
      const feeds = expected === undefined ? {} : { 'application/rss+xml': [expected] };

      expect(alternates).toEqual({ canonical: '/mine', types: { ...types, ...feeds } });
    });

    // Of two blogs, only the one the feed serves has pages with a feed of their own.
    it.each([
      [undefined, ['/feed.xml']],
      ['blog', ['/feed.xml?authors=ada', '/feed.xml']],
      ['journal', ['/feed.xml']],
    ])("announces a blog page's own feed when the site's serves %s: %j", (feedCollection, expected) => {
      const kit = kitWith({ head: { feedSegment: 'feed.xml', feedCollection } });
      const own = { collection: 'blog', terms: { authors: ['ada'] }, title: 'Ada' };

      const site = 'https://example.com';
      const absolute = expected.map((path) => `${site}${path}`);

      const urlsOf = ({ alternates }: Metadata): unknown => {
        const feeds = alternates?.types?.['application/rss+xml'];

        return Array.isArray(feeds) ? feeds.map(({ url }) => url) : feeds;
      };

      const announced = kit.announceFeeds({}, 'en', own);

      expect(urlsOf(announced)).toEqual(absolute);
      // Announcing twice adds nothing, and a feed the page announces by itself stays, before the site's.
      expect(urlsOf(kit.announceFeeds(announced, 'en', own))).toEqual(absolute);

      const page = { alternates: { types: { 'application/rss+xml': '/podcast.xml' } } };

      expect(urlsOf(kit.announceFeeds(page, 'en', own))).toEqual([
        ...absolute.slice(0, -1),
        '/podcast.xml',
        ...absolute.slice(-1),
      ]);
    });
  });

  it("builds an app's own page at a page's or a landing page's URL as its route does, its children added", async () => {
    const translator = (key: string): string => key;

    const entry = {
      kind: 'entry' as const,
      collection: 'pages' as const,
      entry: {
        url: '/docs/install',
        locale: 'en' as const,
        alternates: {},
        data: { title: 'Install', headings: [] },
        body: '',
      },
    };

    const siteCore = createNextSiteCore(
      {
        locales: { list: ['en'], default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [],
          findByUrl: (url) => Promise.resolve(url === entry.entry.url ? entry : undefined),
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: () => [],
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: { pages: { title: 'title' } },
          pageSegment: 'page',
        },
        navigationOf: () => [],
      },
      {
        site: { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' },
        i18n: {
          getTranslations: () => Promise.resolve(translator),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(<K extends string>(key: K) => ({ key, message: '' })),
        },
        toMarkdown: (body) => body,
      },
    );

    const siteKit = createNextSite(siteCore, {
      appearance: { ...THEME_APPEARANCE, stylesheetBase: '/themes/' },
      mdx: { render: () => <p>Rendered</p> },
      search: { collections: () => ({ pages: 'Pages' }) },
    });

    const sections = createNextSections(
      siteKit,
      createNextSectionBatches(
        siteCore,
        { collection: 'pages', findByUrl: () => Promise.resolve(undefined) },
        { batchSize: 1 },
      ),
      { base: '' },
    );

    const own = () => Promise.resolve({ url: '/docs/install' });
    const gone = () => Promise.resolve({ url: '/docs/gone' });
    const props = { params: Promise.resolve({ locale: 'en' }) };

    const kits = [
      { own: sections.own(own, <i data-testid="page-extra" />), gone: sections.own(gone) },
      { own: siteKit.own(own, <i data-testid="entry-extra" />), gone: siteKit.own(gone) },
    ];

    for (const kit of kits) {
      const page = await kit.own.Page(props);

      expect(isValidElement<{ readonly found: typeof entry; readonly footer: ReactNode }>(page)).toBe(true);

      if (isValidElement<{ readonly found: typeof entry; readonly footer: ReactNode }>(page)) {
        expect(page.props.found.entry.url).toBe('/docs/install');
        render(page.props.footer);
      }

      expect((await kit.own.generateMetadata(props)).title).toBe('Install · Demo');
      await expect(kit.gone.Page(props)).rejects.toThrow('NEXT_NOT_FOUND');
      await expect(kit.own.generateMetadata({ params: Promise.resolve({ locale: 'xx' }) })).rejects.toThrow(
        'NEXT_NOT_FOUND',
      );
    }

    expect(screen.getByTestId('page-extra')).toBeTruthy();
    expect(screen.getByTestId('entry-extra')).toBeTruthy();
  });

  describe('custom palettes in createNextSite', () => {
    const translator = (key: string): string => key;

    const makeCore = (translate: (key: string) => string = translator) =>
      createNextSiteCore(
        {
          locales: { list: ['en'], default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
          urls: {
            mounted: [],
            findByUrl: () => Promise.resolve(undefined),
            pageAt: () => Promise.resolve(undefined),
            routeParamsOf: () => [],
            segmentsOf: (url) => url.split('/').filter(Boolean),
            urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
            metadataFields: { pages: { title: 'title' } },
            pageSegment: 'page',
          },
          navigationOf: () => [],
        },
        {
          site: { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' },
          i18n: {
            getTranslations: () => Promise.resolve(translate),
            getLocale: () => Promise.resolve('en'),
            compileFor: () => Promise.resolve(<K extends string>(key: K) => ({ key, message: '' })),
          },
          toMarkdown: (body) => body,
        },
      );

    const bavella = {
      name: 'bavella',
      label: (t: (key: string) => string) => t('ui.appearance.bavella'),
      swatches: {
        light: '#f4f7f2',
        dark: '#101913',
        accent: '#1b6637',
        nightAccent: '#72d694',
        bar: '#f4f7f2',
      },
      stylesheet: '/palettes/bavella.css',
    } as const;

    const isHappyDom = (api: unknown): api is { readonly settings: IBrowserSettings } =>
      typeof api === 'object' && api !== null && 'settings' in api;

    const enableLocalStylesheets = () => {
      const api: unknown = Reflect.get(window, 'happyDOM');

      if (!isHappyDom(api)) throw new Error('Expected happy-dom environment with window.happyDOM.settings');

      const { settings } = api;
      const previousLoading = settings.enableCSSFileLoading;
      const previousInterceptor = settings.fetch.interceptor;
      const requested: string[] = [];

      settings.enableCSSFileLoading = true;
      settings.fetch.interceptor = {
        beforeAsyncRequest: ({ request, window: page }) => {
          requested.push(new URL(request.url).pathname);

          return Promise.resolve(new page.Response('', { headers: { 'content-type': 'text/css' } }));
        },
      };

      return {
        requested: () => [...requested],
        restore: () => {
          settings.enableCSSFileLoading = previousLoading;
          settings.fetch.interceptor = previousInterceptor;
        },
      };
    };

    const hydrateHeader = (header: ReactNode): HTMLElement => {
      const page = (
        <ThemeProvider>
          <NextUiProvider>{header}</NextUiProvider>
        </ThemeProvider>
      );

      const container = document.body.appendChild(document.createElement('div'));

      container.innerHTML = renderToString(page);
      render(page, { container, hydrate: true });

      return container;
    };

    afterEach(() => {
      delete document.documentElement.dataset['siteTheme'];
      delete document.documentElement.dataset['sitePalette'];
      localStorage.clear();

      for (const link of document.head.querySelectorAll('link[data-site-theme-sheet]')) link.remove();
    });

    it('offers a custom palette beside the shipped ones, lets a reader pick it by keyboard, and restores it before first paint', async () => {
      const css = enableLocalStylesheets();

      try {
        const translate = (key: string): string => (key === 'ui.appearance.bavella' ? 'Bavella' : key);

        const siteKit = createNextSite(makeCore(translate), {
          appearance: {
            ...THEME_APPEARANCE,
            stylesheetBase: '/themes/',
            palettes: [...THEME_APPEARANCE.palettes, bavella],
          },
          mdx: { render: () => <p>Rendered</p> },
        });

        hydrateHeader(await siteKit.SiteHeader({ locale: 'en', url: '/docs' }));

        fireEvent.click(screen.getByRole('button', { name: 'ui.appearance.trigger' }));
        const paletteGroup = screen.getByRole('group', { name: 'ui.appearance.colors' });
        const bavellaButton = within(paletteGroup).getByRole('button', { name: 'Bavella' });
        const swatch = bavellaButton.querySelector<HTMLElement>('[data-slot="appearance-swatch"]');

        expect(swatch?.style.getPropertyValue('--appearance-swatch-accent')).toBe('#1b6637');

        // Keyboard navigation: move from the previous option to Bavella with ArrowRight, then activate.
        const scandolaButton = within(paletteGroup).getByRole('button', { name: 'ui.appearance.scandola' });

        await act(async () => {
          scandolaButton.focus();
          fireEvent.keyDown(scandolaButton, { key: 'ArrowRight' });
          await Promise.resolve();
        });
        expect(document.activeElement).toBe(bavellaButton);

        await act(async () => {
          fireEvent.click(bavellaButton);
          await new Promise((resolve) => setTimeout(resolve, 0));
        });

        await waitFor(() => {
          expect(document.documentElement.dataset['sitePalette']).toBe('bavella');
        });
        expect(localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe('bavella');
        expect(css.requested()).toContain('/palettes/bavella.css');

        // Simulate a reload: unmount the previous page, clear DOM state and run the pre-paint inline script.
        cleanup();
        delete document.documentElement.dataset['siteTheme'];
        delete document.documentElement.dataset['sitePalette'];

        for (const link of document.head.querySelectorAll('link[data-site-theme-sheet]')) link.remove();

        const layoutElement = await siteKit.LocaleLayout({
          params: Promise.resolve({ locale: 'en' }),
          children: <main>Page</main>,
        });

        expect(isValidElement<NextLocaleDocumentProps<string>>(layoutElement)).toBe(true);

        if (isValidElement<NextLocaleDocumentProps<string>>(layoutElement)) {
          const docMarkup = renderToString(<NextLocaleDocument {...layoutElement.props} footer={null} />);
          const scripts = [...docMarkup.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, body]) => body ?? '');
          const appearanceScript = scripts.find((body) => body.includes('/palettes/bavella.css'));

          expect(appearanceScript).toBeDefined();
          // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- runs the kit's own inline pre-paint script in happy-dom.
          new Function(appearanceScript ?? '')();
        }

        expect(document.documentElement.dataset['sitePalette']).toBe('bavella');
        const prePaintLink = document.head.querySelector('link[data-site-theme-sheet="palette-bavella"]');

        expect(prePaintLink?.getAttribute('href')).toBe('/palettes/bavella.css');
        expect(prePaintLink?.getAttribute('blocking')).toBe('render');
      } finally {
        css.restore();
      }
    });

    it('lets a site replace the shipped palettes with its own and emits the default palette stylesheet in <head>', async () => {
      const seenKeys: string[] = [];

      const translate = (key: string): string => {
        seenKeys.push(key);

        return key;
      };

      const siteKit = createNextSite(makeCore(translate), {
        appearance: {
          layouts: ['maquis', 'scandola'],
          palettes: [
            { name: 'bavella', label: 'Bavella', swatches: bavella.swatches, stylesheet: '/palettes/bavella.css' },
            { name: 'restonica', label: 'Restonica', stylesheet: '/palettes/restonica.css' },
          ],
          ownPalette: { maquis: 'bavella', scandola: 'restonica' },
          stylesheetBase: '/themes/',
        },
        mdx: { render: () => <p>Rendered</p> },
      });

      hydrateHeader(await siteKit.SiteHeader({ locale: 'en', url: '/docs' }));

      expect(seenKeys).not.toContain('ui.appearance.maquis');
      expect(seenKeys).not.toContain('ui.appearance.calanque');
      expect(seenKeys).not.toContain('ui.appearance.scandola');

      fireEvent.click(screen.getByRole('button', { name: 'ui.appearance.trigger' }));
      const paletteGroup = screen.getByRole('group', { name: 'ui.appearance.colors' });

      expect(
        within(paletteGroup)
          .getAllByRole('button')
          .map((button) => button.textContent),
      ).toEqual(['Bavella', 'Restonica']);

      const layoutElement = await siteKit.LocaleLayout({
        params: Promise.resolve({ locale: 'en' }),
        children: <main>Page</main>,
      });

      expect(isValidElement<NextLocaleDocumentProps<string>>(layoutElement)).toBe(true);

      if (isValidElement<NextLocaleDocumentProps<string>>(layoutElement)) {
        const docMarkup = renderToString(<NextLocaleDocument {...layoutElement.props} footer={null} />);

        expect(docMarkup).toContain(
          '<link rel="stylesheet" href="/palettes/bavella.css" data-site-theme-sheet="palette-bavella"/>',
        );
      }
    });

    it('omits the shipped swatch when a custom palette reuses a shipped palette name without swatches, including across RSC serialization', async () => {
      const siteKit = createNextSite(makeCore(), {
        appearance: {
          layouts: ['maquis', 'scandola'],
          palettes: [{ name: 'maquis', label: 'Custom Maquis', stylesheet: '/palettes/custom-maquis.css' }, 'calanque'],
          ownPalette: { maquis: 'maquis', scandola: 'calanque' },
          stylesheetBase: '/themes/',
        },
        mdx: { render: () => <p>Rendered</p> },
      });

      const headerElement = await siteKit.SiteHeader({ locale: 'en', url: '/docs' });

      if (!isValidElement<NextSiteHeaderProps<string, string, string, string>>(headerElement)) {
        throw new Error('Expected siteKit.SiteHeader to return a React element');
      }

      // React Flight strips undefined-valued object keys when reviving props on the client.
      const revivedSwatches = Object.fromEntries(
        Object.entries(headerElement.props.swatches ?? {}).filter(([, value]) => value !== undefined),
      );

      expect(Object.hasOwn(revivedSwatches, 'maquis')).toBe(false);
      expect(Object.hasOwn(revivedSwatches, 'calanque')).toBe(true);

      hydrateHeader(<NextSiteHeader {...headerElement.props} swatches={revivedSwatches} />);

      fireEvent.click(screen.getByRole('button', { name: 'ui.appearance.trigger' }));

      const paletteGroup = screen.getByRole('group', { name: 'ui.appearance.colors' });
      const customMaquis = within(paletteGroup).getByRole('button', { name: 'Custom Maquis' });
      const shippedCalanque = within(paletteGroup).getByRole('button', { name: 'ui.appearance.calanque' });

      expect(customMaquis.querySelector('[data-slot="appearance-swatch"]')).toBeNull();
      expect(shippedCalanque.querySelector('[data-slot="appearance-swatch"]')).not.toBeNull();
    });

    it('accepts an https:// stylesheet URL on a custom palette', async () => {
      const siteKit = createNextSite(makeCore(), {
        appearance: {
          ...THEME_APPEARANCE,
          stylesheetBase: '/themes/',
          palettes: [
            ...THEME_APPEARANCE.palettes,
            { name: 'bavella', label: 'Bavella', stylesheet: 'https://cdn.example.com/bavella.css' },
          ],
        },
        mdx: { render: () => <p>Rendered</p> },
      });

      const layoutElement = await siteKit.LocaleLayout({
        params: Promise.resolve({ locale: 'en' }),
        children: <main>Page</main>,
      });

      expect(isValidElement<NextLocaleDocumentProps<string>>(layoutElement)).toBe(true);

      if (isValidElement<NextLocaleDocumentProps<string>>(layoutElement)) {
        const docMarkup = renderToString(<NextLocaleDocument {...layoutElement.props} footer={null} />);

        expect(docMarkup).toContain('https://cdn.example.com/bavella.css');
      }
    });

    it.each([
      [
        'missing label',
        { name: 'bavella', stylesheet: '/palettes/bavella.css' },
        /custom palette "bavella" is missing a `label`.*Add a non-empty `label`/s,
      ],
      [
        'blank label',
        { name: 'bavella', label: '   ', stylesheet: '/palettes/bavella.css' },
        /custom palette "bavella" is missing a `label`.*Add a non-empty `label`/s,
      ],
      [
        'missing stylesheet',
        { name: 'bavella', label: 'Bavella' },
        /custom palette "bavella" is missing a `stylesheet`.*Add a `stylesheet` URL/s,
      ],
      [
        'blank stylesheet',
        { name: 'bavella', label: 'Bavella', stylesheet: '  ' },
        /custom palette "bavella" is missing a `stylesheet`.*Add a `stylesheet` URL/s,
      ],
      [
        'javascript: stylesheet URL',
        { name: 'bavella', label: 'Bavella', stylesheet: 'javascript:alert(1)' },
        /invalid `stylesheet`.*root-relative path starting with "\/"/s,
      ],
      [
        'data: stylesheet URL',
        { name: 'bavella', label: 'Bavella', stylesheet: 'data:text/css,body{color:red}' },
        /invalid `stylesheet`.*root-relative path starting with "\/"/s,
      ],
      [
        'insecure http: stylesheet URL',
        { name: 'bavella', label: 'Bavella', stylesheet: 'http://cdn.example.com/bavella.css' },
        /invalid `stylesheet`.*an "https:\/\/" URL/s,
      ],
      [
        'protocol-relative stylesheet URL',
        { name: 'bavella', label: 'Bavella', stylesheet: '//evil.example/bavella.css' },
        /invalid `stylesheet`.*root-relative path starting with "\/"/s,
      ],
      [
        'relative stylesheet URL without leading slash',
        { name: 'bavella', label: 'Bavella', stylesheet: 'palettes/bavella.css' },
        /invalid `stylesheet`.*root-relative path starting with "\/"/s,
      ],
      [
        'missing name',
        { label: 'Bavella', stylesheet: '/palettes/bavella.css' },
        /is missing a `name`.*Add a non-empty palette name/s,
      ],
      [
        'hostile name',
        { name: '</script><script>', label: 'Bad', stylesheet: '/palettes/bad.css' },
        /has an invalid `name`.*Use lowercase letters, digits, hyphens or underscores/s,
      ],
      [
        'incomplete swatches',
        { name: 'bavella', label: 'Bavella', stylesheet: '/palettes/bavella.css', swatches: { light: '#fff' } },
        /invalid `swatches`: missing or empty dark, accent, nightAccent, bar/,
      ],
    ])('refuses a custom palette with %s and explains how to fix it', (_, invalidPalette, expectedError) => {
      expect(() => {
        Reflect.apply(createNextSite, undefined, [
          makeCore(),
          {
            appearance: {
              ...THEME_APPEARANCE,
              palettes: [...THEME_APPEARANCE.palettes, invalidPalette],
            },
            mdx: { render: () => null },
          },
        ]);
      }).toThrow(expectedError);
    });

    it('refuses unknown bare palette names, duplicate names, broken ownPalette, and empty label functions', async () => {
      expect(() => {
        Reflect.apply(createNextSite, undefined, [
          makeCore(),
          {
            appearance: {
              ...THEME_APPEARANCE,
              palettes: [...THEME_APPEARANCE.palettes, 'bavella'],
            },
            mdx: { render: () => null },
          },
        ]);
      }).toThrow(/unknown palette "bavella".*pass an object with `name`, `label`, `stylesheet`/);

      expect(() =>
        createNextSite(makeCore(), {
          appearance: {
            ...THEME_APPEARANCE,
            palettes: [
              ...THEME_APPEARANCE.palettes,
              { name: 'maquis', label: 'Duplicate', stylesheet: '/palettes/maquis.css' },
            ],
          },
          mdx: { render: () => null },
        }),
      ).toThrow(/duplicate palette "maquis"/);

      expect(() => {
        Reflect.apply(createNextSite, undefined, [
          makeCore(),
          {
            appearance: {
              layouts: ['maquis', 'scandola'],
              palettes: [{ name: 'bavella', label: 'Bavella', stylesheet: '/palettes/bavella.css' }],
              ownPalette: { maquis: 'bavella', scandola: 'scandola' },
            },
            mdx: { render: () => null },
          },
        ]);
      }).toThrow(/appearance\.ownPalette\.scandola refers to "scandola".*Update `ownPalette\.scandola`/);

      const siteKit = createNextSite(makeCore(), {
        appearance: {
          ...THEME_APPEARANCE,
          palettes: [
            ...THEME_APPEARANCE.palettes,
            { name: 'empty', label: () => '   ', stylesheet: '/palettes/empty.css' },
          ],
        },
        mdx: { render: () => null },
      });

      await expect(siteKit.SiteHeader({ locale: 'en', url: '/docs' })).rejects.toThrow(
        /custom palette "empty" returned an empty `label`/,
      );
    });
  });
});
