/**
 * Migrations, pure: an entry's path under another locale declaration, and the plan of a migration (moves, URLs that
 * change, redirects). The CLI applies a plan.
 *
 * Invariants, checked by `migration.test.ts`:
 *     - A plan never loses or merges an entry, and redirect tables compose in one hop.
 */
import type { Collection } from '../declarations/collection.js';
import type { Locales, LocaleNotation } from '../declarations/locales.js';
import { diagnostic, type Diagnostic } from '../shared/diagnostics.js';
import { createTypeError } from '../shared/errors.js';
import { err, ok, type Result } from '../shared/result.js';
import { suggest } from '../shared/suggest.js';
import { analyze } from './analyze.js';
import type { EntryDescriptor } from './descriptor.js';
import { entryPathOf, extensionOfPath } from './entry-path.js';
import { folderPagesOf } from './folders.js';
import { sourceOf, type MigrationRedirect } from './redirects.js';
import { createUrlBuilder, type UrlOptions } from './url.js';

/** What a migration changes: the default locale, or the notation (implicit or explicit locale folders). */
export type MigrationTarget =
  | { readonly kind: 'default-locale'; readonly locale: string }
  | { readonly kind: 'notation'; readonly notation: LocaleNotation };

/** A file to move, inside its collection: source paths before and after. */
export interface MigrationMove {
  readonly collection: string;
  readonly from: string;
  readonly to: string;
}

/** A migration's plan: the new declaration, the moves, this migration's redirects and the table to keep. Nothing written. */
export interface MigrationPlan {
  /** The migrated declaration. */
  readonly locales: Locales;
  /** Entries whose source path changes, in descriptor order. */
  readonly moves: readonly MigrationMove[];
  /** Mounted entries whose URL changes (a default-locale change with unprefixed default URLs), sorted. */
  readonly redirects: readonly MigrationRedirect[];
  /** Old URLs another entry uses after the migration: not redirected, it would hide that entry. Sorted. */
  readonly reused: readonly string[];
  /**
   * The redirect table to keep: the previous one composed with this migration's redirects, every old link
   * reaching its page in one hop, no source a live URL. Sorted by source.
   */
  readonly table: readonly MigrationRedirect[];
}

/** Why a migration cannot be planned: an undeclared target locale, or a migrated tree with errors. */
export type MigrationDiagnostic =
  | {
      readonly code: 'migration-unknown-locale';
      readonly severity: 'error';
      readonly data: { readonly locale: string; readonly locales: readonly string[] };
      readonly suggestions: readonly string[];
    }
  | {
      readonly code: 'migration-conflict';
      readonly severity: 'error';
      /** The migrated tree's errors (a collision, for instance), on the paths it would have. */
      readonly data: { readonly diagnostics: readonly Diagnostic[] };
      readonly suggestions: readonly string[];
    };

/** A migration that changes nothing: the target is already the current state. */
export interface MigrationWarning {
  readonly code: 'migration-no-change';
  readonly severity: 'warning';
  readonly data: { readonly target: MigrationTarget };
  readonly suggestions: readonly string[];
}

/** What `planMigration` reads: the declarations, the current entries, the target and the earlier redirect table. */
export interface MigrationInput {
  readonly locales: Locales;
  readonly collections: Readonly<Record<string, Collection>>;
  readonly urls?: UrlOptions | undefined;
  /** The structurally valid entries, from `analyze` on a tree without errors. */
  readonly entries: readonly EntryDescriptor[];
  readonly target: MigrationTarget;
  /** The redirect table of earlier migrations (`redirects.json`), composed with this one's. */
  readonly previous?: readonly MigrationRedirect[] | undefined;
}

const byCode = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Plans a migration of the default locale or of the notation.
 *
 * @param input - The current locales, the collections, the URL options, the entries' descriptors, the target (a new
 *   default locale or notation), and the earlier redirect table.
 * @returns The moves, the new tree analyzed with the migrated declaration, and the redirects (composed with the
 *   earlier ones: one hop, loops dropped; reserved entries never redirected); or the diagnostics failing the plan (a
 *   collision, an overwritten file, an unknown locale folder, an implicit and explicit twin). Writes nothing.
 *
 * @example
 * const plan = planMigration({
 *   locales, collections, entries: analysis.entries,
 *   target: { kind: 'default-locale', locale: 'en' },
 *   previous: redirects,
 * });
 * if (plan.ok) apply(plan.value.moves);
 */
