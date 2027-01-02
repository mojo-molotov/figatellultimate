/** The delegated content tool's configuration: schemas, MDX compilation and headings per collection. */
import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMDX } from '@content-collections/mdx';
import { createMdxTransform, withFigatellultimate } from '@figatellultimate/content-collections/config';
import { rehypeImageSizes } from '@figatellultimate/content-collections/images';
import { rehypeHighlight } from '@figatellultimate/content-collections/shiki';
import { resolve } from 'node:path';
import remarkGfm from 'remark-gfm';
import * as v from 'valibot';

import bibliography from './bibliography.json' with { type: 'json' };
import config from './figatellultimate.config.ts';
import { remarkFileTrees } from './lib/file-trees.ts';
import { remarkPrompts } from './lib/prompts.ts';
import { SITE_ORIGIN } from './site-origin.ts';

// MDX is compiled by the delegated tool: figatellultimate hands the compiled code over as `data.mdx`.
const common = {
  title: v.string(),
  metadescription: v.string(),
  featuredPictureUrl: v.optional(v.string()),
  draft: v.optional(v.boolean(), false),
  // SEO: checked by figatellultimate as metadata fields.
  updated: v.optional(v.string()),
  metaTitle: v.optional(v.string()),
  robots: v.optional(v.string()),
  noindex: v.optional(v.boolean()),
  canonical: v.optional(v.string()),
  // A page's place among its siblings (the documentation's reading order).
  order: v.optional(v.number()),
  // A page of the documentation left out of what the site exposes to LLMs (`llms` in the configuration).
  llmExclude: v.optional(v.boolean(), false),
  content: v.string(),
};

// Compile the code, table of contents and component names in one pass and cache them together.
// `resolve('public')` (not `import.meta.dirname`) is required because `@content-collections/core` bundles this config
// into `.content-collections/cache/`. GitHub's high-contrast Shiki palettes stay above AA on tinted theme surfaces.
const transform = createMdxTransform({
  compile: compileMDX,
  origin: SITE_ORIGIN,
  codeGroups: config.mdx?.codeGroups,
  evaluation: config.mdx?.evaluation,
  footnotes: ({ filePath }) => ({
    bibliography,
    ...(filePath.split(/[\\/]/).includes('en')
      ? { label: 'Footnotes', backLabel: 'Back to reference' }
      : { label: 'Notes', backLabel: 'Retour à la référence' }),
  }),
  remarkPlugins: [remarkGfm, remarkFileTrees, remarkPrompts],
  rehypePlugins: [
    [rehypeImageSizes, { publicDirectory: resolve('public') }],
    [
      rehypeHighlight,
      {
        languages: config.mdx?.highlight?.languages,
        themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
        defaultColor: false,
      },
    ],
  ],
});

const pages = withFigatellultimate(
  defineCollection({
    name: 'pages',
    directory: 'content/pages',
    include: '**/*.mdx',
    schema: v.object(common),
    transform,
  }),
);

const blog = withFigatellultimate(
  defineCollection({
    name: 'blog',
    directory: 'content/blog',
    include: '**/*.mdx',
    schema: v.object({
      ...common,
      date: v.string(),
      tags: v.array(v.string()),
      authors: v.array(v.string()),
      // The series a post belongs to, its place in it, and whether its series box starts open (closed by default).
      series: v.optional(v.string()),
      seriesOrder: v.optional(v.number()),
      seriesOpened: v.optional(v.boolean(), false),
    }),
    transform,
  }),
);

const landingPages = withFigatellultimate(
  defineCollection({
    name: 'landingPages',
    directory: 'content/landing-pages',
    include: '**/*.mdx',
    schema: v.object(common),
    transform,
  }),
);

// Each author's long bio, shown on their page under the short one: no page of its own.
const authorBios = withFigatellultimate(
  defineCollection({
    name: 'authorBios',
    directory: 'content/authors',
    include: '**/*.mdx',
    schema: v.object({ content: v.string() }),
    transform,
  }),
);

export default defineConfig({ content: [pages, blog, landingPages, authorBios] });
