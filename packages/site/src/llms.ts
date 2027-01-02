/**
 * What a site exposes to LLMs, after the llms.txt proposal (v2.1, https://llmstxt.org): the `llms.txt` file, each
 * page's Markdown, and `llms-full.txt`, every page in one file.
 *
 *     the app's route ──> llmsTxtOf({ title, summary, details, sections, optional })   /llms.txt
 *                     ──> each page's Markdown (`@figatellultimate/content-collections/llms`), at markdownUrlOf
 *                     ──> llmsFullOf({ title, summary, pages })                         /llms-full.txt
 *
 * Key design decisions:
 *     - The proposal followed to the letter: an H1 (the only part it requires), a blockquote summary, free text
 *       without headings, then H2 file lists of `- [name](url): notes`. Every text is made one line and every link
 *       text escaped, so that no title, note or summary breaks the grammar (a property of `llms.test.ts`).
 *     - Each page linked by its Markdown version, as the proposal asks: `markdownUrlOf` appends `.md`, and
 *       `index.md` to a URL ending with a slash; `pageUrlOfMarkdown` undoes it, for the route serving it, so that the
 *       two never disagree.
 *     - Every link absolute, which any reader follows wherever it read the file. Rejected: the proposal's `Base URL:`
 *       line with relative links, which only a reader of its v2.1 resolves; on the example's file of 20 links it saves
 *       672 bytes of 4,122, and 14 once compressed.
 *     - `llms-full.txt` is not in the proposal: an extra many tools read, kept apart so that `llms.txt` stays exactly
 *       its format. Each page follows a rule and its source, its own H1 kept, and colliding handwritten footnote
 *       identifiers across pages are scoped per page so notes never cross-link when parsed as one document.
 *     - A page's Markdown is written by the MDX tool's adapter (`@figatellultimate/content-collections/llms`, which
 *       parses MDX): these helpers have no dependency.
 *     - A term's page (a tag's, when its taxonomy exposes them) has no Markdown of its own: it is written here, its
 *       title, its description and the list of its entries, each linked by its Markdown when it is exposed too.
 *       Terms come after the entries, whatever their titles: they only repeat where to find them.
 *     - Plain spaces in `llms.txt` and `llms-full.txt`'s own texts (titles, summary, notes): a machine reads them,
 *       as the meta description. A page's Markdown keeps its typography: it is the content.
 *
 * Invariants, checked by `llms.test.ts`:
 *     - The output follows the spec's grammar whatever the texts hold (a property).
 *     - A Markdown URL leads back to its page (a round trip).
 */
import { createError } from '@figatellultimate/core';

import { scopePageFootnotes } from './llms-footnotes.js';
import { absoluteOn, oneLine, text } from './shared.js';
import type { MetadataFields, MountedUrl, Site } from './types.js';

/** An exposed page: its URL, title, optional description and Markdown for LLMs. */
export interface ExposedPage {
  readonly url: string;
  readonly title: string;
  readonly description?: string | undefined;
  readonly markdown: string;
}

/** A mounted entry returned by `find` for `exposedPagesOf`. */
export interface ExposedEntryLookup {
  readonly kind: 'entry';
  readonly collection: string;
  readonly entry: {
    readonly url: string;
    readonly data: object;
    readonly body: string;
  };
}

/** A term's page returned by `find`, as its taxonomy exposes it: its texts in its locale, and the URLs of its entries. */
export interface ExposedTermLookup {
  readonly kind: 'term';
  readonly term: {
    readonly title: string;
    readonly description?: string | undefined;
    readonly entries: readonly string[];
  };
}

/** The list of a taxonomy's terms returned by `find`, as it is exposed: its texts, and its terms in order. */
export interface ExposedTermListLookup {
  readonly kind: 'terms';
  readonly list: {
    readonly title: string;
    readonly description?: string | undefined;
    readonly terms: readonly { readonly title: string; readonly url: string }[];
  };
}

