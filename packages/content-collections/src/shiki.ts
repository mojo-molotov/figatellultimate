/**
 * Code blocks colored by Shiki, with the languages the site chooses to load (`mdx.highlight.languages`).
 *
 *     a page's tree ──> the languages its code names ──> those missing, loaded with what they embed ──> Shiki's plugin
 *
 * Shiki has more than 300 languages and loads them all at the start of a build by default, where a site uses a dozen.
 *
 * Key design decisions:
 *     - `'auto-optimized'` reads the languages in the page being compiled, not in the files of a folder: exactly the
 *       content the site publishes is read, whatever its extension, nothing is read twice, a page served from the
 *       cache loads nothing, and a language a page starts using during a watch is loaded then.
 *     - A language comes with every language it can embed (`vue` with its `scss`, `md` with its fences), also those
 *       Shiki leaves out by default: a block has the same colors in every mode, whatever was loaded before it.
 *       Rejected: Shiki's own `lazy` option, which leaves embedded code uncolored until another page loads its
 *       language, so that a page's colors depend on the order of the compilation.
 *     - No time limit per line: Shiki stops coloring one after 500 ms by default, so that a busy machine would build
 *       a page with other colors than the next build.
 *     - A fixed list is a commitment: a block in a language it leaves out is an error, where Shiki would leave the
 *       block without colors and say nothing. A language Shiki does not know stays uncolored, as with `'auto'`.
 *
 * Invariants, checked by `shiki.test.ts`:
 *     - A page has the same colors whatever the mode, whatever was compiled before it, and however slow the machine.
 *     - Fence labels stay outside the code and the selected lines retain their syntax colors.
 *     - A fixed list names each language once, aliases included.
 */
import { createTypeError, FigatellultimateError, type MdxHighlightLanguages } from '@figatellultimate/core';
import type { RehypeShikiCoreOptions } from '@shikijs/rehype/core';
import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import {
  bundledLanguages,
  bundledLanguagesInfo,
  getSingletonHighlighter,
  isSpecialLang,
  type BundledLanguage,
  type ShikiTransformer,
} from 'shiki';

/** Other plugins and tab groups share the fence metadata. Only a JSON object can opt into these annotations. */
const annotateFence: ShikiTransformer = {
  name: 'figatellultimate:annotations',
  pre(node) {
    const raw = this.options.meta?.__raw?.trim();

    if (!raw?.startsWith('{')) return;

    let metadata: unknown;

    try {
      metadata = JSON.parse(raw);
    } catch {
      return;
    }

    if (typeof metadata !== 'object' || metadata === null) return;

    const filename = 'filename' in metadata ? metadata.filename : undefined;

    if (typeof filename === 'string' && filename.trim() !== '') node.properties['data-filename'] = filename;

    if (!('highlight' in metadata) || !Array.isArray(metadata.highlight)) return;

    for (const number of metadata.highlight) {
      if (typeof number !== 'number' || !Number.isInteger(number) || number < 1) continue;

      const line = this.lines[number - 1];

      if (!line) continue;

      this.addClassToHast(line, 'highlighted');
      line.properties.role = 'mark';
    }
  },
};

/** A page's highlighting, as unified runs it. */
type Highlighting = ReturnType<typeof rehypeShikiFromHighlighter>;

/** The options of `rehypeHighlight`: Shiki's own (`themes`, `inline`, `transformers`…), and the languages to load. */
export type RehypeHighlightOptions = RehypeShikiCoreOptions & {
  /** `config.mdx?.highlight?.languages`; `'auto'` by default. */
  readonly languages?: MdxHighlightLanguages | undefined;
  /** Other names for a language, e.g. `{ env: 'dotenv' }`. */
  readonly langAlias?: Record<string, string> | undefined;
};

/** A list whose repeated names become `never`, which no name is assignable to. */
type Distinct<Names extends readonly unknown[], Seen = never> = Names extends readonly [infer First, ...infer Rest]
  ? readonly [First extends Seen ? never : First, ...Distinct<Rest, Seen | First>]
  : Names;

interface HighlightNode {
  readonly type: string;
  readonly tagName?: string | undefined;
  readonly value?: unknown;
  readonly properties?: { readonly className?: unknown } | undefined;
  readonly children?: readonly HighlightNode[] | undefined;
}

/** A code block of a page is in a language the fixed list of `mdx.highlight.languages` leaves out. */
export class UnlistedLanguageError extends FigatellultimateError {
  override readonly name = 'UnlistedLanguageError';

  /** @param language - The language, as the block names it. */
  constructor(readonly language: string) {
    super(
      'unlisted-code-language',
      `a code block is in "${language}", which \`mdx.highlight.languages\` does not list: add it to the list`,
    );
  }
}

/** Every name of a language, its aliases included, and the name Shiki loads it under. */
const LANGUAGES: ReadonlyMap<string, string> = new Map(
  bundledLanguagesInfo.flatMap(({ id, aliases = [] }) => [id, ...aliases].map((name) => [name, id])),
);

const isBundled = (name: string): name is BundledLanguage => Object.hasOwn(bundledLanguages, name);

/**
 * A fixed list of languages for `mdx.highlight.languages`: names Shiki knows, each language once.
 *
 * @param languages - The languages of the site's code blocks, by any name Shiki gives them.
 * @returns The list, frozen.
 * @throws {TypeError} When two names are the same language (`ts` and `typescript`), or Shiki does not know one.
 *
 * @example
 * mdx: { runtime: 'next', clientComponents: {}, highlight: { languages: shikiLanguages('ts', 'tsx', 'sh') } },
 */
