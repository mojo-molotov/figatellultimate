/**
 * Redirect validation, unredirected-rename detection, and hosting-target formatters for `redirects.json` tables.
 *
 *     redirects + mountedUrls ──> validateRedirects       ──> frozen RedirectIssue[]
 *     renames + redirects     ──> findUnredirectedRenames ──> frozen MigrationRedirect[]
 *     redirects               ──> formatRedirectsFile     ──> Netlify / Cloudflare `_redirects` text
 *                             └─> formatVercelRedirects   ──> `vercel.json` redirects array
 *
 * Key design decision: every check of a source compares addresses as Next matches a redirect (`sourceOf`), which was
 * read from its server and not guessed: the path a browser sends, percent-encoded, without query nor final slash, in
 * any letter case. Compared as written, `/About` or `/about/` to `/about` passed, and the page never opened.
 *
 * Invariants, checked by `redirects.test.ts`:
 *     - Duplicate sources, invalid paths, self-loops, multi-hop cycles, chains and missing internal targets are all
 *       reported deterministically without mutating inputs.
 *     - Hosting formatters preserve order and return deterministic text/frozen arrays.
 */

/** A permanent redirect from an old URL to its new one. */
export interface MigrationRedirect {
  readonly from: string;
  readonly to: string;
}

/** Category of problem detected in a redirect table. */
export type RedirectIssueKind = 'invalid' | 'duplicate' | 'loop' | 'chain' | 'missing-target';

/** One validation problem found in a redirect table. */
export interface RedirectIssue {
  readonly kind: RedirectIssueKind;
  readonly from: string;
  readonly to: string;
  readonly message: string;
  /** Where a `chain` ends: the address to redirect to directly. */
  readonly end?: string | undefined;
}

/** One entry for a `vercel.json` `redirects` array. */
export interface VercelRedirect {
  readonly source: string;
  readonly destination: string;
  readonly permanent: boolean;
}

function isExternalUrl(value: string): boolean {
  return value.startsWith('https://') || value.startsWith('http://');
}

function isValidPath(value: string): boolean {
  return value.startsWith('/') && !value.includes('\n') && !value.includes('\r');
}

/**
 * The path a browser sends for an address of the site: percent-encoded, without query, fragment nor final slash. What
 * is already encoded stays so. Written without `URL`, which the core's types leave out.
 *
 * @param address - An address, from its first `/`; a full address is returned as it is.
 * @returns The path, its letter case kept.
 *
 * @example
 * requestPath('/café/?a=1'); // '/caf%C3%A9'
 */
