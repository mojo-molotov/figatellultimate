/**
 * The Pagefind adapter: indexes the built HTML of the mounted entries, one bundle per locale, for `figatellultimate
 * search`.
 *
 * Architecture:
 *     figatellultimate search (CLI) ──> pages { url, locale, collection, html, sort } ──> indexSite
 *         per locale: pagefind.createIndex({ forceLanguage }) ──> addHTMLFile(page + markers) ──> getFiles
 *                     markers: the collection filter, the sort keys (title, newest, oldest), the date metadata
 *                     getFiles ──> each file written here, awaited ──> pagefind.close() once every locale is done
 *
 * Key design decisions:
 *     - figatellultimate gives each page its locale and collection (one rule for URLs): Pagefind would read `<html
 *       lang>`, which a root layout without routing cannot know.
 *     - One bundle per locale, each with its language forced: the client chooses the bundle, so the stemming never
 *       depends on the page the reader searches from.
 *     - Only the mounted entries of searchable collections, only their `data-pagefind-body` element: a clean index,
 *       the app's markup explicit about what is content.
 *     - Code blocks (`<pre>`) are left out of the index (`data-pagefind-ignore`): an excerpt
 *       is the page's text, never a command, and a block in tabs (one command per package manager, the hidden ones
 *       included) never counts its words several times. Every `<pre>`, whatever the app's components: preformatted text
 *       is code. The cost: a word found in a code block only finds nothing; inline code in a sentence stays.
 *     - A table of code only goes out the same way, its headings with it: every body cell inline code and punctuation
 *       at most (a reference of slots, tokens, paths). Its excerpt would be a list of names, never a sentence. A table
 *       with a word of its own in a cell stays whole. Tables are read flat: a table nested in another is not told
 *       apart, which tables written in MDX never are.
 *     - Markers are hidden, ignored elements added at the end of the body: the collection as a filter, the sort keys
 *       (a title lowercased without accents, the date twice so that undated pages come last both ways), the date as
 *       metadata for the results.
 *     - A page with nothing to index fails the indexing: the safety net of static generation (a page rendered on the
 *       client only would have an empty body).
 *     - The only package importing Pagefind: the search runtime loads the built bundle instead.
 *     - The bundle is written here from Pagefind's in-memory files (`getFiles`), each write awaited, staged into a
 *       sibling directory and swapped in only when every locale succeeded without errors, so a failing run never
 *       clobbers the last valid index and stale fragments from deleted pages are removed.
 *
 * Invariants: code blocks and tables of code only left out, a word in code only finding nothing and an excerpt never
 * code (`browser-bundle.test.ts`), a page of code only empty (`index-site.test.ts`); problems for empty pages without
 * overwriting existing bundles, and every bundle complete once `indexSite` returns, repeated against the timing race
 * (`index-site.test.ts`); the written bundles searched as a browser would, per locale, with filters, sorts and dates
 * (`browser-bundle.test.ts`).
 */
import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import * as pagefind from 'pagefind';

import { withMarkers, type SearchPage } from './markers.js';

export { SORT_KEYS, type SearchPage } from './markers.js';

/** Why a page could not be indexed; the CLI turns it into a diagnostic. */
export interface SearchProblem {
  readonly code: 'empty-search-content' | 'pagefind-error';
  readonly url: string;
  readonly message?: string | undefined;
}

/** What an indexing did: per locale, the pages and words indexed; and every problem. */
export interface IndexedSite {
  /** Per locale: pages and unique words indexed. */
  readonly locales: Readonly<Record<string, { readonly pages: number; readonly words: number }>>;
  readonly problems: readonly SearchProblem[];
}

const BODY = /<([a-zA-Z][\w-]*)\b[^>]*\sdata-pagefind-body(?=[\s=>]|\/>)[^>]*>/;

/** Every raw `<script>`/`<style>` block (skipped verbatim) or `<pre>` opening tag. */
const CODE = /<(script|style)\b[\s\S]*?<\/\1>|<pre(?:\s[^>]*?)?>/gi;

/** Every table, its opening tag captured. */
const TABLE = /(<table\b[^>]*>)[\s\S]*?<\/table>/gi;

/** A body cell's content. */
const CELL = /<td\b[^>]*>([\s\S]*?)<\/td>/gi;

