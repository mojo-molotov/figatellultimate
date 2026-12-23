// @vitest-environment happy-dom
import { THEME_APPEARANCE } from '@figatellultimate/themes';
import type { UrlAdapter } from '@figatellultimate/facets';
import type { NavigationNode } from '@figatellultimate/site';
import type { PostItem } from '@figatellultimate/site/blog';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { cloneElement, isValidElement, useState, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const address = vi.hoisted(() => ({ pathname: '/archive', search: '' }));

vi.mock('next/navigation.js', () => ({
  usePathname: () => address.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(address.search),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

import {
  BlogListingView,
  blogListingLabelsFrom,
  createNextBlog,
  NextBlogFolderSections,
  NextBlogPosts,
  NextPostFooter,
  NextPostMeta,
  NextPostSeries,
  NextPostSeriesPager,
  NextSeriesPage,
  type BlogListingViewLabels,
} from '../blog.js';
import { createNextSite, NextPostCard, NextUiProvider } from '../index.js';
import { createNextBlogRoutes, createNextSiteCore } from '../routes.js';
import { testCompiler, testTranslator } from './kit-i18n.js';

/** What the messages say, by key; another key is its own text. */
const NAMES: Readonly<Record<string, string>> = {
  'tags.title': 'Tags',
  'tags.about': 'Every subject',
  'ui.listing.total': 'total',
  'taxonomies.tags.guide.label': 'Advice',
  'taxonomies.tags.atlas.label': 'Maps',
};

/** The list of two tags, whose names are in another order than their keys. */
const TAG_LISTS = [
  {
    kind: 'terms',
    collection: 'tags',
    url: '/tags',
    locale: 'en',
    alternates: { en: '/tags' },
    searchable: false,
    llms: true,
    key: '',
    indexed: false,
    title: 'tags.title',
    description: 'tags.about',
    counts: true,
    terms: [
      { term: 'atlas', url: '/tags/atlas', entries: 1, name: 'taxonomies.tags.atlas.label' },
      { term: 'guide', url: '/tags/guide', entries: 1200, name: 'taxonomies.tags.guide.label' },
    ],
  },
] as const;

describe('@figatellultimate/next16/kit: blog', () => {
  afterEach(() => {
    cleanup();
    Object.assign(address, { pathname: '/archive', search: '' });
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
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
    expect(container.querySelector('[data-slot="post-meta"]')?.textContent).toMatch(/Updated \D*5\D*2026/);
    expect(container.querySelector('[data-slot="post-footer"]')?.textContent).toContain('Ada');
  });

  it('serves a blog configured without series nor tag pages, their routes answering 404', async () => {
    const translator = (key: string, values?: Readonly<Record<string, unknown>>): string =>
      values === undefined ? (NAMES[key] ?? key) : `${NAMES[key] ?? key} ${Object.values(values).join(' ')}`;

    const siteCore = createNextSiteCore(
      {
        termLists: TAG_LISTS,
        locales: { list: ['en'], default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [
            { url: '/tags/guide', locale: 'en', kind: 'term', collection: 'tags', key: 'guide', alternates: {} },
          ],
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

    const source = {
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
    } as const;

    const blogRoutes = createNextBlogRoutes(siteCore, source);
    const blog = createNextBlog(siteKit, blogRoutes);

    for (const { Page } of [blog.seriesRoute, blog.tagsRoute, blog.tagListRoute])
      await expect(Page({ params: Promise.resolve({ locale: 'en', url: ['x'] }) })).rejects.toThrow('NEXT_NOT_FOUND');

    expect(blogRoutes.tagListingRoute.generateStaticParams()).toEqual([]);

    // Tag pages an app serves by itself, paginated without an index: refused only where the kit would serve them.
    const page = {
      term: 'guide' as const,
      locale: 'en' as const,
      page: 1,
      pages: 1,
      perPage: 10,
      facets: [],
      entries: [],
      url: '/tags/guide',
      first: '/tags/guide',
      metadata: {},
      alternates: {},
    };

    const own = createNextBlog(
      siteKit,
      createNextBlogRoutes(siteCore, {
        ...source,
        taxonomies: {
          ...source.taxonomies,
          tags: { terms: ['guide'], base: 'tags', findByUrl: () => page, listingIndexes: () => [] },
        },
      }),
    );

    expect(() => own.tagsRoute.generateStaticParams()).toThrow('/tags/guide paginates posts with no listing index');

    // The list of the tags: a route of its own, known to the sitemap and to the LLM artifacts when they are asked.
    const listed = createNextBlog(
      siteKit,
      createNextBlogRoutes(siteCore, {
        ...source,
        taxonomies: { ...source.taxonomies, tags: { terms: ['guide', 'atlas'], termLists: TAG_LISTS } },
      }),
    );

    const params = Promise.resolve({ locale: 'en' });
    const listPage = await listed.tagListRoute.Page({ params });

    if (!isValidElement<{ header: unknown }>(listPage)) throw new Error('The route rendered no page');

    // Its header is a server component of its own, which only Next renders.
    const { container } = render(cloneElement(listPage, { header: null }));
    const list = within(container).getByRole('list', { name: 'Tags' });

    // In the order of their names, not of their keys, each count read in full.
    expect(
      within(list)
        .getAllByRole('link')
        .map((link) => [link.getAttribute('href'), link.textContent]),
    ).toEqual([
      ['/tags/guide', 'Advice total 12001,200'],
      ['/tags/atlas', 'Maps total 11'],
    ]);
    expect(within(container).getByText('Every subject')).toBeTruthy();
    expect(await listed.tagListRoute.generateMetadata({ params })).toMatchObject({
      title: 'Tags · Demo',
      description: 'Every subject',
      robots: 'noindex',
    });
    await expect(listed.tagListRoute.Page({ params: Promise.resolve({ locale: 'fr' }) })).rejects.toThrow(
      'NEXT_NOT_FOUND',
    );

    expect(siteCore.addresses.map(({ url }) => url)).toEqual(['/tags/guide', '/tags']);
    expect(await siteCore.sitemapRoute.GET().text()).not.toContain('/tags<');
    expect(await siteCore.llms.exposedMarkdownOf('/tags')).toBe(
      '# Tags\n\nEvery subject\n\n- [Advice](/tags/guide)\n- [Maps](/tags/atlas)\n',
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

  it('adds the posts of a listing on a phone from the batches its pages use, unless it was opened on a page', async () => {
    const card = (href: string) => ({
      href,
      title: href,
      locale: 'en',
      tags: [],
      authors: [],
      labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
    });

    const keys = ['/blog/1', '/blog/2', '/blog/3'];
    let down = true;

    const cards = Object.fromEntries(keys.map((key) => [key, card(key)]));
    const items = keys.map((url, at) => ({ url, tags: [], authors: at === 1 ? [] : ['ada'], byDate: at, byTitle: at }));

    const fetched = vi.fn<(url: string) => Promise<Response>>((url) =>
      down
        ? Promise.reject(new TypeError('Failed to fetch'))
        : Promise.resolve(
            Response.json(url === '/tag-listing/a' ? { strategy: 'whole', items, cards } : { keys, cards }),
          ),
    );

    vi.stubGlobal('fetch', fetched);
    vi.stubGlobal('matchMedia', (media: string) => ({
      media,
      matches: true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));

    const labels = blogListingLabelsFrom({ t: testTranslator, compile: testCompiler, tags: {}, authors: {} });

    const listing = (page: number) => {
      const key = keys[page - 1] ?? '';

      return (
        <NextUiProvider>
          <NextBlogPosts
            items={[{ url: key, tags: [], authors: [], byDate: 0, byTitle: 0 }]}
            cards={{ [key]: <NextPostCard card={card(key)} /> }}
            locale="en"
            labels={labels}
            paged={{ page, pages: 3, total: 3, perPage: 1, first: '/tags/a', segment: 'page', index: '/tag-listing/a' }}
          />
        </NextUiProvider>
      );
    };

    const titles = () => screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    const more = () => screen.getByRole('button', { name: labels.failure.more });

    Object.assign(address, { pathname: '/tags/a', search: '' });
    const { container, unmount } = render(listing(1));

    expect(titles()).toEqual(['/blog/1']);

    // A batch that fails says so and leaves the list as it is; asked again, it goes on.
    fireEvent.click(more());
    const retry = await screen.findByRole('button', { name: labels.failure.retry });

    expect(titles()).toEqual(['/blog/1']);
    down = false;
    fireEvent.click(retry);
    await waitFor(() => {
      expect(titles()).toEqual(['/blog/1', '/blog/2']);
    });
    fireEvent.click(more());
    await waitFor(() => {
      expect(titles()).toEqual(keys);
    });
    expect(new Set(fetched.mock.calls.map(([url]) => url))).toEqual(new Set(['/tag-listing/a/pages/1']));
    expect(container.querySelector('[data-slot="pagination"]')).toBeNull();
    unmount();

    address.pathname = '/tags/a/page/2';
    const opened = render(listing(2));

    expect(titles()).toEqual(['/blog/2']);
    expect(opened.container.querySelector('[data-slot="pagination"]')).not.toBeNull();
    expect(screen.queryByRole('button', { name: labels.failure.more })).toBeNull();

    // Its own links lead back to the first page: the pagination in use stays, and the keyboard focus with it.
    fireEvent.click(within(screen.getByRole('navigation')).getByRole('link', { name: /1/ }));
    address.pathname = '/tags/a';
    opened.rerender(listing(2));
    await waitFor(() => {
      expect(titles()).toEqual(['/blog/1']);
    });
    expect(document.activeElement?.closest('[data-slot="pagination"]')).not.toBeNull();
    expect(document.activeElement?.getAttribute('aria-current')).toBe('page');
    expect(screen.queryByRole('button', { name: labels.failure.more })).toBeNull();

    // Filtered from there, its address holds no page any more: the list starts over, as when it is opened there.
    Object.assign(address, { pathname: '/tags/a', search: 'authors=ada' });
    opened.rerender(listing(2));
    await waitFor(() => {
      expect(titles()).toEqual(['/blog/3']);
    });
    expect(opened.container.querySelector('[data-slot="pagination"]')).toBeNull();
    fireEvent.click(more());
    await waitFor(() => {
      expect(titles()).toEqual(['/blog/3', '/blog/1']);
    });

    // The filter removed, the pages turned before it are forgotten: this list too starts over.
    address.search = '';
    opened.rerender(listing(2));
    await waitFor(() => {
      expect(titles()).toEqual(['/blog/1']);
    });
    expect(opened.container.querySelector('[data-slot="pagination"]')).toBeNull();
  });

  it('adds the posts of a filtered listing on a phone from a split index, asked again when it or a part of it fails', async () => {
    const keys = ['/blog/1', '/blog/2', '/blog/3', '/blog/4', '/blog/5'];

    const cardOf = (href: string) => ({
      href,
      title: href,
      locale: 'en',
      tags: [],
      authors: [],
      labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
    });

    // Two cards a part. Every post is Ada's but the newest, which is the page's own before it is filtered.
    const partOf = (part: number) => ({
      cards: Object.fromEntries(keys.slice(part * 2, part * 2 + 2).map((key) => [key, cardOf(key)])),
    });

    const index = {
      strategy: 'split',
      base: '/blog/',
      chunk: 2,
      terms: { tags: [], authors: ['ada'] },
      items: keys.map((_, at) => [String(at + 1), [], at === 4 ? [] : [0], at, at]),
    };

    const answers: Record<string, unknown> = { '/split/cards/0': partOf(0) };

    const fetched = vi.fn<(url: string) => Promise<Response>>((url) =>
      url in answers ? Promise.resolve(Response.json(answers[url])) : Promise.reject(new TypeError('Failed to fetch')),
    );

    vi.stubGlobal('fetch', fetched);
    vi.stubGlobal('matchMedia', (media: string) => ({
      media,
      matches: true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));

    const labels = blogListingLabelsFrom({ t: testTranslator, compile: testCompiler, tags: {}, authors: {} });
    const titles = () => screen.queryAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    const more = () => screen.getByRole('button', { name: labels.failure.more });
    const asked = (part: number) => fetched.mock.calls.some(([url]) => url === `/split/cards/${String(part)}`);

    Object.assign(address, { pathname: '/tags/a', search: 'authors=ada' });
    render(
      <NextUiProvider>
        <NextBlogPosts
          items={[{ url: '/blog/5', tags: [], authors: [], byDate: 4, byTitle: 4 }]}
          cards={{ '/blog/5': <NextPostCard card={cardOf('/blog/5')} /> }}
          locale="en"
          labels={labels}
          paged={{ page: 1, pages: 5, total: 5, perPage: 1, first: '/tags/a', segment: 'page', index: '/split' }}
        />
      </NextUiProvider>,
    );

    // The index first, then the part its first page needs: each failure has its own way back.
    const retry = () => screen.findByRole('button', { name: labels.failure.retry });
    const failure = await retry();

    expect(asked(1)).toBe(false);
    answers['/split'] = index;
    fireEvent.click(failure);
    await waitFor(() => {
      expect(asked(1)).toBe(true);
    });
    const partFailure = await retry();

    expect(titles()).toEqual([]);
    answers['/split/cards/1'] = partOf(1);
    fireEvent.click(partFailure);
    await waitFor(() => {
      expect(titles()).toEqual(['/blog/4']);
    });
    expect(screen.queryByRole('button', { name: labels.failure.retry })).toBeNull();

    fireEvent.click(more());
    await waitFor(() => {
      expect(titles()).toEqual(['/blog/4', '/blog/3']);
    });
    // The posts left are in the first part, read only once they are wanted.
    expect(asked(0)).toBe(false);
    fireEvent.click(more());
    await waitFor(() => {
      expect(titles()).toEqual(['/blog/4', '/blog/3', '/blog/2']);
    });
  });

  it('filters and paginates BlogListingView through a stateful UrlAdapter', () => {
    const items: readonly PostItem[] = [
      { url: '/blog/ts-1', tags: ['ts'], authors: ['ada'], byDate: 0, byTitle: 0 },
      { url: '/blog/css-1', tags: ['css'], authors: ['ada'], byDate: 1, byTitle: 1 },
      { url: '/blog/ts-2', tags: ['ts'], authors: ['grace'], byDate: 2, byTitle: 2 },
    ];

    const labels: BlogListingViewLabels = {
      total: (count) => `${String(count)} posts`,
      sort: {
        trigger: 'Sort',
        sort: (sort) => sort,
      },
      options: {
        trigger: (selected) => `Filters (${String(selected)})`,
        content: 'Filters',
      },
      facets: {
        tags: {
          trigger: (selected) => `Tags (${String(selected)})`,
          filter: 'Search tags',
          list: 'Tags',
          empty: 'No tags',
          term: (term) => term,
          clear: 'Clear tags',
          unavailable: 'Unavailable',
        },
        authors: {
          trigger: (selected) => `Authors (${String(selected)})`,
          filter: 'Search authors',
          list: 'Authors',
          empty: 'No authors',
          term: (term) => term,
          clear: 'Clear authors',
          unavailable: 'Unavailable',
        },
      },
      reset: 'Reset filters',
      failure: { unavailable: 'Failed', retry: 'Retry', more: 'More' },
      pageSelect: {
        trigger: 'Page',
        current: (page, pages) => `Page ${String(page)} of ${String(pages)}`,
        page: (page) => `Page ${String(page)}`,
      },
      pagination: {
        nav: 'Pagination',
        previous: 'Previous',
        next: 'Next',
        page: (page) => `Page ${String(page)}`,
        current: (page, pages) => `Page ${String(page)} of ${String(pages)}`,
        more: (pages) => `Pages ${pages.join(', ')}`,
      },
    };

    function Harness() {
      const [search, setSearch] = useState('');

      const url: UrlAdapter = {
        search,
        navigate: (next) => {
          setSearch(next);
        },
      };

      return (
        <div>
          <button
            type="button"
            onClick={() => {
              setSearch('?tags=ts');
            }}
          >
            Filter TS
          </button>
          <BlogListingView
            items={items}
            url={url}
            locale="en"
            dir="ltr"
            defaultPerPage={2}
            labels={labels}
            renderCard={(key) => <article key={key}>{key}</article>}
          />
        </div>
      );
    }

    render(<Harness />);

    // Default sort is `date-desc`: byDate 2 and 1 appear on page 1; byDate 0 is on page 2.
    expect(screen.getByText('3 posts')).toBeTruthy();
    expect(screen.getByText('/blog/ts-2')).toBeTruthy();
    expect(screen.getByText('/blog/css-1')).toBeTruthy();
    expect(screen.queryByText('/blog/ts-1')).toBeNull();

    fireEvent.click(screen.getByRole('link', { name: 'Page 2' }));
    expect(screen.getByText('/blog/ts-1')).toBeTruthy();
    expect(screen.queryByText('/blog/ts-2')).toBeNull();

    // Filtering by tag narrows the list to both TS posts and resets to page 1.
    fireEvent.click(screen.getByRole('button', { name: 'Filter TS' }));

    expect(screen.getByText('2 posts')).toBeTruthy();
    expect(screen.getByText('/blog/ts-2')).toBeTruthy();
    expect(screen.getByText('/blog/ts-1')).toBeTruthy();
    expect(screen.queryByText('/blog/css-1')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Filters (1)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getByText('3 posts')).toBeTruthy();
  });

  it('builds RSS feed, oEmbed, and listing static routes in createNextBlogRoutes', async () => {
    const post = {
      url: '/blog/guides/ts-intro',
      locale: 'en' as const,
      alternates: { en: '/blog/guides/ts-intro' },
      segments: { category: 'guides' },
      terms: { tags: ['ts'] as const, authors: ['grace', 'ada'] as const, series: [] as const },
      reading: { minutes: 3 },
      data: { title: 'TypeScript Intro', description: 'Learn TS', date: '2026-05-01' },
      related: [] as const,
    };

    const siteCore = createNextSiteCore(
      {
        locales: { list: ['en'] as const, default: 'en', info: { en: { label: 'English', dir: 'ltr' } } },
        urls: {
          mounted: [
            {
              kind: 'entry' as const,
              url: post.url,
              locale: 'en' as const,
              collection: 'blog' as const,
              key: 'guides/ts-intro',
              alternates: post.alternates,
              indexed: true,
              llms: false,
            },
          ],
          findByUrl: () => Promise.resolve(undefined),
          pageAt: () => Promise.resolve(undefined),
          routeParamsOf: () => [],
          segmentsOf: (url) => url.split('/').filter(Boolean),
          urlOf: (_locale, segments = []) => `/${segments.join('/')}`,
          metadataFields: { blog: { title: 'title', description: 'description', publishedTime: 'date' } },
          pageSegment: 'page',
        },
        navigationOf: (): readonly NavigationNode<'guides'>[] => [],
      },
      {
        site: { name: 'Demo', origin: 'https://example.com', defaultLocale: 'en' },
        i18n: {
          getTranslations: () =>
            Promise.resolve((key: string): string => {
              const map: Record<string, string> = {
                'ui.feed.title': 'Demo Blog',
                'ui.feed.description': 'Latest posts',
                'taxonomies.tags.ts.label': 'TypeScript',
                'taxonomies.authors.ada.name': 'Ada Lovelace',
                'taxonomies.authors.ada.bio': 'Pioneer',
                'taxonomies.authors.grace.name': 'Grace Hopper',
              };

              return map[key] ?? key;
            }),
          getLocale: () => Promise.resolve('en'),
          compileFor: () => Promise.resolve(testCompiler),
        },
        toMarkdown: (body) => body,
      },
    );

    // The blog's root lists folders, paginated: its posts are reached through an address that filters them.
    const root = {
      url: '/blog',
      locale: 'en' as const,
      segments: {},
      level: null,
      label: null,
      metadata: {},
      alternates: { en: '/blog' },
      subfolders: [
        {
          segments: { category: 'guides' },
          level: 'category',
          label: 'guides' as const,
          messages: {},
          url: '/blog/guides',
          total: 1,
          latest: [{ url: post.url }],
        },
      ],
      entries: [],
      facets: [],
      page: 1,
      pages: 1,
      first: '/blog',
      perPage: 4,
      batches: '/listing',
    };

    const routesOf = (folders: readonly (typeof root)[], listings: readonly (typeof root)[]) =>
      createNextBlogRoutes(siteCore, {
        collection: 'blog',
        base: 'blog',
        index: [
          {
            url: post.url,
            locale: 'en',
            alternates: post.alternates,
            reserved: false,
            segments: post.segments,
            terms: post.terms,
            load: () => Promise.resolve({ data: post.data }),
          },
        ],
        findByUrl: (url) => Promise.resolve(url === post.url ? post : undefined),
        findFolderByUrl: (url) => (url === root.url ? root : undefined),
        listingIndexes: () => listings,
        folderBatches: () => folders,
        taxonomies: {
          tags: { terms: ['ts'] as const },
          authors: {
            base: 'blog',
            terms: ['ada', 'grace'] as const,
            data: { ada: { avatar: '/ada.png' }, grace: { avatar: '/grace.png' } },
            findByUrl: () => undefined,
            termUrl: (term) => `/authors/${term}`,
            listingIndexes: () => [],
          },
          series: {
            base: 'blog',
            terms: [] as const,
            findByUrl: () => undefined,
            termUrl: () => undefined,
          },
        },
      });

    const blogRoutes = routesOf([root], []);

    expect(blogRoutes.feedRoute.generateStaticParams()).toEqual([{ locale: 'en' }]);

    const feedRes = await blogRoutes.feedRoute.GET(new Request('https://example.com/en/feed.xml'), {
      params: Promise.resolve({ locale: 'en' }),
    });

    const feedXml = await feedRes.text();

    expect(feedRes.status).toBe(200);
    expect(feedXml).toContain('<title>TypeScript Intro</title>');
    expect(feedXml).toContain('Ada Lovelace');

    expect(blogRoutes.jsonFeedRoute.generateStaticParams()).toEqual([{ locale: 'en' }]);

    const jsonFeedRes = await blogRoutes.jsonFeedRoute.GET(new Request('https://example.com/en/feed.json'), {
      params: Promise.resolve({ locale: 'en' }),
    });

    expect(jsonFeedRes.status).toBe(200);
    expect(jsonFeedRes.headers.get('content-type')).toBe('application/feed+json; charset=utf-8');

    const jsonFeed: unknown = await jsonFeedRes.json();

    expect(jsonFeed).toMatchObject({
      version: 'https://jsonfeed.org/version/1.1',
      language: 'en',
      items: [
        expect.objectContaining({
          title: 'TypeScript Intro',
          authors: [{ name: 'Grace Hopper' }, { name: 'Ada Lovelace' }],
        }),
      ],
    });

    expect(blogRoutes.oembedRoute.generateStaticParams()).toEqual([
      { locale: 'en', url: ['blog', 'guides', 'ts-intro'] },
    ]);

    const oembedRes = await blogRoutes.oembedRoute.GET(
      new Request('https://example.com/en/oembed/blog/guides/ts-intro'),
      {
        params: Promise.resolve({ locale: 'en', url: ['blog', 'guides', 'ts-intro'] }),
      },
    );

    const oembedJson: unknown = await oembedRes.json();

    expect(oembedRes.status).toBe(200);
    expect(oembedJson).toMatchObject({
      title: 'TypeScript Intro',
      author_name: 'Grace Hopper and Ada Lovelace',
      author_url: 'https://example.com/blog?authors=ada&authors=grace',
    });

    // A blog without folders: its root lists the posts itself, and filters them as well.
    const flat = await routesOf([], [{ ...root, subfolders: [] }]).oembedRoute.GET(
      new Request('https://example.com/en/oembed/blog/guides/ts-intro'),
      { params: Promise.resolve({ locale: 'en', url: ['blog', 'guides', 'ts-intro'] }) },
    );

    expect(await flat.json()).toHaveProperty('author_url', 'https://example.com/blog?authors=ada&authors=grace');

    // The root's index holds the posts, beside its folders' batches.
    expect(blogRoutes.rootListingOf(root)?.facets).toEqual(['tags', 'authors']);
    // Its own page size counts folders, never the posts of its filtered list.
    expect(blogRoutes.rootListingOf(root)?.perPage).not.toBe(root.perPage);
    expect(blogRoutes.blogListingRoute.generateStaticParams()).toEqual([
      { locale: 'en', folder: [] },
      { locale: 'en', folder: ['pages', '1'] },
    ]);

    const served = async (folder?: readonly string[]): Promise<unknown> => {
      const response = await blogRoutes.blogListingRoute.GET(new Request('https://example.com/listing'), {
        params: Promise.resolve({ locale: 'en', folder }),
      });

      return response.json();
    };

    expect(await served()).toMatchObject({ items: [{ url: post.url, authors: ['grace', 'ada'] }] });
    expect(await served(['pages', '1'])).toHaveProperty('sections');
  });

  it('shows the blog root as its folders, or as its posts when the address filters them, on a phone too', async () => {
    const card = (href: string, title: string) => ({
      href,
      title,
      locale: 'en',
      tags: [],
      authors: [],
      labels: { tags: 'Tags', authors: 'Authors', more: 'More' },
    });

    const fetched = vi.fn<(url: string) => Promise<Response>>(() =>
      Promise.resolve(
        Response.json({
          strategy: 'whole',
          items: [
            { url: '/blog/a/one', tags: [], authors: ['ada'], byDate: 0, byTitle: 0 },
            { url: '/blog/a/two', tags: [], authors: ['ada'], byDate: 1, byTitle: 1 },
            { url: '/blog/b/three', tags: [], authors: ['grace'], byDate: 2, byTitle: 2 },
          ],
          cards: {
            '/blog/a/one': card('/blog/a/one', 'One'),
            '/blog/a/two': card('/blog/a/two', 'Two'),
            '/blog/b/three': card('/blog/b/three', 'Three'),
          },
        }),
      ),
    );

    vi.stubGlobal('fetch', fetched);
    // A phone: every media query matches.
    vi.stubGlobal('matchMedia', (media: string) => ({
      media,
      matches: true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));

    const labels = blogListingLabelsFrom({ t: testTranslator, compile: testCompiler, tags: {}, authors: {} });
    const paged = { page: 1, perPage: 1, first: '/blog', segment: 'page' };

    const root = () => (
      <NextUiProvider>
        <NextBlogFolderSections
          level={null}
          title="Blog"
          keys={['a']}
          sections={{ a: { title: 'Folder A', description: 'What A holds.', href: '/blog/a', posts: [] } }}
          paged={{ ...paged, pages: 1, total: 1 }}
          locale="en"
          labels={labels.pagination}
          failureLabels={labels.failure}
          cardLabels={{ tags: 'Tags', authors: 'Authors', more: 'More' }}
          filtered={{ paged: { ...paged, pages: 3, total: 3, index: '/listing' }, facets: ['authors'], labels }}
        />
      </NextUiProvider>
    );

    const slotOf = (slot: string): Element => {
      const found = document.querySelector(`[data-slot="${slot}"]`);

      if (found === null) throw new Error(`No ${slot} yet.`);

      return found;
    };

    // A parameter of someone else's: the folders, shown again after the script hid them, and nothing loaded.
    Object.assign(address, { pathname: '/blog', search: 'utm_source=feed' });
    document.documentElement.dataset['filteredListing'] = 'loading';
    const { container, rerender } = render(root());

    expect(screen.getByRole('heading', { name: 'Folder A' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Folder A' }).getAttribute('href')).toBe('/blog/a');
    expect(screen.getByText('What A holds.')).toBeTruthy();
    expect(document.documentElement.dataset['filteredListing']).toBeUndefined();
    expect(fetched).not.toHaveBeenCalled();

    address.search = 'authors=ada';
    rerender(root());
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Two' })).toBeTruthy();
    });
    expect(fetched.mock.calls.map(([url]) => url)).toEqual(['/listing']);
    expect(screen.queryByRole('heading', { name: 'Folder A' })).toBeNull();
    // One post a page, the newest first: the next one is added below, from the index at hand, the filter kept.
    const titles = () => screen.queryAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);

    expect(titles()).toEqual(['Two']);
    expect(container.querySelector('[data-slot="pagination"]')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: labels.failure.more }));
    await waitFor(() => {
      expect(titles()).toEqual(['Two', 'One']);
    });
    expect(screen.queryByRole('button', { name: labels.failure.more })).toBeNull();
    expect(fetched).toHaveBeenCalledOnce();

    // Another selection starts over; an address with a page in it keeps its pagination, on that page.
    address.search = 'authors=grace';
    rerender(root());
    await waitFor(() => {
      expect(titles()).toEqual(['Three']);
    });
    address.search = 'authors=ada&page=2';
    rerender(root());
    await waitFor(() => {
      expect(titles()).toEqual(['One']);
    });
    expect(container.querySelector('[data-slot="pagination"]')).not.toBeNull();
    address.search = 'authors=ada';
    rerender(root());
    await waitFor(() => {
      expect(titles()).toEqual(['Two']);
    });

    // The last filter unticked on a post that is the second of all: the root, never the folders' second page.
    const written = vi.spyOn(window.history, 'replaceState');

    for (const slot of ['facet-options-trigger', 'facet-options-item'])
      fireEvent.click(await waitFor(() => slotOf(slot)));

    expect(written.mock.calls.map(([, , to]) => to)).toEqual(['/blog']);
    written.mockRestore();

    // Terms no post has, or the default sort: nothing is selected, so the folders, never a list of every post.
    for (const search of ['authors=gone', 'sort=date-desc']) {
      address.search = search;
      rerender(root());
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: 'Folder A' })).toBeTruthy();
      });
      expect(screen.queryByRole('heading', { name: 'Three' })).toBeNull();
      address.search = 'authors=ada';
      rerender(root());
      expect(screen.queryByRole('heading', { name: 'Folder A' })).toBeNull();
    }

    // Focused where the page is: Back and Forward come here too, the place they restore kept.
    const focused = vi.spyOn(HTMLElement.prototype, 'focus');

    address.search = '';
    rerender(root());
    expect(screen.getByRole('heading', { name: 'Folder A' })).toBeTruthy();
    expect(focused.mock.calls).toEqual([[{ preventScroll: true }]]);
    focused.mockRestore();
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1, name: 'Blog' }));
  });
});