export function requestPath(address: string): string {
  if (!address.startsWith('/')) return address;

  return (address.split(/[?#]/)[0] ?? '')
    .replace(/(?<=.)\/$/, '')
    .replace(/\p{Cs}/gu, '\uFFFD')
    .replace(/[^!-~]|["<>`{}]/gu, encodeURIComponent);
}

/**
 * What tells whether two addresses are one for a redirect: Next matches a source in any letter case.
 *
 * @param address - An address of the site.
 * @returns The same text for every writing of one address.
 *
 * @example
 * sourceOf('/About/') === sourceOf('/about'); // true
 */
export function sourceOf(address: string): string {
  return requestPath(address).toLowerCase();
}

/**
 * Validates a redirect table for invalid paths, duplicate sources, loops, chains, and missing internal targets.
 *
 * @param table - Redirect entries (`{ from, to }`).
 * @param mountedUrls - Optional set or list of live site URLs used to detect missing internal targets.
 * @returns Frozen array of validation issues; empty when the table is valid.
 *
 * @example
 * const issues = validateRedirects([{ from: '/old', to: '/new' }], ['/new']);
 */
export function validateRedirects(
  table: readonly MigrationRedirect[],
  mountedUrls?: ReadonlySet<string> | readonly string[],
): readonly RedirectIssue[] {
  const issues: RedirectIssue[] = [];
  const bySource = new Map<string, MigrationRedirect>();
  const live = mountedUrls === undefined ? undefined : new Set(Array.from(mountedUrls, requestPath));

  for (const entry of table) {
    const { from, to } = entry;

    if (!isValidPath(from) || (!isValidPath(to) && !isExternalUrl(to))) {
      issues.push(
        Object.freeze({
          kind: 'invalid',
          from,
          to,
          message: `Redirect "${from}" -> "${to}" must use a leading "/" path (or http(s):// destination).`,
        }),
      );
      continue;
    }

    if (/[?#]/.test(from)) {
      issues.push(
        Object.freeze({
          kind: 'invalid',
          from,
          to,
          message: `Redirect source "${from}" must be a path alone: hosts match it without its query or fragment.`,
        }),
      );
      continue;
    }

    if (bySource.has(sourceOf(from))) {
      issues.push(
        Object.freeze({
          kind: 'duplicate',
          from,
          to,
          message: `Duplicate redirect source "${from}".`,
        }),
      );
      continue;
    }

    bySource.set(sourceOf(from), entry);
  }

  for (const [source, { from, to }] of bySource.entries()) {
    const target = sourceOf(to);

    if (source === target) {
      issues.push(
        Object.freeze({
          kind: 'loop',
          from,
          to,
          message: `Redirect loop: "${from}" redirects to itself.`,
        }),
      );
      continue;
    }

    const visited = new Set<string>([source]);
    let end = to;
    let looped = false;

    for (let next = bySource.get(target); next !== undefined; next = bySource.get(sourceOf(end))) {
      if (visited.has(sourceOf(end))) {
        looped = true;
        break;
      }

      visited.add(sourceOf(end));
      end = next.to;
    }

    if (looped) {
      issues.push(
        Object.freeze({
          kind: 'loop',
          from,
          to,
          message: `Redirect loop detected starting at "${from}" -> "${to}".`,
        }),
      );
      continue;
    }

    if (bySource.has(target)) {
      issues.push(
        Object.freeze({
          kind: 'chain',
          from,
          to,
          message: `Redirect chain: "${from}" -> "${to}" -> "${end}". Point "${from}" directly to "${end}".`,
          end,
        }),
      );
    }

    if (live !== undefined && !isExternalUrl(to) && !bySource.has(target) && !live.has(requestPath(to))) {
      issues.push(
        Object.freeze({
          kind: 'missing-target',
          from,
          to,
          message: `Redirect target "${to}" (from "${from}") does not match any mounted URL.`,
        }),
      );
    }
  }

  return Object.freeze(issues);
}

/**
 * Finds renamed URLs that have no corresponding redirect entry in `table`.
 *
 * @param renames - Observed `{ from, to }` URL changes from moved/renamed content files.
 * @param table - Declared redirect table (`redirects.json`).
 * @returns Frozen array of renames missing from `table`.
 *
 * @example
 * const missing = findUnredirectedRenames([{ from: '/old-slug', to: '/new-slug' }], []);
 */
export function findUnredirectedRenames(
  renames: readonly MigrationRedirect[],
  table: readonly MigrationRedirect[],
): readonly MigrationRedirect[] {
  const covered = new Set(table.map((entry) => sourceOf(entry.from)));

  return Object.freeze(
    renames.filter(({ from, to }) => sourceOf(from) !== sourceOf(to) && !covered.has(sourceOf(from))),
  );
}

/**
 * Formats a redirect table as a Netlify / Cloudflare Pages `_redirects` file.
 *
 * @param table - Validated redirect entries.
 * @param status - HTTP redirect status code (default `301`).
 * @returns Multi-line `_redirects` text ending with a newline (empty string when `table` is empty).
 *
 * @example
 * const text = formatRedirectsFile([{ from: '/old', to: '/new' }]);
 */
export function formatRedirectsFile(table: readonly MigrationRedirect[], status = 301): string {
  if (table.length === 0) return '';

  return `${table.map((entry) => `${entry.from} ${entry.to} ${String(status)}`).join('\n')}\n`;
}

/**
 * Formats a redirect table as a frozen `vercel.json` `redirects` array.
 *
 * @param table - Validated redirect entries.
 * @param permanent - Whether redirects are permanent (default `true`).
 * @returns Frozen array of `{ source, destination, permanent }` entries.
 *
 * @example
 * const rules = formatVercelRedirects([{ from: '/old', to: '/new' }]);
 */
export function formatVercelRedirects(
  table: readonly MigrationRedirect[],
  permanent = true,
): readonly VercelRedirect[] {
  return Object.freeze(table.map((entry) => Object.freeze({ source: entry.from, destination: entry.to, permanent })));
}
