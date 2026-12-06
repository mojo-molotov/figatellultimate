import { describe, expect, it, vi } from 'vitest';

const { notFoundMock } = vi.hoisted(() => ({
  notFoundMock: vi.fn((): never => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('next/navigation.js', () => ({ notFound: notFoundMock }));

import { toNextPageMetadata } from '../index.js';
import { contentPage, sectionPage } from '../pages.js';

const site = { origin: 'https://example.dev', name: 'Example', defaultLocale: 'fr' };

describe('toNextPageMetadata', () => {
  it('translates metadata.description and maps folder/term page metadata', () => {
    const meta = toNextPageMetadata(
      {
        url: '/authors/ada',
        locale: 'fr',
        alternates: { fr: '/authors/ada' },
        metadata: { description: 'taxonomies.authors.ada.bio' },
      },
      { title: 'Ada', image: '/ada.png', translate: (key) => `translated:${key}` },
      site,
    );

    expect(meta.title).toBe('Ada · Example');
    expect(meta.description).toBe('translated:taxonomies.authors.ada.bio');
  });
});

describe('contentPage', () => {
  it('wires generateStaticParams, generateMetadata, rendering and notFound', async () => {
    const route = contentPage({
      base: 'lp',
      routeParamsOf: () => [{ locale: 'fr', url: ['launch'] }],
      pageAt: (params) =>
        params.then(({ url = [] }) => (url[0] === 'launch' ? { kind: 'entry' as const, title: 'Launch' } : undefined)),
      match: (found) => found,
      metadata: (found) => ({ title: found.title }),
      render: (found) => found.title,
    });

    expect(route.generateStaticParams()).toEqual([{ locale: 'fr', url: ['launch'] }]);
    expect(await route.generateMetadata({ params: Promise.resolve({ locale: 'fr', url: ['launch'] }) })).toEqual({
      title: 'Launch',
    });
    expect(await route.generateMetadata({ params: Promise.resolve({ locale: 'fr', url: ['missing'] }) })).toEqual({});
    expect(await route.Page({ params: Promise.resolve({ locale: 'fr', url: ['launch'] }) })).toBe('Launch');
    await expect(route.Page({ params: Promise.resolve({ locale: 'fr', url: ['missing'] }) })).rejects.toThrow(
      'NEXT_NOT_FOUND',
    );
  });
});

describe('sectionPage', () => {
  it('resolves page 1 and /page/2+ slices with paginated metadata', async () => {
    const docsEntry = {
      kind: 'entry' as const,
      collection: 'pages' as const,
      entry: {
        url: '/docs',
        locale: 'fr' as const,
        alternates: { fr: '/docs' },
        data: { title: 'Docs', description: 'Guide' },
      },
    };
    const route = sectionPage({
      base: '',
      locales: ['fr'] as const,
      routeParamsOf: () => [{ locale: 'fr', url: ['docs'] }],
      pageAt: async (params): Promise<typeof docsEntry | undefined> =>
        (await params).url?.join('/') === 'docs' ? docsEntry : undefined,
      matchEntry: (found) => found,
      navigationOf: () => [
        {
          kind: 'section',
          label: 'docs',
          url: '/docs',
          children: Array.from({ length: 6 }, (_, i) => ({
            kind: 'entry' as const,
            key: `docs/p${String(i)}`,
            title: `P${String(i)}`,
            url: `/docs/p${String(i)}`,
          })),
        },
      ],
      segmentsOf: (url) => url.split('/').filter(Boolean),
      metadataFields: { pages: { title: 'title', description: 'description' } },
      pageSegment: 'page',
      batchSize: 4,
      site,
      entryMetadata: () => ({ title: 'Docs page 1' }),
      render: ({ sectionPage: page, pageUrl, indexed }) => `${String(page)}:${pageUrl}:${String(indexed)}`,
    });

    expect(route.generateStaticParams()).toEqual([
      { locale: 'fr', url: ['docs'] },
      { locale: 'fr', url: ['docs', 'page', '2'] },
    ]);
    expect(await route.generateMetadata({ params: Promise.resolve({ locale: 'fr', url: ['docs'] }) })).toEqual({
      title: 'Docs page 1',
    });

    const page2Meta = await route.generateMetadata({
      params: Promise.resolve({ locale: 'fr', url: ['docs', 'page', '2'] }),
    });

    expect(page2Meta.alternates?.canonical).toBe('https://example.dev/docs/page/2');
    expect(await route.Page({ params: Promise.resolve({ locale: 'fr', url: ['docs', 'page', '2'] }) })).toBe(
      '2:/docs/page/2:false',
    );
    await expect(route.Page({ params: Promise.resolve({ locale: 'fr', url: ['docs', 'page', '9'] }) })).rejects.toThrow(
      'NEXT_NOT_FOUND',
    );
  });
});
