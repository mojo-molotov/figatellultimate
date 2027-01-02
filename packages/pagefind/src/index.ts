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
 *     - A page's HTML may be given as a function, read when its turn comes: a site of thousands of pages never holds
 *       them all at once. Pagefind is a process of its own, so the next pages are read and lightened while it indexes
 *       the last ones sent. They are sent in their order, never in the order the disk answers: Pagefind numbers the
 *       pages as they come, and the index of an unchanged site would change from one build to the next.
 *     - Scripts and styles are removed before a page is sent: Pagefind ignores them, yet would receive, decode and
 *       parse them, and they are three quarters of a page Next builds. The index is the same, byte for byte.
 *     - The only package importing Pagefind: the search runtime loads the built bundle instead.
 *     - The output folder is replaced whole, so it must hold nothing else: a folder with anything but Pagefind bundles
 *       (`--out public`) is refused and left as it is.
 *     - The bundle is written here from Pagefind's in-memory files (`getFiles`), each write awaited, staged into a
 *       sibling directory and swapped in only when every locale succeeded without errors, so a failing run never
 *       clobbers the last valid index and stale fragments from deleted pages are removed.
 *
 * Invariants, checked by the test each one names:
 *     - Code blocks and tables of code are left out of the index and of excerpts (`browser-bundle.test.ts`).
 *     - Every bundle is complete once `indexSite` returns, a race repeated weekly (`index-site.lab.test.ts`).
 *     - A folder holding anything but bundles is refused, untouched, with or without pages (`index-site.test.ts`).
 *     - A page given as a function is read once the one before it is (`index-site.test.ts`).
 *     - An unchanged site gives the same files, however long each page takes to read (`index-site.test.ts`).
 *     - Removing the scripts never takes the text around them away (`browser-bundle.test.ts`).
 *     - Empty pages are reported without overwriting existing bundles (`index-site.test.ts`).
 */