/** What `find` returns: an entry, a term's page, a list of terms, or a page with nothing to expose. */
export type ExposedLookup = ExposedEntryLookup | ExposedTermLookup | ExposedTermListLookup | { readonly kind: string };

/** Options of `exposedPagesOf`. */
export interface ExposedPagesOptions {
  /** Every mounted URL (generated `mountedUrls`). */
  readonly urls: readonly MountedUrl[];
  /** Locale to collect exposed pages for. */
  readonly locale: string;
  /** Looks up a mounted entry by URL (generated `findByUrl`). */
  readonly find: (url: string) => Promise<ExposedLookup | undefined>;
  /** Metadata field names per collection (generated `metadataFields`). */
  readonly fields: Readonly<Record<string, MetadataFields | undefined>>;
  /** Turns an entry's raw MDX body into LLM Markdown (`llmsMarkdownOf` of `@figatellultimate/content-collections/llms`). */
  readonly toMarkdown: (body: string) => string;
}

/** Options of `exposedMarkdownOf`. */
export interface ExposedMarkdownOptions {
  /** Every mounted URL (generated `mountedUrls`). */
  readonly urls: readonly MountedUrl[];
  /** The requested page's URL. */
  readonly url: string;
  /** Looks up a mounted entry by URL (generated `findByUrl`). */
  readonly find: (url: string) => Promise<ExposedLookup | undefined>;
  /** Metadata field names per collection (generated `metadataFields`): a term's page names its entries by them, else by their URLs. */
  readonly fields?: Readonly<Record<string, MetadataFields | undefined>> | undefined;
  /** Turns an entry's raw MDX body into LLM Markdown (`llmsMarkdownOf` of `@figatellultimate/content-collections/llms`). */
  readonly toMarkdown: (body: string) => string;
}

/** Options of `markdownRouteOf`. */
export interface MarkdownRouteOptions {
  readonly locales: readonly string[];
  /** Default locale served without a URL prefix. */
  readonly defaultLocale: string;
  /** Route base segment under `/<locale>/`; default `'llms'`. */
  readonly base?: string | undefined;
}

/** A link of a file list: its name, its URL (a path on the site, or absolute), and what it holds. */
export interface LlmsLink {
  readonly title: string;
  readonly url: string;
  readonly notes?: string | undefined;
}

/** A file list, under its H2. */
export interface LlmsSection {
  readonly title: string;
  readonly links: readonly LlmsLink[];
}

/** What `llms.txt` holds, in the proposal's order. */
export interface LlmsInput {
  /** The H1: the project's or site's name. */
  readonly title: string;
  /** The blockquote: what the site is, in short. */
  readonly summary?: string | undefined;
  /** Free text after the summary, a paragraph each: never a heading. */
  readonly details?: readonly string[] | undefined;
  /** The file lists, each under its H2; an empty one is left out. */
  readonly sections: readonly LlmsSection[];
  /** The last file list, under `## Optional`: a heading like another, which the proposal gives no meaning of its own. */
  readonly optional?: readonly LlmsLink[] | undefined;
  readonly site: Site;
}

/** What `llms-full.txt` holds: the H1 and summary, then every page's Markdown. */
export interface LlmsFullInput {
  readonly title: string;
  readonly summary?: string | undefined;
  /**
   * Each page's Markdown (`llmsMarkdownOf` of `@figatellultimate/content-collections/llms`) and its URL, in reading
   * order.
   */
  readonly pages: readonly { readonly url: string; readonly markdown: string }[];
  readonly site: Site;
}

