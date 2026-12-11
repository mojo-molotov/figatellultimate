import { describe, expectTypeOf, it } from 'vitest';

import { defineCollection } from '../collection.js';
import { join, locale, rest, segment, slug, type SegmentNames } from '../grammar.js';
import type { blog, pages } from '../../__tests__/scenarios/collections.js';

describe('defineCollection (types)', () => {
  it('infers segment names as literal types (base of the generated getters)', () => {
    expectTypeOf<SegmentNames<typeof blog.grammar>>().toEqualTypeOf<'category' | 'subcategory'>();
    expectTypeOf<SegmentNames<typeof pages.grammar>>().toEqualTypeOf<'path'>();
    expectTypeOf<(typeof blog)['entry']>().toEqualTypeOf<'blogPost'>();
  });

  it('requires exactly one slug, in the last grammar position', () => {
    defineCollection({ entry: 'post', base: '', grammar: [segment('category'), slug()] });
    // @ts-expect-error the slug must come last
    defineCollection({ entry: 'post', base: '', grammar: [slug(), segment('category')] });
    // @ts-expect-error only the final slug is allowed
    defineCollection({ entry: 'post', base: '', grammar: [segment('category'), slug(), slug()] });
    // @ts-expect-error the grammar needs its final slug
    defineCollection({ entry: 'post', base: '', grammar: [segment('category')] });
    // @ts-expect-error an empty grammar has no final slug
    defineCollection({ entry: 'post', base: '', grammar: [] });
  });

  it('keeps locale notation out of the grammar', () => {
    defineCollection({ entry: 'page', base: '', grammar: [locale(), slug()] });
    // @ts-expect-error locale() only marks the folder's position
    locale({ optional: true });
  });

  it('allows one rest with fixed segments on either side, and requires a locale with rest to come first', () => {
    defineCollection({ entry: 'page', base: '', grammar: [rest('path'), slug()] });
    defineCollection({ entry: 'page', base: '', grammar: [rest('path'), segment('format'), slug()] });
    defineCollection({
      entry: 'page',
      base: '',
      grammar: [segment('section'), rest('path'), segment('format'), slug()],
    });
    defineCollection({ entry: 'page', base: '', grammar: [locale(), rest('path'), slug()] });
    defineCollection({ entry: 'page', base: '', grammar: [segment('section'), locale(), slug()] });
    // @ts-expect-error only one rest is allowed
    defineCollection({ entry: 'page', base: '', grammar: [rest('path'), rest('ancestors'), slug()] });
    // @ts-expect-error locale cannot follow rest
    defineCollection({ entry: 'page', base: '', grammar: [rest('path'), locale(), slug()] });
    // @ts-expect-error with a rest, locale must be the first part
    defineCollection({ entry: 'page', base: '', grammar: [segment('section'), locale(), rest('path'), slug()] });
    // @ts-expect-error only one locale is allowed, even without a rest
    defineCollection({ entry: 'page', base: '', grammar: [locale(), locale(), slug()] });
  });

  it('requires automatic weights except for a manual related list', () => {
    const grammar = [segment('category'), slug()] as const;

    defineCollection({ entry: 'post', base: '', grammar, related: { mode: 'manual' } });
    defineCollection({ entry: 'post', base: '', grammar, related: { weights: { category: 1 } } });
    // @ts-expect-error automatic and override modes need their weights
    defineCollection({ entry: 'post', base: '', grammar, related: { mode: 'override' } });
    defineCollection({
      entry: 'post',
      base: '',
      grammar,
      // @ts-expect-error manual mode has no automatic weights
      related: { mode: 'manual', weights: { category: 1 } },
    });
  });

  it('rejects routes and index positions naming unknown segments', () => {
    const grammar = [segment('category'), locale(), slug()] as const;

    defineCollection({ entry: 'lp', base: 'lp', grammar, route: [join('-', 'category', 'slug')] });
    // @ts-expect-error 'nope' is not a segment of this grammar
    defineCollection({ entry: 'lp', base: 'lp', grammar, route: [join('-', 'category', 'nope')] });
    // @ts-expect-error 'nope' is not a segment of this grammar
    defineCollection({ entry: 'lp', base: 'lp', grammar, route: ['nope'] });
    // @ts-expect-error 'nope' is not a segment of this grammar
    defineCollection({ entry: 'lp', base: 'lp', grammar, indexForbiddenUnder: ['nope'] });
    // @ts-expect-error the root is not a segment: use indexForbiddenAtRoot
    defineCollection({ entry: 'lp', base: 'lp', grammar, indexForbiddenUnder: [''] });
  });
});
