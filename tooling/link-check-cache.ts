/**
 * Pure cache helper for polite external link checks: stores check results with explicit expiry timestamps and
 * enforces bounded retry-delay calculation without performing network I/O.
 *
 *     cached entry + ttl + now ──> readCachedLink / writeCachedLink ──> fresh result or miss
 *     attempt index            ──> nextRetryDelayMs                 ──> bounded backoff delay
 *
 * Key design decisions:
 *     - Pure and deterministic: callers pass `nowMs` explicitly so expiry behavior is tested without timers.
 *     - Bounded exponential backoff (`maxDelayMs`) prevents unbounded retries or hammering remote hosts.
 *
 * Invariants, checked by `link-check-cache.test.ts`:
 *     - Expired entries return `undefined` once `nowMs >= checkedAtMs + ttlMs`.
 *     - `nextRetryDelayMs` never exceeds `maxDelayMs` and rejects negative attempts or non-positive bounds.
 */

import { withoutCode } from '../packages/core/src/content/code.ts';

/** One cached external link check result. */
export interface LinkCheckCacheEntry {
  readonly url: string;
  readonly status: number;
  readonly ok: boolean;
  readonly checkedAtMs: number;
}

/** In-memory immutable cache map keyed by external URL. */
export type LinkCheckCache = Readonly<Record<string, LinkCheckCacheEntry>>;

/**
 * Reads a cached external link result if it exists and has not expired.
 *
 * @param cache - Current immutable link-check cache.
 * @param url - External URL to look up.
 * @param ttlMs - Maximum cache entry age in milliseconds (positive).
 * @param nowMs - Current timestamp in milliseconds.
 * @returns The cached entry when fresh, otherwise `undefined`.
 *
 * @example
 * const hit = readCachedLink({}, 'https://example.com', 60_000, Date.now());
 */
export function readCachedLink(
  cache: LinkCheckCache,
  url: string,
  ttlMs: number,
  nowMs: number,
): LinkCheckCacheEntry | undefined {
  const entry = cache[url];

  if (entry === undefined) return undefined;

  if (nowMs >= entry.checkedAtMs + ttlMs) return undefined;

  return entry;
}

/**
 * Returns a new frozen cache with one updated entry, leaving the input cache unmutated.
 *
 * @param cache - Previous cache object.
 * @param entry - Newly recorded check result.
 * @returns New frozen cache containing `entry` under `entry.url`.
 *
 * @example
 * const next = writeCachedLink({}, { url: 'https://example.com', status: 200, ok: true, checkedAtMs: 0 });
 */
export function writeCachedLink(cache: LinkCheckCache, entry: LinkCheckCacheEntry): LinkCheckCache {
  return Object.freeze({ ...cache, [entry.url]: Object.freeze({ ...entry }) });
}

/**
 * Computes a bounded exponential backoff delay for polite link-check retries.
 *
 * @param attempt - Zero-based retry attempt index (`>= 0`).
 * @param baseDelayMs - Initial retry delay in milliseconds (`> 0`).
 * @param maxDelayMs - Upper bound for the returned delay in milliseconds (`>= baseDelayMs`).
 * @returns Delay in milliseconds capped at `maxDelayMs`.
 * @throws {RangeError} When arguments are negative, non-finite or inverted.
 *
 * @example
 * const waitMs = nextRetryDelayMs(2, 250, 2_000); // 1000
 */
export function nextRetryDelayMs(attempt: number, baseDelayMs: number, maxDelayMs: number): number {
  if (!Number.isInteger(attempt) || attempt < 0) {
    throw new RangeError(`Expected attempt to be a non-negative integer, received ${String(attempt)}.`);
  }

  if (!Number.isFinite(baseDelayMs) || baseDelayMs <= 0) {
    throw new RangeError(`Expected baseDelayMs to be positive, received ${String(baseDelayMs)}.`);
  }

  if (!Number.isFinite(maxDelayMs) || maxDelayMs < baseDelayMs) {
    throw new RangeError(`Expected maxDelayMs (${String(maxDelayMs)}) >= baseDelayMs (${String(baseDelayMs)}).`);
  }

  return Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
}

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

/** Returns whether an HTTP status code warrants a polite retry (`429`, `502`, `503`, `504`). */
export function shouldRetryStatus(status: number): boolean {
  return RETRYABLE_STATUSES.has(status);
}

/** Where an address is written: a link or an image, with or without a title; a reference; alone; an attribute
 * of a tag. A footnote (`[^1]:`) is a text, whose first word may be an address: read as any other text.
 */
const ADDRESSES = [
  /\]\(\s*<?(https?:\/\/(?:[^\s()<>]|\([^\s()<>]*\))+)/g,
  /^[ \t]*\[(?!\^)[^\]\n]+\]:[ \t]*<?(https?:\/\/[^\s<>]+)/gm,
  /<(https?:\/\/[^\s<>]+)>/g,
  /\b(?:href|src)=["'](https?:\/\/[^"'\s]+)["']/g,
];

/**
 * Extracts the external `http(s)` addresses of a Markdown or MDX text, its code left out.
 *
 * @param markdown - The text.
 * @returns Each page once, without its fragment (a server never receives it), sorted.
 *
 * @example
 * extractExternalUrls('[A](https://a.example/b_(c)#d "Title")'); // ['https://a.example/b_(c)']
 */
export function extractExternalUrls(markdown: string): readonly string[] {
  const prose = withoutCode(markdown);

  const urls = ADDRESSES.flatMap((pattern) =>
    [...prose.matchAll(pattern)].map(([, url = '']) => url.replace(/#.*$/, '')),
  );

  return Object.freeze([...new Set(urls)].sort());
}