/** A link's text, its brackets, backticks and backslashes escaped. */
const linkText = (value: string): string => value.replaceAll(/[\\[\]`]/g, (character) => `\\${character}`);

/** A URL as a Markdown link destination: no space, backslash, angle bracket or parenthesis to end it early. */
const destination = (url: string): string =>
  url.replaceAll(/[\s()<>\\]/g, (character) => encodeURIComponent(character));

/** A line of a file list; a link without a name shows its URL. */
function linkLine(title: string, url: string, notes: string | undefined): string {
  const target = destination(url);
  const name = oneLine(title);
  const note = notes === undefined ? '' : oneLine(notes);

  return `- [${linkText(name === '' ? target : name)}](${target})${note === '' ? '' : `: ${note}`}`;
}

/** Free text, never a heading: a leading mark that would make it one, or another block, escaped. */
const paragraph = (text: string): string =>
  oneLine(text)
    .replace(/^[#>+*`~-]/, '\\$&')
    .replace(/^(\d+)([.)])(?=\s|$)/, '$1\\$2');

/**
 * Whether a URL is exposed to LLMs in `mountedUrls`.
 *
 * @param urls - Every mounted URL (generated `mountedUrls`).
 * @param url - A page's URL.
 * @returns `true` when the URL is mounted with `llms: true`.
 *
 * @example
 * isLlmsExposed(mountedUrls, '/docs/installation'); // true
 */
export function isLlmsExposed(urls: readonly MountedUrl[], url: string): boolean {
  return urls.some((item) => item.url === url && item.llms === true);
}

/** A frontmatter field, read by the name its collection declares (`metadataFields`). */
const fieldOf = (data: object, name: string | undefined): unknown =>
  name === undefined ? undefined : Reflect.get(data, name);

/** An entry's title (its URL without one) and description, by its collection's fields. */
function textsOf(
  { collection, entry }: ExposedEntryLookup,
  fields: ExposedMarkdownOptions['fields'],
): { readonly title: string; readonly description?: string } {
  const title = text(fieldOf(entry.data, fields?.[collection]?.title));
  const description = text(fieldOf(entry.data, fields?.[collection]?.description));

  return {
    title: title ?? entry.url,
    ...(description === undefined ? {} : { description }),
  };
}

const isEntry = (page: ExposedLookup | undefined): page is ExposedEntryLookup =>
  page?.kind === 'entry' && 'collection' in page && 'entry' in page;

/** A term with its texts: the generated `findByUrl` finds a term's page without them, which has nothing to write. */
const isTerm = (page: ExposedLookup | undefined): page is ExposedTermLookup =>
  page?.kind === 'term' &&
  'term' in page &&
  typeof page.term === 'object' &&
  'title' in page.term &&
  typeof page.term.title === 'string';

const isTermList = (page: ExposedLookup | undefined): page is ExposedTermListLookup =>
  page?.kind === 'terms' && 'list' in page;

/** A page that only lists others, in Markdown: its title, its description and its links. */
function listMarkdownOf(title: string, description: string | undefined, links: readonly string[]): string {
  const about = paragraph(description ?? '');
  const head = [`# ${oneLine(title)}`, ...(about === '' ? [] : [about])];

  return `${[...head, links.join('\n')].join('\n\n')}\n`;
}

/** The list of a taxonomy's terms in Markdown, each term linked by its Markdown when it is exposed too. */
const termListMarkdownOf = (
  { title, description, terms }: ExposedTermListLookup['list'],
  { urls }: Pick<ExposedMarkdownOptions, 'urls'>,
): string =>
  listMarkdownOf(
    title,
    description,
    terms.map((term) =>
      linkLine(term.title, isLlmsExposed(urls, term.url) ? markdownUrlOf(term.url) : term.url, undefined),
    ),
  );

/** A term's page in Markdown: its title, its description and its entries. */
async function termMarkdownOf(
  { title, description, entries }: ExposedTermLookup['term'],
  { urls, find, fields }: Pick<ExposedMarkdownOptions, 'urls' | 'find' | 'fields'>,
): Promise<string> {
  const listed = await Promise.all(entries.map((url) => find(url)));

  const links = listed.filter(isEntry).map((page) => {
    const { title: name, description: notes } = textsOf(page, fields);
    const { url } = page.entry;

    return linkLine(name, isLlmsExposed(urls, url) ? markdownUrlOf(url) : url, notes);
  });

  return listMarkdownOf(title, description, links);
}

