// @vitest-environment happy-dom
import { THEME_APPEARANCE } from '@figatellultimate/themes';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { isValidElement, Suspense, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CodeGroupProps } from '@figatellultimate/ui';

vi.mock('next/navigation.js', () => ({
  usePathname: () => '/archive',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

import {
  createNextBlog,
  NextPostFooter,
  NextPostMeta,
  NextPostSeries,
  NextPostSeriesPager,
  NextSeriesPage,
  paginationLabelsFrom,
} from '../blog.js';
import {
  createNextSite,
  NextEntryPage,
  NextErrorPage,
  NextPostCard,
  NextSiteFooter,
  NextSiteShell,
  NextUiProvider,
} from '../index.js';
import { createNextMdxComponents } from '../mdx.js';
import {
  createNextArchiveBatches,
  createNextBlogRoutes,
  createNextSectionBatches,
  createNextSiteCore,
} from '../routes.js';
import { createNextSections, NextArchivePages } from '../sections.js';
import { loadSectionBatch } from '../section-batch-loader.js';

async function renderCodeGroup(element: ReactNode): Promise<ReactNode> {
  const isServerComponent = (type: unknown): type is (props: CodeGroupProps) => Promise<ReactNode> =>
    typeof type === 'function';

  return isValidElement<CodeGroupProps>(element) && isServerComponent(element.type)
    ? await element.type(element.props)
    : element;
}

describe('@figatellultimate/next16/kit', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const testTranslator = (key: string): string => key;

  const testCompiler = <K extends string>(key: K): { readonly key: K; readonly message: string } => ({
    key,
    message: '',
  });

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
          mounted: [{ url: '/docs', locale: 'en', collection: 'pages', key: 'docs', alternates: {} }],
          findByUrl: (url): Promise<Found | undefined> => Promise.resolve(url === '/docs' ? entry : undefined),
          pageAt: (): Promise<Found | undefined> => Promise.resolve(entry),
          routeParamsOf: (base) => (base === 'lp' ? [{ locale: 'en', url: ['launch'] }] : [{ locale: 'en', url: [] }]),
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: { pages: { title: 'title' } },
          pageSegment: 'page',
        },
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
        ],
      },
      { segments: ['archive'], batchSize: 2 },
    );

    const sections = createNextSections(siteKit, sectionBatches, { base: '', archive: archiveBatches });

    expect(siteKit.generateLocaleStaticParams()).toEqual([{ locale: 'en' }]);
    expect(siteCore.isEntry(entry)).toBe(true);
    expect(siteCore.isEntry({ kind: 'folder' })).toBe(false);
    expect(siteCore.robots().sitemap).toBe('https://example.com/sitemap.xml');
    expect(siteCore.sitemap()).toHaveLength(1);
    expect(siteKit.entryRoute('lp').generateStaticParams()).toEqual([{ locale: 'en', url: ['launch'] }]);
    expect(sectionBatches.batches.batchUrl('en', '/docs', 1)).toBe('/section-batches/docs/1');
    expect(sectionBatches.sectionBatchesRoute.generateStaticParams()).toEqual([
      { locale: 'en', slug: ['docs', '0'] },
      { locale: 'en', slug: ['docs', '1'] },
    ]);
    expect(archiveBatches.pageUrlOf('en')).toBe('/archive');
    expect(archiveBatches.batchCountOf('en')).toBe(2);
    expect(archiveBatches.batchUrl('en', 1)).toBe('/archive-batches/1');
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

  describe('heading links', () => {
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

    const kitWith = (headingLinks?: readonly (2 | 3 | 4)[] | false) =>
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
          search: { collections: () => ({ pages: 'Pages' }) },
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
      const { Body } = kitWith(headingLinks);

      expect(linksIn(<Body code="code" />)).toEqual(expected);
    });
  });

  it('serves a blog configured without series, its series route prerendering nothing and answering 404', () => {
    const translator = (key: string): string => key;

    const siteCore = createNextSiteCore(
      {
        locales: { list: ['en'], default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [],
          findByUrl: () => Promise.resolve(undefined),
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: () => [],
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: { blog: { title: 'title' } },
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
      search: { collections: () => ({ blog: 'Blog' }) },
    });

    const blogRoutes = createNextBlogRoutes(siteCore, {
      collection: 'blog',
      base: 'blog',
      index: [],
      findByUrl: () => Promise.resolve(undefined),
      findFolderByUrl: () => undefined,
      listingIndexes: () => [],
      folderBatches: () => [],
      taxonomies: {
        tags: { terms: ['guide'] },
        authors: {
          base: 'authors',
          terms: ['igor'],
          data: { igor: { avatar: '/igor.jpeg' } },
          findByUrl: () => undefined,
          termUrl: () => undefined,
          listingIndexes: () => [],
        },
      },
    });

    const blog = createNextBlog(siteKit, blogRoutes);

    expect(blog.seriesRoute.generateStaticParams()).toEqual([]);
    expect(() => blog.seriesRoute.Page({ params: Promise.resolve({ locale: 'en', url: ['x'] }) })).toThrow(
      'NEXT_NOT_FOUND',
    );
  });

  function blogWithSeries() {
    const post = {
      url: '/blog/news/launch',
      locale: 'en' as const,
      terms: { tags: [], authors: [], series: ['releases'] as const },
      reading: { minutes: 3 },
      data: {
        headline: 'Launch',
        publishedAt: '2026-05-01',
        revisedAt: '2026-05-03',
        title: 'Conventional title',
        date: '1999-01-01',
        updated: '1999-01-02',
      },
      related: ['/blog/news/update', '/docs/setup', '/gone'],
    };

    const next: typeof post = {
      ...post,
      url: '/blog/news/update',
      data: {
        headline: 'Update',
        publishedAt: '2026-05-02',
        revisedAt: '2026-05-04',
        title: 'Other conventional title',
        date: '1999-01-01',
        updated: '1999-01-02',
      },
    };

    const posts = new Map([post, next].map((item) => [item.url, item]));

    const entryOf = (item: typeof post) => ({
      kind: 'entry' as const,
      collection: 'blog' as const,
      entry: {
        url: item.url,
        locale: item.locale,
        alternates: {},
        data: { ...item.data, headings: [] },
        body: '',
      },
    });

    const setup = {
      kind: 'entry' as const,
      collection: 'pages' as const,
      entry: {
        url: '/docs/setup',
        locale: post.locale,
        alternates: {},
        data: { label: 'Setup', headings: [] },
        body: '',
      },
    };

    const series = {
      url: '/series/releases',
      locale: post.locale,
      term: 'releases' as const,
      alternates: {},
      entries: [post, next].map((item) => ({ item })),
      page: 1,
      pages: 1,
      first: '/series/releases',
    };

    const siteCore = createNextSiteCore(
      {
        locales: { list: ['en'], default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [],
          findByUrl: (url) => {
            const item = posts.get(url);

            return Promise.resolve(item === undefined ? (url === setup.entry.url ? setup : undefined) : entryOf(item));
          },
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: () => [],
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: {
            blog: { title: 'headline', publishedTime: 'publishedAt', modifiedTime: 'revisedAt' },
            pages: { title: 'label' },
          },
          pageSegment: 'page',
        },
        navigationOf: () => [],
      },
      {
        site: { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' },
        i18n: {
          getTranslations: () => Promise.resolve(testTranslator),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(<K extends string>(key: K) => ({ key, message: '' })),
        },
        toMarkdown: (body) => body,
      },
    );

    const siteKit = createNextSite(siteCore, {
      appearance: { ...THEME_APPEARANCE, stylesheetBase: '/themes/' },
      mdx: { render: () => <p>Rendered</p> },
      search: { collections: () => ({ blog: 'Blog' }) },
    });

    const blogRoutes = createNextBlogRoutes(siteCore, {
      collection: 'blog',
      base: 'blog',
      index: [],
      findByUrl: (url) => Promise.resolve(posts.get(url)),
      findFolderByUrl: () => undefined,
      listingIndexes: () => [],
      folderBatches: () => [],
      taxonomies: {
        tags: { terms: [] },
        authors: {
          base: 'authors',
          terms: [],
          data: {},
          findByUrl: () => undefined,
          termUrl: () => undefined,
          listingIndexes: () => [],
        },
        series: {
          base: 'series',
          terms: ['releases'],
          findByUrl: (url) => (url === series.url ? series : undefined),
          termUrl: () => series.url,
        },
      },
    });

    const blog = createNextBlog(siteKit, blogRoutes);

    return { blog, blogRoutes, post, next };
  }

  it('uses the configured editorial fields in oEmbed instead of conventional frontmatter names', async () => {
    const { blogRoutes } = blogWithSeries();

    const response = await blogRoutes.oembedRoute.GET(new Request('https://example.com/en/oembed/blog/news/launch'), {
      params: Promise.resolve({ locale: 'en', url: ['blog', 'news', 'launch'] }),
    });

    const json: unknown = await response.json();

    expect(response.status).toBe(200);
    expect(json).toMatchObject({ title: 'Launch' });
  });

  it("builds an app's own page at a post's URL as the blog route does, its children added, any other locale a 404", async () => {
    const { blog, post } = blogWithSeries();
    const own = blog.own(() => Promise.resolve(post), <i data-testid="castagna" />);
    const props = { params: Promise.resolve({ locale: 'en' }) };
    const page = await own.Page(props);

    type EntryPageProps = {
      readonly found: { readonly entry: { readonly url: string } };
      readonly footer: ReactNode;
      readonly meta: ReactNode;
    };
    expect(isValidElement<EntryPageProps>(page)).toBe(true);

    if (isValidElement<EntryPageProps>(page)) {
      expect(page.props.found.entry.url).toBe('/blog/news/launch');
      expect(page.props.meta).toMatchObject({ props: { date: '2026-05-01', updated: '2026-05-03' } });
      render(page.props.footer);
      expect(screen.getByTestId('castagna')).toBeTruthy();
      // Another collection's entry is a link by its own title field; a URL no page has is left out.
      expect(screen.getByRole('link', { name: 'Update' }).getAttribute('href')).toBe('/blog/news/update');
      expect(screen.getByRole('link', { name: 'Setup' }).getAttribute('href')).toBe('/docs/setup');
      expect(screen.queryByRole('link', { name: '/gone' })).toBeNull();
    }

    expect((await own.generateMetadata(props)).title).toBe('Launch · Demo');
    await expect(own.Page({ params: Promise.resolve({ locale: 'xx' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    await expect(blog.own(() => Promise.resolve({ ...post, url: '/blog/news/gone' })).Page(props)).rejects.toThrow(
      'NEXT_NOT_FOUND',
    );
  });

  it('resets the native series disclosure on a different post while preserving it on the same post', async () => {
    const { blog, post, next } = blogWithSeries();
    const props = { params: Promise.resolve({ locale: 'en' }) };

    const introOf = async (item: typeof post): Promise<ReactNode> => {
      const page = await blog.own(() => Promise.resolve(item)).Page(props);

      if (!isValidElement<{ readonly intro: ReactNode }>(page)) throw new Error('Expected a blog entry page');

      return page.props.intro;
    };

    const { container, rerender } = render(await introOf(post));
    const details = container.querySelector('details');

    if (details === null) throw new Error('Expected a series disclosure');

    expect(details.open).toBe(false);
    details.open = true;
    rerender(await introOf(post));
    expect(container.querySelector('details')?.open).toBe(true);

    rerender(await introOf(next));
    expect(container.querySelector('[data-slot="series-current"]')?.textContent).toBe('Update');
    expect(container.querySelector('details')?.open).toBe(false);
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

  it('renders NextErrorPage using server-provided labels and homeUrl from NextUiProvider', () => {
    let retried = false;

    render(
      <NextUiProvider
        error={{
          homeUrl: '/en',
          labels: {
            title: 'Something went wrong',
            text: 'This page could not be rendered right now.',
            retry: 'Try again',
            home: 'Back to the home page',
          },
        }}
      >
        <NextErrorPage
          error={new Error('boom')}
          reset={() => {
            retried = true;
          }}
        />
      </NextUiProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Something went wrong' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to the home page' }).getAttribute('href')).toBe('/en');
    screen.getByRole('button', { name: 'Try again' }).click();
    expect(retried).toBe(true);
  });

  it('hands the caught error on unchanged when no labels reach NextErrorPage, never another one', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const caught = new Error('«la page a échoué»');
    let thrown: unknown;

    try {
      render(<NextErrorPage error={caught} reset={() => undefined} />);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBe(caught);
    spy.mockRestore();
  });

  it('renders multi-batch NextArchivePages with Show all / Paginate toggle merging shared years', async () => {
    const batch1 = [{ year: 2026, url: '/blog/b', title: 'B', date: '2026-04-01', formattedDate: 'April 1' }];

    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(JSON.stringify(batch1), { status: 200 }))),
    );

    const { container } = render(
      <NextUiProvider>
        <NextArchivePages
          batches={[[{ year: 2026, url: '/blog/a', title: 'A', date: '2026-05-01', formattedDate: 'May 1' }], batch1]}
          url="/archive"
          pageSegment="page"
          batchSize={1}
          batchUrl={(i) => `/archive-batches/multi-${String(i)}`}
          locale="en"
          paginationLabels={paginationLabelsFrom({ t: testTranslator, compile: testCompiler })}
          batchLabels={{ unavailable: 'Unavailable', retry: 'Retry', more: 'More' }}
          toggleLabels={{ showAll: 'Show all', paginate: 'Paginate' }}
        />
      </NextUiProvider>,
    );

    expect(screen.getByRole('link', { name: 'A' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'B' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(await screen.findByRole('link', { name: 'B' })).toBeTruthy();
    // Both 2026 entries merge under a single year heading.
    expect(container.querySelectorAll('[data-slot="archive-year"]')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Paginate' }));
    expect(screen.queryByRole('link', { name: 'B' })).toBeNull();
  });

  it('evicts rejected archive batch promises so subsequent calls can retry', async () => {
    let fail = true;

    const siteCore = createNextSiteCore(
      {
        locales: { list: ['en'] as const, default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [],
          findByUrl: () => Promise.resolve(undefined),
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: () => [],
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: { blog: { title: 'title', publishedTime: 'date' } },
          pageSegment: 'page',
        },
        navigationOf: () => [],
      },
      {
        site: { name: 'Test', origin: 'https://example.com', defaultLocale: 'en' },
        i18n: {
          getTranslations: () => Promise.resolve(testTranslator),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(testCompiler),
        },
        toMarkdown: (body) => body,
      },
    );

    const archive = createNextArchiveBatches(
      siteCore,
      {
        collection: 'blog',
        index: [
          {
            url: '/blog/a',
            locale: 'en',
            reserved: false,
            load: () =>
              fail
                ? Promise.reject(new Error('transient'))
                : Promise.resolve({ data: { title: 'A', date: '2026-05-01' } }),
          },
        ],
      },
      { segments: ['archive'], batchSize: 10 },
    );

    await expect(archive.batchesOf('en')).rejects.toThrow('transient');
    fail = false;
    const loaded = await archive.batchesOf('en');

    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.[0]?.title).toBe('A');
  });
});