import { randomUUID } from 'node:crypto';
import { access, mkdir, mkdtemp, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';

import { createTypeError } from '@figatellultimate/core';
import * as pagefind from 'pagefind';

import { withMarkers, type SearchPage } from './markers.js';

export { SORT_KEYS, type SearchPage } from './markers.js';

/** Why a page could not be indexed; the CLI turns it into a diagnostic. */
export interface SearchProblem {
  readonly code: 'empty-search-content' | 'pagefind-error' | 'foreign-output';
  /** The page's URL; `null` when the problem is the whole index's. */
  readonly url: string | null;
  readonly message?: string | undefined;
}

/** What an indexing did: per locale, the pages and words indexed; and every problem. */
export interface IndexedSite {
  /** Per locale: pages and unique words indexed. */
  readonly locales: Readonly<Record<string, { readonly pages: number; readonly words: number }>>;
  readonly problems: readonly SearchProblem[];
}

const BODY = /<([a-zA-Z][\w-]*)\b[^>]*\sdata-pagefind-body(?=[\s=>]|\/>)[^>]*>/;

/** Pages sent to Pagefind whose answer is still awaited, at most. */
const SENT_AHEAD = 4;

/** Files of a bundle written at the same time: thousands of small ones, one per page. */
const WRITTEN_TOGETHER = 8;

/** A comment, or a whole `<script>` or `<style>`: the first to open wins, so a tag named in a comment opens nothing. */
const UNREAD = /<!--[\s\S]*?(?:-->|$)|<(script|style)\b[\s\S]*?<\/\1\s*>/gi;

/** The page's HTML without its scripts and styles. Comments stay: React writes some between two parts of a word. */
const lightened = (html: string): string =>
  html.replace(UNREAD, (match, tag?: string) => (tag === undefined ? match : ''));

/** Every `<pre>` opening tag. */
const CODE = /<pre(?:\s[^>]*?)?>/gi;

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
    .replace(CODE, (tag) => (ignored(tag) ? tag : `<pre data-pagefind-ignore${tag.slice('<pre'.length)}`))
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
  const stripped = lightened(html)
    .replace(/<pre\b[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, '')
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

/** Files an operating system leaves in any folder it shows. */
const SYSTEM_FILES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

/** The names in the output folder that are no Pagefind bundle: replacing the folder would delete them. */
async function foreignNames(outputDirectory: string): Promise<string[]> {
  const names = await readdir(outputDirectory).catch((error: unknown) => {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return [];

    throw error;
  });

  const foreign = await Promise.all(
    names
      .filter((name) => !SYSTEM_FILES.has(name))
      .map((name) =>
        access(join(outputDirectory, name, 'pagefind-entry.json')).then(
          () => [],
          () => [name],
        ),
      ),
  );

  return foreign.flat().sort();
}

/**
 * Resolves `segment` inside `root`, refusing a null byte or a path that leaves `root` (`..`, an absolute path): a
 * locale or a file path from Pagefind never writes outside the staging directory.
 *
 * @throws {TypeError} When `segment` holds a null byte or resolves outside `root`.
 */
function assertContained(root: string, segment: string, label: string): string {
  if (segment.includes('\0'))
    throw createTypeError(
      'invalid-filesystem-path',
      `${label} must not contain null bytes. Pass a clean relative path segment.`,
    );

  const base = resolve(root);
  const prefix = base.endsWith(sep) ? base : `${base}${sep}`;
  const destination = resolve(base, segment);

  if (!destination.startsWith(prefix))
    throw createTypeError(
      'invalid-filesystem-path',
      `${label} escapes its output directory: "${segment}". Pass a path contained within the output directory.`,
    );

  return destination;
}

/**
 * Writes every locale's bundle into one sibling staging directory and swaps it into `outputDirectory` with backup and
 * rollback so stale locales are removed and an I/O error never clobbers the last valid index.
 */
async function writeBundles(
  outputDirectory: string,
  bundles: readonly {
    readonly locale: string;
    readonly files: readonly { readonly path: string; readonly content: Uint8Array }[];
  }[],
): Promise<void> {
  const target = resolve(outputDirectory);
  const parent = dirname(target);

  await mkdir(parent, { recursive: true });
  const staging = await mkdtemp(join(parent, '.pagefind-stage-'));
  let backup: string | undefined;

  try {
    for (const bundle of bundles) {
      const localeDirectory = assertContained(staging, bundle.locale, 'Pagefind locale');

      await mkdir(localeDirectory, { recursive: true });

      const destinations = bundle.files.map((file) => ({
        destination: assertContained(localeDirectory, file.path, 'Pagefind file path'),
        content: file.content,
      }));

      const folders = new Set(destinations.map((item) => dirname(item.destination)));

      for (const path of folders) await mkdir(path, { recursive: true });

      const queue = destinations.values();

      const write = async (): Promise<void> => {
        for (const file of queue) await writeFile(file.destination, file.content);
      };

      await Promise.all(Array.from({ length: WRITTEN_TOGETHER }, write));
    }

    const candidate = join(parent, `.pagefind-prev-${randomUUID()}`);

    try {
      await rename(target, candidate);
      backup = candidate;
    } catch (error) {
      if (!(error instanceof Error) || !('code' in error) || error.code !== 'ENOENT') throw error;
    }

    await rename(staging, target);
  } catch (error) {
    if (backup !== undefined) {
      await rename(backup, target).catch(() => undefined);
    }

    await rm(staging, { recursive: true, force: true });
    throw error;
  }

  if (backup !== undefined) await rm(backup, { recursive: true, force: true });
}

/**
 * Indexes built pages with Pagefind's Node API.
 *
 * @param input - The pages (URL, locale, collection, HTML, sort keys) and the output folder.
 * @returns Per locale, the pages and unique words indexed, written to `<outputDirectory>/<locale>/` with the locale's
 *   language forced for its stemming. Every problem is returned too: a page without a `data-pagefind-body` element or
 *   without indexed words is reported, never skipped silently. An output folder holding anything else is refused.
 *
 * @example
 * const { locales, problems } = await indexSite({ pages, outputDirectory: 'public/pagefind' });
 */
export async function indexSite(input: {
  readonly pages: readonly SearchPage[];
  readonly outputDirectory: string;
}): Promise<IndexedSite> {
  const foreign = await foreignNames(input.outputDirectory);

  if (foreign.length > 0) {
    const shown = foreign.slice(0, 3).join(', ');

    return {
      locales: {},
      problems: [{ code: 'foreign-output', url: null, message: foreign.length > 3 ? `${shown}, and more` : shown }],
    };
  }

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
        problems.push({ code: 'pagefind-error', url: null, message: created.errors.join('; ') });
        continue;
      }

      let count = 0;
      let words = 0;

      const sent: { readonly url: string; readonly answer: ReturnType<typeof index.addHTMLFile> }[] = [];

      const settle = async (): Promise<void> => {
        const oldest = sent[0];

        if (oldest === undefined) return;

        const added = await oldest.answer;

        sent.shift();

        if (added.errors.length > 0) {
          problems.push({ code: 'pagefind-error', url: oldest.url, message: added.errors.join('; ') });
        } else {
          count += 1;
          words += added.file.uniqueWords;
        }
      };

      try {
        for (const page of pages) {
          const html = lightened(typeof page.html === 'string' ? page.html : await page.html());
          const text = indexableText(html);

          if (text === undefined || !/[\p{L}\p{N}]/u.test(text)) {
            problems.push({ code: 'empty-search-content', url: page.url });
            continue;
          }

          if (sent.length === SENT_AHEAD) await settle();

          const content = withMarkers({ ...page, html: withoutCode(html) });

          sent.push({ url: page.url, answer: index.addHTMLFile({ url: page.url, content }) });
        }

        while (sent.length > 0) await settle();
      } finally {
        // After a failure, Pagefind is closed: the answers still awaited would be rejected with nobody to read them.
        await Promise.allSettled(sent.map(({ answer }) => answer));
      }

      const built = await index.getFiles();

      if (built.errors.length > 0)
        problems.push({ code: 'pagefind-error', url: null, message: built.errors.join('; ') });
      else ready.push({ locale, files: built.files });

      await index.deleteIndex();
      locales[locale] = { pages: count, words };
    }

    if (problems.length === 0) {
      await writeBundles(input.outputDirectory, ready);
    }
  } finally {
    await pagefind.close();
  }

  return { locales, problems };
}