/**
 * Collects a locale's LLM-exposed pages in their reading order (the collection's `order` field, then by title; the
 * terms' pages and their lists last).
 *
 * @param options - Mounted URLs, target locale, entry loader, collection metadata fields and Markdown converter.
 * @returns Frozen exposed pages with their title, optional description and Markdown.
 *
 * @example
 * const pages = await exposedPagesOf({ urls: mountedUrls, locale: 'fr', find: findByUrl, fields: metadataFields, toMarkdown: llmsMarkdownOf });
 */
export async function exposedPagesOf(options: ExposedPagesOptions): Promise<readonly ExposedPage[]> {
  const { urls, locale, find, fields, toMarkdown } = options;

  const found = await Promise.all(
    urls
      .filter((item) => item.llms === true && item.locale === locale)
      .map(async ({ url }) => ({ url, page: await find(url) })),
  );

  const pages = await Promise.all(
    found.map(async ({ url, page }) => {
      if (isTerm(page) || isTermList(page)) {
        const { title, description } = isTerm(page) ? page.term : page.list;

        return [
          {
            url,
            title,
            ...(description === undefined ? {} : { description }),
            last: true,
            order: Number.POSITIVE_INFINITY,
            markdown: isTerm(page) ? await termMarkdownOf(page.term, options) : termListMarkdownOf(page.list, options),
          },
        ];
      }

      if (!isEntry(page)) return [];

      const order = fieldOf(page.entry.data, fields[page.collection]?.order);

      return [
        {
          url: page.entry.url,
          ...textsOf(page, fields),
          last: false,
          order: typeof order === 'number' && Number.isFinite(order) ? order : Number.POSITIVE_INFINITY,
          markdown: toMarkdown(page.entry.body),
        },
      ];
    }),
  );

  return Object.freeze(
    pages
      .flat()
      .sort((a, b) => Number(a.last) - Number(b.last) || a.order - b.order || a.title.localeCompare(b.title, locale))
      .map((page) =>
        Object.freeze({
          url: page.url,
          title: page.title,
          ...(page.description === undefined ? {} : { description: page.description }),
          markdown: page.markdown,
        }),
      ),
  );
}

/**
 * Loads one page's LLM Markdown when it is exposed (`llms: true` in `mountedUrls`).
 *
 * @param options - Mounted URLs, target page URL, entry loader and Markdown converter.
 * @returns The page's Markdown, or `undefined` when not exposed or not found.
 *
 * @example
 * await exposedMarkdownOf({ urls: mountedUrls, url: '/docs/cli', find: findByUrl, toMarkdown: llmsMarkdownOf });
 */
export async function exposedMarkdownOf(options: ExposedMarkdownOptions): Promise<string | undefined> {
  const { urls, url, find, toMarkdown } = options;

  if (!isLlmsExposed(urls, url)) return undefined;

  const found = await find(url);

  if (isTerm(found)) return termMarkdownOf(found.term, options);

  if (isTermList(found)) return termListMarkdownOf(found.list, options);

  return isEntry(found) ? toMarkdown(found.entry.body) : undefined;
}

/** Options of `createLlms`. */
export interface CreateLlmsOptions {
  /** Every mounted URL (generated `mountedUrls`). */
  readonly urls: readonly MountedUrl[];
  /** Generated `findByUrl` loader. */
  readonly find: ExposedPagesOptions['find'];
  /** Collection metadata fields map (generated `metadataFields`). */
  readonly fields: Readonly<Record<string, MetadataFields | undefined>>;
  /** Converts an entry's raw MDX source into clean Markdown (e.g. `llmsMarkdownOf`). */
  readonly toMarkdown: (body: string) => string;
}