export function planMigration(input: MigrationInput): Result<MigrationPlan, MigrationDiagnostic, MigrationWarning> {
  const { locales, collections, entries, target } = input;

  if (target.kind === 'default-locale' && !locales.list.includes(target.locale)) {
    return err({
      code: 'migration-unknown-locale',
      severity: 'error',
      data: { locale: target.locale, locales: locales.list },
      suggestions: suggest(target.locale, locales.list),
    });
  }

  const migrated: Locales = Object.freeze(
    target.kind === 'default-locale'
      ? { ...locales, default: target.locale }
      : { ...locales, notation: target.notation },
  );

  const unchanged = migrated.default === locales.default && migrated.notation === locales.notation;

  if (unchanged) {
    const empty: MigrationPlan = Object.freeze({
      locales,
      moves: [],
      redirects: [],
      reused: [],
      table: Object.freeze([...(input.previous ?? [])]),
    });

    return ok(empty, [{ code: 'migration-no-change', severity: 'warning', data: { target }, suggestions: [] }]);
  }

  const moves: MigrationMove[] = [];

  const sources = entries.map((entry) => {
    const collection = collections[entry.collection];

    if (collection === undefined) {
      throw createTypeError(
        'undeclared-collection',
        `planMigration: entry of an undeclared collection "${entry.collection}". Declare "${entry.collection}" in collections.`,
      );
    }

    const to = entryPathOf(collection, migrated, entry);

    if (to !== entry.sourcePath)
      moves.push(Object.freeze({ collection: entry.collection, from: entry.sourcePath, to }));

    return { collection: entry.collection, sourcePath: to };
  });

  const seenTargets = new Map<string, string>();
  const pathCollisions: Diagnostic[] = [];

  for (const [index, source] of sources.entries()) {
    const id = `${source.collection}\u0000${source.sourcePath}`;
    const first = seenTargets.get(id);
    const original = entries[index];

    if (first !== undefined && original !== undefined) {
      pathCollisions.push({
        code: 'key-collision',
        severity: 'error',
        collection: source.collection,
        sourcePath: source.sourcePath,
        data: { key: original.key, locale: original.locale, others: [first] },
        suggestions: [],
      });
    } else if (original !== undefined) {
      seenTargets.set(id, original.sourcePath);
    }
  }

  const newUrls = createUrlBuilder(migrated, input.urls);
  // The moved tree read with its own files' extensions (`.md` included, when the project reads them).
  const extensions = [...new Set(sources.map((source) => extensionOfPath(source.sourcePath)))];
  const analysis = analyze({ locales: migrated, collections, sources, urls: newUrls, extensions });

  const analyzedByPath = new Map(
    analysis.entries.map((entry) => [`${entry.collection}\u0000${entry.sourcePath}`, entry]),
  );

  const identityErrors = entries.flatMap((original, index): Diagnostic[] => {
    const target = sources[index];

    const analyzed =
      target === undefined ? undefined : analyzedByPath.get(`${target.collection}\u0000${target.sourcePath}`);

    if (target === undefined || analyzed === undefined) return [];

    const expected = {
      locale: original.locale,
      key: original.key,
      route: original.route,
      segments: original.segments,
    };

    const same =
      analyzed.locale === original.locale &&
      analyzed.key === original.key &&
      analyzed.route === original.route &&
      Object.keys(original.segments).length === Object.keys(analyzed.segments).length &&
      Object.entries(original.segments).every(([name, value]) => analyzed.segments[name] === value);

    return same
      ? []
      : [
          diagnostic({
            code: 'migration-identity',
            severity: 'error',
            collection: original.collection,
            sourcePath: target.sourcePath,
            data: {
              expected,
              found: {
                locale: analyzed.locale,
                key: analyzed.key,
                route: analyzed.route,
                segments: analyzed.segments,
              },
            },
            suggestions: [],
          }),
        ];
  });

  const errors = [...pathCollisions, ...identityErrors, ...analysis.diagnostics.filter((d) => d.severity === 'error')];

  if (errors.length > 0 || analysis.entries.length !== entries.length) {
    return err({ code: 'migration-conflict', severity: 'error', data: { diagnostics: errors }, suggestions: [] });
  }

  // URLs only depend on an entry's locale and route, which a migration keeps: compare both strategies.
  const oldUrls = createUrlBuilder(locales, input.urls);
  const oldFolders = folderPagesOf({ locales, collections, urls: oldUrls, entries });
  const newFolders = folderPagesOf({ locales: migrated, collections, urls: newUrls, entries });

  const folderIdOf = (page: (typeof oldFolders)[number]): string =>
    `${page.collection}\u0000${page.locale}\u0000${page.level ?? ''}\u0000${page.route}\u0000${String(page.page)}`;

  const newFolderUrlById = new Map(newFolders.map((page) => [folderIdOf(page), page.url]));

  const used = new Set([
    ...entries.filter((entry) => collections[entry.collection]?.mounted !== false).map((entry) => newUrls.url(entry)),
    ...newFolders.map((page) => page.url),
  ]);

  const redirects: MigrationRedirect[] = [];
  const reused = new Set<string>();

  for (const entry of entries) {
    if (entry.reserved || collections[entry.collection]?.mounted === false) continue;

    const from = oldUrls.url(entry);
    const to = newUrls.url(entry);

    if (from === to) continue;

    if (used.has(from)) reused.add(from);
    else redirects.push(Object.freeze({ from, to }));
  }

  for (const folder of oldFolders) {
    const to = newFolderUrlById.get(folderIdOf(folder));

    if (to === undefined || folder.url === to) continue;

    if (used.has(folder.url)) reused.add(folder.url);
    else redirects.push(Object.freeze({ from: folder.url, to }));
  }

  return ok(
    Object.freeze({
      locales: migrated,
      moves: Object.freeze(moves),
      redirects: Object.freeze(redirects.sort((a, b) => byCode(a.from, b.from))),
      reused: Object.freeze([...reused].sort(byCode)),
      table: compose(input.previous ?? [], redirects, used),
    }),
  );
}

