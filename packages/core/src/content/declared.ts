/**
 * What the configuration declares, compared with what the content holds: the extensions both sides must list, and
 * the frontmatter fields an option names.
 *
 * Key design decisions:
 *     - Extensions are declared twice, in the config (`extensions`) and in the content source's own selection: a
 *       difference is an error, since files someone wrote would be left out of the site.
 *     - One diagnostic per collection and extension, never one per file: the mistake is in the declaration.
 *     - A field no file writes is only reported when a file writes a close name: a site without a draft yet is right,
 *       a site whose drafts write `isDraft` while `draft` names `draft` publishes them.
 *     - Fields are read before and after the schema: one that strips unknown fields would hide the misnamed one.
 *     - A field files write and the schema strips is reported too, when an option names it: the files are right and the
 *       option as well, yet a series loses its parts, or a draft is published, with nothing else to say so.
 *
 * Invariants, checked by `declared.test.ts`:
 *     - A file the source selects is never reported as an extension's mismatch when the config lists its extension.
 *     - A field another option of the collection names is never suggested.
 */
import type { Collection } from '../declarations/collection.js';
import type { Taxonomy } from '../declarations/taxonomy.js';
import type { SourceInput } from '../paths/analyze.js';
import { DEFAULT_EXTENSIONS } from '../paths/parse/context.js';
import { diagnostic, type Diagnostic, type ExtensionMismatchDiagnostic } from '../shared/diagnostics.js';
import { damerauLevenshtein } from '../shared/suggest.js';

/**
 * A file's own extension, whatever the config lists.
 *
 * @param sourcePath - A collection-relative POSIX path.
 * @returns The extension with its dot; `''` for a file without one, a dotfile included.
 */
export const fileExtension = (sourcePath: string): string => /[^/](\.[^./]+)$/.exec(sourcePath)?.[1] ?? '';

/**
 * Whether the config's extensions make a file a content file.
 *
 * @param source - A listed file.
 * @param extensions - The extensions of the config; `.mdx` when left out.
 * @returns Whether its extension is listed.
 */
export const isContentFile = (
  { sourcePath }: SourceInput,
  extensions: readonly string[] = DEFAULT_EXTENSIONS,
): boolean => extensions.includes(fileExtension(sourcePath));

/** What `extensionMismatches` compares. */
interface ExtensionMismatchesInput {
  /** Every listed file. */
  readonly sources: readonly SourceInput[];
  /** The extensions of the config; `.mdx` when left out. */
  readonly extensions: readonly string[] | undefined;
  /** Whether the content source's own selection takes a file. */
  readonly selects: (source: SourceInput) => boolean;
}

/**
 * The extensions only one side reads, per collection.
 *
 * @param input - The listed files, the config's extensions, and the content source's selection.
 * @returns One error per collection and extension: files the source takes and the config ignores, or files the config
 *   lists and the source takes none of.
 *
 * @example
 * extensionMismatches({ sources, extensions: ['.mdx'], selects: () => true });
 */
export function extensionMismatches(input: ExtensionMismatchesInput): ExtensionMismatchDiagnostic[] {
  const { sources, extensions = DEFAULT_EXTENSIONS, selects } = input;
  const groups = new Map<string, { collection: string; extension: string; files: number; selected: number }>();

  for (const source of sources) {
    const extension = fileExtension(source.sourcePath);

    if (extension === '') continue;

    const id = `${source.collection}\0${extension}`;
    const group = groups.get(id) ?? { collection: source.collection, extension, files: 0, selected: 0 };

    group.files += 1;

    if (selects(source)) group.selected += 1;

    groups.set(id, group);
  }

  return [...groups.values()].flatMap(({ collection, extension, files, selected }) => {
    const listed = extensions.includes(extension);

    if (listed ? selected > 0 : selected === 0) return [];

    return [
      diagnostic({
        code: 'extension-mismatch',
        severity: 'error',
        collection,
        sourcePath: null,
        data: {
          extension,
          files: listed ? files : selected,
          missingFrom: listed ? 'source' : 'config',
          extensions: [...extensions],
        },
        suggestions: [],
      }),
    ];
  });
}