/** Bound LLM exposure helpers returned by `createLlms`. */
export interface LlmsHelpers {
  readonly isExposed: (url: string) => boolean;
  /** Loads one page's LLM Markdown when it is exposed. */
  readonly exposedMarkdownOf: (url: string) => Promise<string | undefined>;
  /** Collects a locale's LLM-exposed pages in reading order. */
  readonly exposedPagesOf: (locale: string) => Promise<readonly ExposedPage[]>;
}

/**
 * Binds `mountedUrls`, `findByUrl`, `metadataFields` and `toMarkdown` once, returning ready-to-use `isExposed`,
 * `exposedMarkdownOf` and `exposedPagesOf` helpers.
 *
 * @param options - Mounted URLs, entry lookup, collection metadata fields and Markdown converter.
 * @returns Frozen `{ isExposed, exposedMarkdownOf, exposedPagesOf }` helper bundle.
 *
 * @example
 * const llms = createLlms({ urls: mountedUrls, find: findByUrl, fields: metadataFields, toMarkdown: llmsMarkdownOf });
 * llms.isExposed('/docs/cli');
 */
export function createLlms(options: CreateLlmsOptions): LlmsHelpers {
  const { urls, find, fields, toMarkdown } = options;

  const helpers: LlmsHelpers = {
    isExposed: (url) => isLlmsExposed(urls, url),
    exposedMarkdownOf: (url) => exposedMarkdownOf({ urls, url, find, fields, toMarkdown }),
    exposedPagesOf: (locale) => exposedPagesOf({ urls, locale, find, fields, toMarkdown }),
  };

  return Object.freeze(helpers);
}

/**
 * Maps a page URL (from `pageUrlOfMarkdown`) to its internal locale-prefixed Markdown route path.
 *
 * @param page - The page URL, e.g. `'/docs/cli'`, `'/en/docs/cli'` or `'/'`.
 * @param options - Declared locales, default locale, and optional route base (`'llms'` by default).
 * @returns The internal route path, e.g. `'/fr/llms/docs/cli'` or `'/en/llms'`.
 *
 * @example
 * markdownRouteOf('/docs/cli', { locales: ['fr', 'en'], defaultLocale: 'fr' }); // '/fr/llms/docs/cli'
 * markdownRouteOf('/en', { locales: ['fr', 'en'], defaultLocale: 'fr' }); // '/en/llms'
 */
export function markdownRouteOf(page: string, options: MarkdownRouteOptions): string {
  const { locales, defaultLocale, base = 'llms' } = options;
  const trimmedBase = base.replace(/^\/+|(?<!\/)\/+$/g, '');
  const segments = page.split('/').filter((segment) => segment !== '');
  const [first, ...rest] = segments;
  const prefixed = locales.find((locale) => locale === first);
  const path = prefixed === undefined ? segments : rest;
  const locale = prefixed ?? defaultLocale;

  return `/${locale}${trimmedBase === '' ? '' : `/${trimmedBase}`}${path.length === 0 ? '' : `/${path.join('/')}`}`;
}

/**
 * A page's Markdown version, as llms.txt asks: `.md` appended, `index.md` after a slash.
 *
 * @param url - The page's URL, a path or absolute.
 * @returns Its Markdown version's URL.
 *
 * @example
 * markdownUrlOf('/docs/installation'); // '/docs/installation.md'
 * markdownUrlOf('/'); // '/index.md'
 */
export function markdownUrlOf(url: string): string {
  return url.endsWith('/') ? `${url}index.md` : `${url}.md`;
}

/**
 * The page a Markdown version is of: `markdownUrlOf` undone, for the route that serves it.
 *
 * @param url - A requested URL, a path or absolute.
 * @returns The page's URL, `index.md` back to its slash; `undefined` when the URL is no Markdown version.
 *
 * @example
 * pageUrlOfMarkdown('/en/docs/cli.md'); // '/en/docs/cli'
 * pageUrlOfMarkdown('/index.md'); // '/'
 */