/**
 * An earlier table followed by this migration's redirects: earlier targets that moved follow them (one hop), their query
 * and fragment kept, sources that are live URLs again are dropped (loops vanish), this migration's redirects win on a
 * shared source. Addresses compare as Next matches them (`sourceOf`): the earlier table may be written by hand. What is
 * wrong in it (two rules for one address, a source with a query) stays as it is, in its order, for the build to report:
 * a migration never drops a rule without a word.
 */
function compose(
  previous: readonly MigrationRedirect[],
  current: readonly MigrationRedirect[],
  live: ReadonlySet<string>,
): readonly MigrationRedirect[] {
  const next = new Map(current.map((redirect) => [sourceOf(redirect.from), redirect]));
  const served = new Set([...live].map(sourceOf));

  const follow = (to: string): string => {
    const moved = next.get(sourceOf(to));

    const rest = to.search(/[?#]/);

    return moved === undefined ? to : `${moved.to}${rest === -1 ? '' : to.slice(rest)}`;
  };

  const kept = previous
    .filter(({ from }) => /[?#]/.test(from) || !next.has(sourceOf(from)))
    .map(({ from, to }) => ({ from, to: follow(to) }));

  return Object.freeze(
    [...kept, ...next.values()]
      .filter(({ from, to }) => /[?#]/.test(from) || (sourceOf(from) !== sourceOf(to) && !served.has(sourceOf(from))))
      .map(({ from, to }) => Object.freeze({ from, to }))
      // By address: two rules for one keep their order, which says which of them is served.
      .sort((a, b) => byCode(sourceOf(a.from), sourceOf(b.from))),
  );
}
