import { describe, expect, it } from 'vitest';

import {
  createSectionBatches,
  pagedSectionsOf,
  sectionBatchItemsOf,
  sectionOf,
  splitSectionBatches,
  type NavigationNode,
} from '../index.js';

const ITEMS: readonly NavigationNode[] = [
  { kind: 'entry', url: '/', title: 'Accueil', key: '' },
  {
    kind: 'section',
    label: 'content.pages.docs.$.title',
    url: '/docs',
    children: [
      { kind: 'entry', url: '/docs/setup', title: 'Installation', key: 'docs/setup' },
      {
        kind: 'section',
        label: 'content.pages.docs.deep.$.title',
        url: '/docs/deep',
        children: [{ kind: 'entry', url: '/docs/deep/inner', title: 'Au fond', key: 'docs/deep/inner' }],
      },
    ],
  },
  { kind: 'section', label: 'content.pages.guides.$.title', children: [] },
];

describe('sectionOf', () => {
  it('gives the section a page opens, at any depth, with its children', () => {
    expect(sectionOf(ITEMS, '/docs')?.children.map((node) => node.url)).toEqual(['/docs/setup', '/docs/deep']);
    expect(sectionOf(ITEMS, '/docs/deep')?.children.map((node) => node.url)).toEqual(['/docs/deep/inner']);
  });

  it('gives nothing for an entry, a section without a page, or an unknown URL', () => {
    expect(sectionOf(ITEMS, '/docs/setup')).toBeUndefined();
    expect(sectionOf(ITEMS, '/')).toBeUndefined();
    expect(sectionOf(ITEMS, '/nope')).toBeUndefined();
    expect(sectionOf([...ITEMS, { kind: 'entry', url: '/guides', title: 'Guides', key: 'guides' }], '/guides')).toBe(
      undefined,
    );
  });
});

describe('splitSectionBatches', () => {
  it('groups cards by batchSize while keeping non-card headings with the following card', () => {
    const items = [
      { id: 'c1', card: true },
      { id: 'c2', card: true },
      { id: 'h1', card: false },
      { id: 'c3', card: true },
      { id: 'c4', card: true },
      { id: 'c5', card: true },
    ];

    const batches = splitSectionBatches(items, 2);

    expect(batches.map((batch) => batch.map((item) => item.id))).toEqual([['c1', 'c2'], ['h1', 'c3', 'c4'], ['c5']]);
    expect(Object.isFrozen(batches)).toBe(true);
    expect(batches.every((batch) => Object.isFrozen(batch))).toBe(true);
  });

  it('rejects non-positive or non-integer batch sizes', () => {
    expect(() => splitSectionBatches([], 0)).toThrow(/positive integer/);
    expect(() => splitSectionBatches([], 1.5)).toThrow(/positive integer/);
  });
});

describe('pagedSectionsOf', () => {
  it('finds every section whose direct linked children exceed one batch', () => {
    const tree: readonly NavigationNode[] = [
      {
        kind: 'section',
        label: 'docs',
        url: '/docs',
        children: [
          { kind: 'entry', url: '/docs/a', title: 'A', key: 'docs/a' },
          { kind: 'entry', url: '/docs/b', title: 'B', key: 'docs/b' },
          { kind: 'section', label: 'heading-only', children: [] },
          { kind: 'entry', url: '/docs/c', title: 'C', key: 'docs/c' },
        ],
      },
      {
        kind: 'section',
        label: 'small',
        url: '/small',
        children: [{ kind: 'entry', url: '/small/a', title: 'A', key: 'small/a' }],
      },
    ];

    expect(pagedSectionsOf(tree, 2)).toEqual([{ url: '/docs', batches: 2 }]);
    expect(pagedSectionsOf(tree, 4)).toEqual([]);
  });
});

describe('sectionBatchItemsOf', () => {
  it('projects headings and cards using configured MetadataFields and translates section labels', async () => {
    const tree: readonly NavigationNode[] = [
      {
        kind: 'section',
        label: 'docs',
        url: '/docs',
        children: [
          { kind: 'entry', url: '/docs/setup', title: 'Setup', key: 'docs/setup' },
          { kind: 'section', label: 'group.advanced', children: [] },
          { kind: 'section', label: 'group.guides', url: '/docs/guides', children: [] },
        ],
      },
    ];

    const items = await sectionBatchItemsOf({
      navigation: tree,
      url: '/docs',
      find: (url) =>
        Promise.resolve(
          url === '/docs/setup'
            ? { data: { metadescription: 'Install the CLI', featuredPictureUrl: '/covers/setup.png' } }
            : undefined,
        ),
      fields: { description: 'metadescription', image: 'featuredPictureUrl' },
      translate: (key) => `t:${key}`,
    });

    expect(items).toEqual([
      {
        kind: 'card',
        key: '/docs/setup',
        href: '/docs/setup',
        title: 'Setup',
        description: 'Install the CLI',
        image: '/covers/setup.png',
      },
      { kind: 'heading', key: 'group.advanced', title: 't:group.advanced' },
      { kind: 'card', key: '/docs/guides', href: '/docs/guides', title: 't:group.guides' },
    ]);
    expect(Object.isFrozen(items)).toBe(true);
    expect(
      await sectionBatchItemsOf({
        navigation: tree,
        url: '/missing',
        find: () => Promise.resolve(undefined),
        translate: (k) => k,
      }),
    ).toEqual([]);

    const batches = createSectionBatches({
      locales: ['fr'] as const,
      navigationOf: () => tree,
      find: () => Promise.resolve(undefined),
      segmentsOf: (url) => url.split('/').filter(Boolean),
      urlOf: (_locale, segments) => `/${segments.join('/')}`,
      batchSize: 1,
    });

    expect(batches.batchUrl('fr', '/docs', 1)).toBe('/section-batches/docs/1');
    expect(batches.listingLocales({ fr: '/docs' })).toEqual({ fr: { first: '/docs', pages: 2 } });
    expect(batches.allParams()).toEqual([
      { locale: 'fr', slug: ['docs', '0'] },
      { locale: 'fr', slug: ['docs', '1'] },
    ]);
    expect(await batches.itemsOf('fr', '/docs', (k) => `t:${k}`)).toHaveLength(3);
  });
});