export function pageUrlOfMarkdown(url: string): string | undefined {
  if (!url.endsWith('.md')) return undefined;

  const page = url.slice(0, -'.md'.length);

  if (page === '' || page.endsWith('/')) return undefined;

  const resolved = page.endsWith('/index') ? page.slice(0, -'index'.length) : page;
  const pathOnly = resolved.replace(/^[a-zA-Z][a-zA-Z\d+.-]*:\/\/[^/?#]*/, '');

  if (
    pathOnly.includes('//') ||
    pathOnly.includes('\\') ||
    pathOnly.includes('?') ||
    pathOnly.includes('#') ||
    resolved.split('/').some((segment) => /^(?:\.|%2e){1,2}$/i.test(segment))
  )
    return undefined;

  return resolved;
}

/** The H1, or a programming error: the proposal requires it. */
function heading(title: string): string {
  const name = oneLine(title);

  if (name === '')
    throw createError(
      'invalid-llms-document',
      'llms.txt needs a title: its H1, the site’s name, is the one part it requires.',
    );

  return `# ${name}`;
}

/**
 * The `llms.txt` file, after the proposal.
 *
 * @param input - The site's name, summary and details, the file lists, the optional links, and the site (its origin
 *   makes every URL absolute).
 * @returns The file's text: the H1, the blockquote, the details, each non-empty file list under its H2, then
 *   `## Optional`; one line per text, link texts escaped, plain spaces.
 * @throws {Error} When the title is blank: the H1 is the one part the proposal requires.
 *
 * @example
 * llmsTxtOf({ title: 'figatellultimate', summary: 'Typed MDX content.', site,
 *   sections: [{ title: 'Docs', links: [{ title: 'CLI', url: '/docs/cli.md', notes: 'Its commands.' }] }] });
 */
export function llmsTxtOf(input: LlmsInput): string {
  const absolute = absoluteOn(input.site);

  const link = ({ title, url, notes }: LlmsLink): string => linkLine(title, absolute(url), notes);

  const list = (title: string, links: readonly LlmsLink[]): string[] => {
    const name = oneLine(title);

    if (name === '')
      throw createError(
        'invalid-llms-document',
        'An llms.txt file list needs a title: its H2. Pass a non-empty section title.',
      );

    return links.length === 0 ? [] : [[`## ${name}`, '', ...links.map(link)].join('\n')];
  };

  const summary = input.summary === undefined ? '' : oneLine(input.summary);

  const details = (input.details ?? []).map(paragraph).filter((text) => text !== '');

  const blocks = [
    heading(input.title),
    ...(summary === '' ? [] : [`> ${summary}`]),
    ...details,
    ...input.sections.flatMap((section) => list(section.title, section.links)),
    ...list('Optional', input.optional ?? []),
  ];

  return `${blocks.join('\n\n')}\n`;
}

/**
 * The `llms-full.txt` file: not in the llms.txt proposal, an extra many tools read.
 *
 * @param input - The site's name and summary, every page's Markdown and URL, and the site (its origin).
 * @returns The H1 and the blockquote, then each page after a rule and its absolute source.
 * @throws {Error} When the title is blank.
 *
 * @example
 * llmsFullOf({ title: 'figatellultimate', site, pages: [{ url: '/docs/cli.md', markdown: '# CLI\n' }] });
 */
export function llmsFullOf(input: LlmsFullInput): string {
  const absolute = absoluteOn(input.site);
  const summary = input.summary === undefined ? '' : oneLine(input.summary);
  const bodies = scopePageFootnotes(input.pages.map((page) => page.markdown.trimEnd()));

  return [
    heading(input.title),
    '',
    ...(summary === '' ? [] : [`> ${summary}`, '']),
    ...input.pages.flatMap((page, index) => ['---', '', `Source: ${absolute(page.url)}`, '', bodies[index] ?? '', '']),
  ].join('\n');
}
