/**
 * The canonicals written in the frontmatter (`metadata.canonical`): a page naming the address of its original, on
 * another site or on this one.
 *
 *     `canonical: /blog/news/launch` ──> one of the build's pages? ──> `unknown-canonical`, with the closest ones
 *     `canonical` ≠ the page's own   ──> listed, with what search engines are told ──> `canonical-elsewhere`
 *
 * Key design decisions:
 *     - Two ways to treat a copy, chosen with fields that already exist: its canonical sends search engines to the
 *       original, a hint they may ignore; `noindex` (the page's, or its collection's `indexed: false`) hides the copy.
 *       Search engines and publishers disagree on which is best for a republished text: no option settles it here.
 *     - Both may be written: `noindex` wins, and the canonical is kept in the file but not announced, so that a page
 *       never sends two contradictory signals, and a whole collection changes treatment with one line.
 *     - Every copy is listed by the build (information, not a warning): the treatments of a site are read in one place.
 *     - A path is checked against every page the build mounts (entries, reserved ones included, folder and term
 *       pages): an address that leads nowhere would take the page out of search results for nothing.
 *
 * Invariants, checked by `canonical.test.ts`:
 *     - A path no page of the site has is an error.
 *     - Every page whose original is another address is listed, with its treatment.
 *
 * Limitations: the core does not know the site's origin, so an absolute URL is never checked, and a page naming its own
 * address in full is listed as a copy.
 */
import type { Collection } from '../declarations/collection.js';
import type { FolderPage } from '../paths/folders.js';
import type { UrlBuilder } from '../paths/url.js';
import {
  diagnostic,
  type CanonicalElsewhereDiagnostic,
  type UnknownCanonicalDiagnostic,
} from '../shared/diagnostics.js';
import { suggest } from '../shared/suggest.js';
import type { OrderedEntry } from './assemble.js';
import type { TermPage } from './term-pages.js';

/** What `canonicalDiagnostics` reads: the declarations, and every page the build mounts. */
export interface CanonicalInput {
  readonly collections: Readonly<Record<string, Collection>>;
  /** The kept entries, with the canonical each one declares. */
  readonly entries: readonly OrderedEntry[];
  readonly folders: readonly FolderPage[];
  readonly terms: readonly TermPage[];
  /** The project's URL strategy: the address a canonical must name. */
  readonly urls: UrlBuilder;
}

type CanonicalDiagnostic = UnknownCanonicalDiagnostic | CanonicalElsewhereDiagnostic;

/**
 * The declared canonicals: the ones naming no page of the site, and the pages whose original is another address.
 *
 * @param input - The collections, the kept entries, folder pages and term pages, and the URL strategy.
 * @returns For each mounted entry declaring another address than its own, an `unknown-canonical` error when it is a
 *   path no page has, else a `canonical-elsewhere` information.
 *
 * @example
 * canonicalDiagnostics({ collections, entries, folders, terms, urls });
 * // [{ code: 'canonical-elsewhere', sourcePath: 'news/launch.mdx', data: { treatment: 'canonical' }, … }]
 */
export function canonicalDiagnostics(input: CanonicalInput): CanonicalDiagnostic[] {
  const { collections, entries, folders, terms, urls } = input;
  const mounted = entries.filter(({ descriptor }) => collections[descriptor.collection]?.mounted === true);
  const declaring = mounted.filter(({ canonical }) => canonical !== undefined);

  if (declaring.length === 0) return [];

  const pages = new Set([
    ...mounted.map(({ descriptor }) => urls.url(descriptor)),
    ...[...folders, ...terms].map(({ url }) => url),
  ]);

  return declaring.flatMap(({ descriptor, canonical, indexing }): CanonicalDiagnostic[] => {
    if (canonical === undefined || canonical.url === urls.url(descriptor)) return [];

    const { collection, sourcePath } = descriptor;

    if (canonical.url.startsWith('/') && !pages.has(canonical.url)) {
      return [
        diagnostic({
          code: 'unknown-canonical',
          severity: 'error',
          collection,
          sourcePath,
          data: canonical,
          suggestions: suggest(canonical.url, [...pages]),
        }),
      ];
    }

    return [
      diagnostic({
        code: 'canonical-elsewhere',
        severity: 'info',
        collection,
        sourcePath,
        data: { treatment: indexing.indexed ? 'canonical' : 'noindex' },
        suggestions: [],
      }),
    ];
  });
}