export function shikiLanguages<const Names extends readonly BundledLanguage[]>(
  ...languages: Names & Distinct<Names>
): readonly BundledLanguage[] {
  const named = new Map<string, string>();

  for (const name of languages) {
    const language = LANGUAGES.get(name);

    if (language === undefined)
      throw createTypeError(
        'invalid-shiki-language',
        `shikiLanguages: Shiki has no language "${name}". Use a bundled Shiki language id or alias.`,
      );

    const previous = named.get(language);

    if (previous !== undefined)
      throw createTypeError(
        'invalid-shiki-language',
        previous === name
          ? `shikiLanguages: "${name}" is listed twice.`
          : `shikiLanguages: "${previous}" and "${name}" are the same language, keep one.`,
      );

    named.set(language, name);
  }

  return Object.freeze([...languages]);
}

const textOf = (node: HighlightNode): string =>
  typeof node.value === 'string' ? node.value : (node.children ?? []).map(textOf).join('');

/** The language each piece of code of a page names, as Shiki's plugin reads it. */
function* namedLanguages(node: HighlightNode, inline: boolean): Generator<string> {
  for (const child of node.children ?? []) {
    const code = child.tagName === 'pre' ? child.children?.[0] : undefined;
    const classes = code?.tagName === 'code' ? code.properties?.className : undefined;

    for (const name of Array.isArray(classes) ? classes : [])
      if (typeof name === 'string' && name.startsWith('language-')) yield name.slice('language-'.length);

    const suffix = inline && child.tagName === 'code' ? /.\{:([\w-]+)\}$/.exec(textOf(child))?.[1] : undefined;

    if (suffix !== undefined) yield suffix;

    yield* namedLanguages(child, inline);
  }
}

/** What each language loads, computed once: pages mostly repeat the same few. */
const embedding = new Map<string, Promise<ReadonlySet<BundledLanguage>>>();

/** A language and every one its grammar can embed, the optional ones included, by the names Shiki loads them under. */
function withEmbedded(language: string): Promise<ReadonlySet<BundledLanguage>> {
  const known = embedding.get(language);

  if (known !== undefined) return known;

  const collect = async (): Promise<ReadonlySet<BundledLanguage>> => {
    const found = new Set<BundledLanguage>();
    const pending = [language];

    for (const name of pending) {
      if (!isBundled(name) || found.has(name)) continue;

      found.add(name);

      const { default: grammars } = await bundledLanguages[name]();

      for (const { embeddedLangsLazy = [] } of grammars)
        pending.push(...embeddedLangsLazy.map((embedded) => LANGUAGES.get(embedded) ?? embedded));
    }

    return found;
  };

  const collected = collect();

  embedding.set(language, collected);

  return collected;
}

/**
 * Colors code blocks with Shiki, loading the languages `mdx.highlight.languages` asks for.
 *
 * @param options - Shiki's options (`themes`, `defaultColor`…) and the languages to load.
 * @returns A transformer replacing each code block of a page with its colored version.
 * @throws {UnlistedLanguageError} On a page with a block in a language a fixed list leaves out, unless a
 *   `fallbackLanguage` is given.
 *
 * @example
 * rehypePlugins: [
 *   [
 *     rehypeHighlight,
 *     { languages: config.mdx?.highlight?.languages, themes: { light: 'github-light', dark: 'github-dark' } },
 *   ],
 * ],
 */
export function rehypeHighlight(options: RehypeHighlightOptions): (...page: Parameters<Highlighting>) => Promise<void> {
  const { languages = 'auto', langAlias = {}, ...shiki } = options;

  const themes = ('themes' in shiki ? Object.values(shiki.themes) : [shiki.theme]).filter(
    (theme) => theme !== undefined,
  );

  const canonical = (name: string): string => LANGUAGES.get(langAlias[name] ?? name) ?? name;
  const listed = typeof languages === 'string' ? undefined : new Set(languages.map(canonical));

  const languagesOf = (page: HighlightNode): Iterable<string> => {
    if (languages === 'auto') return LANGUAGES.values();

    const used = [
      ...namedLanguages(page, shiki.inline === 'tailing-curly-colon'),
      ...[shiki.defaultLanguage, shiki.fallbackLanguage].filter((name) => name !== undefined),
    ].filter((name) => !isSpecialLang(name));

    if (listed === undefined) return used.map(canonical);

    const unlisted = used.find((name) => LANGUAGES.has(canonical(name)) && !listed.has(canonical(name)));

    if (unlisted !== undefined && shiki.fallbackLanguage === undefined) throw new UnlistedLanguageError(unlisted);

    return listed;
  };

  return async (...page) => {
    const used = new Set(languagesOf(page[0]));
    const highlighter = await getSingletonHighlighter({ themes, langs: [], langAlias });
    const needed = (await Promise.all([...used].map(withEmbedded))).flatMap((languages) => [...languages]);
    const loaded = new Set(highlighter.getLoadedLanguages());
    const missing = new Set(needed.filter((language) => !loaded.has(language)));

    // Everything is loaded before the page is colored, which is synchronous: no other page can come in between.
    if (missing.size > 0) await highlighter.loadLanguage(...missing);

    await rehypeShikiFromHighlighter(highlighter, {
      tokenizeTimeLimit: 0,
      ...shiki,
      transformers: [annotateFence, ...(shiki.transformers ?? [])],
      lazy: false,
    })(...page);
  };
}
