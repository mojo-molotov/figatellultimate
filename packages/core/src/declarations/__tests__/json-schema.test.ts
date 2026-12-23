import { describe, expect, it } from 'vitest';

import { defineCollection } from '../collection.js';
import { slug } from '../grammar.js';
import { collectionFrontmatterJsonSchema, JSON_SCHEMA_DRAFT, taxonomyJsonSchema } from '../json-schema.js';
import { defineTaxonomy } from '../taxonomy.js';

describe('JSON Schema generation', () => {
  it('derives a strict taxonomy schema restricted to declared terms', () => {
    const tags = defineTaxonomy(['news', 'guide']);
    const schema = taxonomyJsonSchema('tags', tags);

    expect(schema).toEqual({
      $schema: JSON_SCHEMA_DRAFT,
      title: 'Taxonomy: tags',
      type: 'string',
      enum: ['guide', 'news'],
    });
    expect(Object.isFrozen(schema)).toBe(true);
  });

  it('takes the terms of a field named otherwise than its taxonomy, and what the build takes of the tags', () => {
    const post = defineCollection({
      entry: 'post',
      base: 'blog',
      grammar: [slug()],
      references: { author: 'people', topics: 'tags', saga: 'series' },
      metadata: { tags: 'topics' },
    });

    const taxonomies = {
      people: defineTaxonomy(['ada']),
      tags: defineTaxonomy(['news']),
      series: defineTaxonomy(['intro'], { ordered: 'part' }),
    };

    const listOf = (term: string) => ({ type: 'array', items: { type: 'string', enum: [term] }, uniqueItems: true });

    expect(collectionFrontmatterJsonSchema('blog', post, taxonomies)['properties']).toEqual({
      author: { oneOf: [{ type: 'string', enum: ['ada'] }, listOf('ada')] },
      part: { type: 'integer', minimum: 1 },
      // An entry has one place in one series.
      saga: {
        oneOf: [
          { type: 'string', enum: ['intro'] },
          { ...listOf('intro'), maxItems: 1 },
        ],
      },
      topics: listOf('news'),
    });

    const page = defineCollection({ entry: 'page', base: '', grammar: [slug()], metadata: { tags: 'keywords' } });

    expect(collectionFrontmatterJsonSchema('pages', page)['properties']).toEqual({
      keywords: { type: 'array', items: { type: 'string' } },
    });
  });

  it('derives a strict collection frontmatter schema preserving metadata, draft, llms, related, and taxonomy rules', () => {
    const tags = defineTaxonomy(['release', 'announcement']);
    const series = defineTaxonomy(['intro'], { ordered: 'seriesOrder' });

    const blog = defineCollection({
      entry: 'post',
      base: 'blog',
      grammar: [slug()],
      draft: 'draft',
      llms: { include: ['docs', 'docs/*'], exclude: 'llmExclude' },
      related: { mode: 'manual', field: 'related' },
      references: { tags: 'tags', series: 'series' },
      metadata: {
        title: 'title',
        description: 'metadescription',
        noindex: 'noindex',
        order: 'order',
      },
    });

    const schema = collectionFrontmatterJsonSchema('blog', blog, { tags, series });

    expect(schema['$schema']).toBe(JSON_SCHEMA_DRAFT);
    expect(schema['additionalProperties']).toBe(false);
    expect(schema['required']).toEqual(['title']);
    expect(schema['properties']).toEqual({
      draft: { type: 'boolean' },
      llmExclude: { type: 'boolean' },
      metadescription: { type: 'string' },
      noindex: { type: 'boolean' },
      order: { type: 'number' },
      related: { type: 'array', items: { type: 'string', minLength: 1 }, uniqueItems: true },
      series: {
        oneOf: [
          { type: 'string', enum: ['intro'] },
          { type: 'array', items: { type: 'string', enum: ['intro'] }, uniqueItems: true, maxItems: 1 },
        ],
      },
      seriesOrder: { type: 'integer', minimum: 1 },
      tags: {
        oneOf: [
          { type: 'string', enum: ['announcement', 'release'] },
          { type: 'array', items: { type: 'string', enum: ['announcement', 'release'] }, uniqueItems: true },
        ],
      },
      title: { type: 'string', minLength: 1 },
    });

    // Sorted: the generated file moves only when the content's rules do.
    const fields = Object.keys(Object(schema['properties']));

    expect(fields).toEqual([...fields].sort());

    const relaxed = collectionFrontmatterJsonSchema('blog', blog, { tags }, { strict: false });

    expect(relaxed['additionalProperties']).toBe(true);
  });
});
