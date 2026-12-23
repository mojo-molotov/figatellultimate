import { describe, expect, it } from 'vitest';

import { defineTaxonomy, InvalidTaxonomyError, termListOptionsOf } from '../taxonomy.js';
import { authors, tags } from '../../__tests__/scenarios/collections.js';

describe('defineTaxonomy', () => {
  it('declares terms from a list, without data', () => {
    expect(tags.terms).toEqual(['bagpipes', 'cello', 'xylophone', 'react']);
    expect(tags.data).toBeNull();
  });

  it('declares terms from a record, keeping their pure data', () => {
    expect(authors.terms).toEqual(['Gustave', 'Arnaud']);
    expect(authors.data).toEqual({ Gustave: { avatar: '/a/gustave.png' }, Arnaud: { avatar: '/a/arnaud.png' } });
  });

  it('returns frozen, serializable data', () => {
    expect(Object.isFrozen(authors)).toBe(true);
    expect(Object.isFrozen(authors.terms)).toBe(true);
    expect(JSON.parse(JSON.stringify(authors))).toEqual(authors);
  });

  it.each([
    ['duplicate terms', ['a', 'a']],
    ['an empty term', ['']],
    ['a term with surrounding spaces', [' a']],
    ['an empty taxonomy', []],
  ])('throws InvalidTaxonomyError on %s', (_, terms) => {
    expect(() => defineTaxonomy(terms)).toThrow(InvalidTaxonomyError);
  });
});

describe('defineTaxonomy: required message fields', () => {
  it('keeps the fields every term needs, for both forms, and none by default', () => {
    expect(defineTaxonomy(['bot', 'guide'], { messages: ['label'] }).messages).toEqual(['label']);
    expect(defineTaxonomy({ gustave: { avatar: '/g.jpg' } }, { messages: ['alt', 'bio'] }).messages).toEqual([
      'alt',
      'bio',
    ]);
    expect(defineTaxonomy(['bot']).messages).toEqual([]);
  });

  it.each([[['']], [['$']], [['a.b']], [['label', 'label']]])('throws InvalidTaxonomyError on fields %j', (fields) => {
    expect(() => defineTaxonomy(['bot'], { messages: fields })).toThrow(InvalidTaxonomyError);
  });
});

describe('defineTaxonomy: content', () => {
  it("keeps the collection holding each term's content, none by default", () => {
    expect(defineTaxonomy(['gustave']).content).toBeNull();
    const authors = defineTaxonomy(['gustave'], { pages: { base: 'authors' }, content: 'authorBios' });

    expect(authors.content).toBe('authorBios');
  });

  it.each([
    ['content without term pages, where it would show', { content: 'authorBios' }],
    ['content naming no collection', { pages: { base: 'authors' }, content: 'author-bios' }],
    ['a reading order without a field’s name', { ordered: ' ' }],
  ])('throws InvalidTaxonomyError on %s', (_, options) => {
    expect(() => defineTaxonomy(['gustave'], options)).toThrow(InvalidTaxonomyError);
  });
});

describe("defineTaxonomy: the term pages' SEO", () => {
  it("keeps the description its pages read from each term's messages", () => {
    const authors = defineTaxonomy(['gustave'], {
      messages: ['name', 'bio'],
      pages: { base: 'authors', metadata: { description: 'bio' } },
    });

    expect(authors.pages?.metadata).toEqual({ description: 'bio' });
    expect(
      defineTaxonomy(['bot'], {
        messages: ['label'],
        pages: { base: 'tags', metadata: { title: 'label' }, llms: true },
      }).pages,
    ).toEqual({ base: 'tags', metadata: { title: 'label' }, llms: true });
    expect(defineTaxonomy(['gustave'], { pages: { base: 'authors' } }).pages?.metadata).toBeUndefined();
  });

  it.each([
    [
      'a field its messages do not declare',
      { messages: ['name'], pages: { base: 'authors', metadata: { description: 'bio' } } },
    ],
    ['LLM exposure without the field naming a term', { messages: ['name'], pages: { base: 'authors', llms: true } }],
    ['LLM exposure that is not a boolean', { pages: { base: 'authors', llms: 'yes' } }],
    ['metadata that is not an object', { messages: ['bio'], pages: { base: 'authors', metadata: 'bio' } }],
    ['metadata that is a list', { messages: ['bio'], pages: { base: 'authors', metadata: ['bio'] } }],
    ['metadata that is null', { messages: ['bio'], pages: { base: 'authors', metadata: null } }],
  ])('throws InvalidTaxonomyError on %s', (_, options) => {
    // @ts-expect-error -- an untyped (JS or JSON) caller: validated at runtime.
    expect(() => defineTaxonomy(['gustave'], options)).toThrow(InvalidTaxonomyError);
  });
});

describe('termListOptionsOf', () => {
  it.each([
    ['list', { counts: true, indexed: false, llms: false }],
    [{ counts: false }, { counts: false, indexed: false, llms: false }],
    [
      { indexed: true, llms: true },
      { counts: true, indexed: true, llms: true },
    ],
    ['own', undefined],
    ['none', undefined],
    [undefined, undefined],
  ] as const)('a root %j gives %j', (root, options) => {
    expect(termListOptionsOf({ base: 'authors', ...(root === undefined ? {} : { root }) })).toEqual(options);
  });

  it('gives nothing without term pages', () => {
    expect(termListOptionsOf(null)).toBeUndefined();
  });
});

describe("defineTaxonomy: the term pages' indexes", () => {
  it('keeps the segment of its term pages’ indexes, which needs a page size', () => {
    expect(
      defineTaxonomy(['gustave'], { pages: { base: 'authors', perPage: 5, index: 'author-listing' } }).pages,
    ).toEqual({ base: 'authors', perPage: 5, index: 'author-listing' });
    expect(() => defineTaxonomy(['gustave'], { pages: { base: 'authors', index: 'author-listing' } })).toThrow(
      /`index` needs `perPage`/,
    );
    expect(() =>
      defineTaxonomy(['gustave'], { pages: { base: 'authors', perPage: 5, index: 'Author listing' } }),
    ).toThrow(InvalidTaxonomyError);
  });
});