/** Whether a table holds code only: at least one `<code>`, and no body cell with a word beside its code. */
function codeOnly(table: string): boolean {
  if (!/<code\b/i.test(table)) return false;

  const cells = [...table.matchAll(CELL)].map((match) => match[1] ?? '');

  return (
    cells.length > 0 &&
    cells.every((cell) =>
      /^[\s\p{P}]*$/u.test(
        cell
          .replace(/<code\b[\s\S]*?<\/code>/gi, '')
          .replace(/<[^>]*>/g, '')
          .replace(/&[#\w]+;/g, ' '),
      ),
    )
  );
}

const ignored = (tag: string): boolean => /\sdata-pagefind-ignore(?=[\s=>]|\/>)/i.test(tag);

/** The page's HTML, its code blocks and tables of code only out of the index (`data-pagefind-ignore`). */
const withoutCode = (html: string): string =>
  html
    .replace(CODE, (match, rawTag?: string) => {
      if (rawTag !== undefined || ignored(match)) return match;

      return `<pre data-pagefind-ignore${match.slice('<pre'.length)}`;
    })
    .replace(TABLE, (table, open: string) =>
      ignored(open) || !codeOnly(table) ? table : `<table data-pagefind-ignore="all"${table.slice('<table'.length)}`,
    );

/**
 * The text Pagefind would index in a built page.
 *
 * @param html - The page's full HTML.
 * @returns The text of its first `data-pagefind-body` element (tags balanced by name, then scripts, styles, code
 *   blocks, tables of code only and tags removed), `undefined` when it has none. Needed because Pagefind's own word count cannot tell an empty page (it
 *   counts 1).
 *
 * @example
 * indexableText('<main data-pagefind-body><h1>Hi</h1><script>x</script></main>'); // 'Hi'
 */
export function indexableText(html: string): string | undefined {
  // Strip raw-text blocks before comments so `<!--` / `-->` inside `<script>` or `<pre>` never swallow the body.
  const stripped = html
    .replace(/<(script|style|pre)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(TABLE, (table) => (codeOnly(table) ? ' ' : table));
  const open = BODY.exec(stripped);

  if (open === null) return undefined;

  const name = (open[1] ?? '').toLowerCase();
  const tag = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');

  tag.lastIndex = open.index + open[0].length;
  let depth = 1;
  let end = stripped.length;

  for (let match = tag.exec(stripped); match !== null; match = tag.exec(stripped)) {
    depth += match[1] === '/' ? -1 : 1;

    if (depth === 0) {
      end = match.index;
      break;
    }
  }

  return stripped
    .slice(open.index + open[0].length, end)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Writes a bundle's files, each awaited: on disk, complete, before Pagefind is closed.
 *
 * @param directory - The locale's bundle folder.
 * @param files - Pagefind's in-memory files, their paths relative and POSIX.
 * @returns Once every file is written.
 */
async function writeBundle(
  parentDirectory: string,
  locale: string,
  files: readonly { readonly path: string; readonly content: Uint8Array }[],
): Promise<void> {
  await mkdir(parentDirectory, { recursive: true });
  const target = join(parentDirectory, locale);
  const staging = await mkdtemp(join(parentDirectory, `.${locale}-`));

  try {
    for (const file of files) {
      const path = join(staging, ...file.path.split('/'));

      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, file.content);
    }

    await rm(target, { recursive: true, force: true });
    await rename(staging, target);
  } catch (error) {
    await rm(staging, { recursive: true, force: true });
    throw error;
  }
}

/**
 * Indexes built pages with Pagefind's Node API.
 *
 * @param input - The pages (URL, locale, collection, HTML, sort keys) and the output folder.
 * @returns Per locale, the pages and unique words indexed, written to `<outputDirectory>/<locale>/` with the
 *   locale's language forced (its stemming); and every problem: a page without a `data-pagefind-body` element or
 *   without indexed words is reported, never silently skipped.
 *
 * @example
 * const { locales, problems } = await indexSite({ pages, outputDirectory: 'public/pagefind' });
 */
export async function indexSite(input: {
  readonly pages: readonly SearchPage[];
  readonly outputDirectory: string;
}): Promise<IndexedSite> {
  const problems: SearchProblem[] = [];
  const locales: Record<string, { pages: number; words: number }> = {};
  const byLocale = new Map<string, SearchPage[]>();

  for (const page of input.pages) {
    const bucket = byLocale.get(page.locale);

    if (bucket === undefined) byLocale.set(page.locale, [page]);
    else bucket.push(page);
  }

  const ready: {
    readonly locale: string;
    readonly files: readonly { readonly path: string; readonly content: Uint8Array }[];
  }[] = [];

  try {
    for (const [locale, pages] of [...byLocale].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const created = await pagefind.createIndex({ forceLanguage: locale });
      const index = created.index;

      if (index === undefined) {
        problems.push({ code: 'pagefind-error', url: '/', message: created.errors.join('; ') });
        continue;
      }

      let count = 0;
      let words = 0;

      for (const page of pages) {
        const text = indexableText(page.html);

        if (text === undefined || !/[\p{L}\p{N}]/u.test(text)) {
          problems.push({ code: 'empty-search-content', url: page.url });
          continue;
        }

        const added = await index.addHTMLFile({
          url: page.url,
          content: withMarkers({ ...page, html: withoutCode(page.html) }),
        });

        if (added.errors.length > 0) {
          problems.push({ code: 'pagefind-error', url: page.url, message: added.errors.join('; ') });
        } else {
          count += 1;
          words += added.file.uniqueWords;
        }
      }

      const built = await index.getFiles();

      if (built.errors.length > 0)
        problems.push({ code: 'pagefind-error', url: '/', message: built.errors.join('; ') });
      else ready.push({ locale, files: built.files });

      await index.deleteIndex();
      locales[locale] = { pages: count, words };
    }

    if (problems.length === 0) {
      for (const bundle of ready) await writeBundle(input.outputDirectory, bundle.locale, bundle.files);
    }
  } finally {
    await pagefind.close();
  }

  return { locales, problems };
}