/** The frontmatter fields a collection's options name, each with its option. */
function declaredFields(
  collection: Collection,
  taxonomies: Readonly<Record<string, Taxonomy>>,
): (readonly [option: string, field: string])[] {
  const { draft, shared, metadata, llms, references, related } = collection;

  const named: readonly (readonly [string, string | null | undefined])[] = [
    ['draft', draft],
    ...shared.map((field) => ['shared', field] as const),
    ...Object.entries(metadata)
      .filter(([name]) => name !== 'type' && name !== 'schema')
      .map(([name, field]) => [`metadata.${name}`, field] as const),
    ['llms.exclude', llms?.exclude],
    ...Object.keys(references).map((field) => ['references', field] as const),
    ...Object.values(references).map((taxonomy) => ['ordered', taxonomies[taxonomy]?.ordered] as const),
    ['related.field', related !== null && 'field' in related ? related.field : undefined],
  ];

  return named.flatMap(([option, field]) => (typeof field === 'string' ? [[option, field] as const] : []));
}

/** A field's name without what people vary: its case, its separators, a leading `is` or `has`, a plural. */
const stemOf = (field: string): string =>
  field
    .replace(/^(?:is|has)(?=[A-Z_-])/, '')
    .replace(/[_-]/g, '')
    .toLowerCase()
    .replace(/s$/, '');

/** Whether two names are probably the same field: the same stem, or a typo in it. */
function isClose(a: string, b: string): boolean {
  const [left, right] = [stemOf(a), stemOf(b)];
  const length = Math.min(left.length, right.length);

  return left === right || (length >= 5 && damerauLevenshtein(left, right) <= (length >= 8 ? 2 : 1));
}

/**
 * The fields an option names and no file writes, when a file writes a close name.
 *
 * @param collections - The collections.
 * @param taxonomies - The taxonomies they reference, whose `ordered` names a field too.
 * @param written - Every field the files of each collection write, or their schema fills in.
 * @returns One warning per option and field, with the close names.
 *
 * @example
 * unwrittenFields({ blog }, {}, new Map([['blog', new Set(['title', 'isDraft'])]]));
 */
export function unwrittenFields(
  collections: Readonly<Record<string, Collection>>,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  written: ReadonlyMap<string, ReadonlySet<string>>,
): Diagnostic[] {
  return Object.entries(collections).flatMap(([name, collection]) => {
    const fields = written.get(name) ?? new Set<string>();
    const declared = declaredFields(collection, taxonomies);
    const names = new Set(declared.map(([, field]) => field));
    const free = [...fields].filter((field) => !names.has(field)).sort();

    return declared.flatMap(([option, field]) => {
      const suggestions = fields.has(field) ? [] : free.filter((candidate) => isClose(field, candidate));

      if (suggestions.length === 0) return [];

      return [
        diagnostic({
          code: 'unwritten-field',
          severity: 'warning',
          collection: name,
          sourcePath: null,
          data: { option, field },
          suggestions,
        }),
      ];
    });
  });
}

/**
 * The fields an option names and files write, which no document has once its schema has read it.
 *
 * @param collections - The collections.
 * @param taxonomies - The taxonomies they reference, whose `ordered` names a field too.
 * @param written - The fields each collection's valid files write.
 * @param read - The fields its documents have, after the schema.
 * @returns One warning per option and field.
 *
 * @example
 * strippedFields({ blog }, {}, new Map([['blog', new Set(['series'])]]), new Map([['blog', new Set(['title'])]]));
 */
export function strippedFields(
  collections: Readonly<Record<string, Collection>>,
  taxonomies: Readonly<Record<string, Taxonomy>>,
  written: ReadonlyMap<string, ReadonlySet<string>>,
  read: ReadonlyMap<string, ReadonlySet<string>>,
): Diagnostic[] {
  return Object.entries(collections).flatMap(([name, collection]) =>
    declaredFields(collection, taxonomies)
      .filter(([, field]) => written.get(name)?.has(field) === true && read.get(name)?.has(field) !== true)
      .map(([option, field]) =>
        diagnostic({
          code: 'stripped-field',
          severity: 'warning',
          collection: name,
          sourcePath: null,
          data: { option, field },
          suggestions: [],
        }),
      ),
  );
}
