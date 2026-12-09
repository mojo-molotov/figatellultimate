/** The delegated content tool's configuration: schemas, MDX compilation and headings per collection. */
import { defineCollection, defineConfig, type Meta } from '@content-collections/core';
import rehypeShiki from '@shikijs/rehype';
import { compileMDX } from '@content-collections/mdx';
import remarkGfm from 'remark-gfm';
import {
  compileWithMdxMetadata,
  rehypeCallouts,
  rehypeCodeGroups,
  rehypeExternalLinks,
  rehypeFigures,
  rehypeLlmExclude,
  withFigatellultimate,
} from '@figatellultimate/content-collections/config';
import { rehypeImageSizes } from '@figatellultimate/content-collections/images';
import { resolve } from 'node:path';

import { SITE_ORIGIN } from './site-origin.ts';
import * as v from 'valibot';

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
  canonical: v.optional(v.string()),
  // A page's place among its siblings (the documentation's reading order).
  order: v.optional(v.number()),
  // A page of the documentation left out of what the site exposes to LLMs (`llms` in the configuration).
  llmExclude: v.optional(v.boolean(), false),
  content: v.string(),
};

const CODE_GROUPS = {
  'package-manager': { tabs: { npm: 'npm', pnpm: 'pnpm', yarn: 'yarn', bun: 'bun' }, remembered: true },
  'routes-fr': {
    label: 'Organisation des routes',
    tabs: { 'une-route': 'Une route', 'route-par-base': 'Une route par base' },
  },
  'routes-en': { label: 'Route layout', tabs: { 'one-route': 'One route', 'route-per-base': 'One route per base' } },
  'dev-fr': {
    label: 'Lancement avec Next',
    tabs: { 'plugin-next': 'Plugin Next', 'commande-dev': 'Commande dev' },
  },
  'dev-en': { label: 'Start with Next', tabs: { 'next-plugin': 'Next plugin', 'dev-command': 'dev command' } },
  'build-fr': {
    label: 'Script de build',
    tabs: { 'build-unique': 'Un seul script', 'build-prebuild': 'Avec prebuild' },
  },
  'build-en': { label: 'Build script', tabs: { 'single-build': 'One script', 'with-prebuild': 'With prebuild' } },
  // A valid input next to the invalid one and the error it gets.
  'verdict-fr': { label: 'Résultat', tabs: { correct: 'Correct', erreur: 'Erreur' } },
  'verdict-en': { label: 'Outcome', tabs: { valid: 'Valid', invalid: 'Invalid' } },
  'formats-fr': {
    label: 'Formats du contenu',
    tabs: { 'mdx-seul': 'MDX seul', 'mdx-et-md': 'MDX et Markdown', 'md-seul': 'Markdown seul' },
  },
  'formats-en': {
    label: 'Content formats',
    tabs: { 'mdx-only': 'MDX only', 'mdx-and-md': 'MDX and Markdown', 'md-only': 'Markdown only' },
  },
};

// Compile the code, table of contents and component names in one pass and cache them together.
const transform = async <D extends { content: string; _meta: Meta }>(
  document: D,
  context: Parameters<typeof compileMDX>[0],
) => ({
  ...document,
  ...(await compileWithMdxMetadata(context, document, (cache, headings, components) =>
    compileMDX(cache, document, {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        // Consecutive blocks of one group (```sh pnpm, ```tsx one-route…): one block in tabs. The package manager is
        // chosen once for the site; the other groups are a page's alternatives, one group per language for their names.
        [rehypeCodeGroups, { groups: CODE_GROUPS }],
        // GitHub's callouts (`> [!NOTE]`, folded with `-` or `+`), shown by the design system's `Callout`.
        rehypeCallouts,
        // An image alone in its paragraph, with a title: a figure, its title its caption.
        rehypeFigures,
        // `<llm-exclude>`: its content shown in the page, the tag gone; left out of the page's Markdown for LLMs.
        rehypeLlmExclude,
        // External links default to `rel="nofollow"`, leaving links to this site's own origin untouched.
        [rehypeExternalLinks, { origin: SITE_ORIGIN }],
        headings,
        // Each local image's width and height, from its file in `public/`: `next/image` reserves its room. The
        // build runs from the example's folder (`figatellultimate build`), as Next serves `public/` from it;
        // `resolve('public')` (not `import.meta.dirname`) is required because `@content-collections/core` bundles
        // this config into `.content-collections/cache/`.
        [rehypeImageSizes, { publicDirectory: resolve('public') }],
        // Code highlighted at build time, both themes as CSS variables picked by the stylesheet. GitHub's high-contrast
        // palettes: the plain ones are drawn for white, and fall below AA on a theme's tinted surface (`browse.ts`).
        [
          rehypeShiki,
          { themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' }, defaultColor: false },
        ],
        components,
      ],
    }),
  )),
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
