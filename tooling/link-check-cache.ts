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
const FENCE = /^(?:`{3,}|~{3,})/;
const MARKDOWN_URL = /\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/g;

/** Returns whether an HTTP status code warrants a polite retry (`429`, `502`, `503`, `504`). */
export function shouldRetryStatus(status: number): boolean {
  return RETRYABLE_STATUSES.has(status);
}

/** Extracts deduplicated, sorted external `http(s)` URLs from Markdown while ignoring fenced code blocks. */
export function extractExternalUrls(markdown: string): readonly string[] {
  const urls = new Set<string>();
  let inFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (FENCE.test(line)) {
      inFence = !inFence;
      continue;
    }

    if (inFence) continue;

    MARKDOWN_URL.lastIndex = 0;

    for (const match of line.matchAll(MARKDOWN_URL)) {
      const url = match[1]?.trim();

      if (url !== undefined && url !== '') urls.add(url);
    }
  }

  return Object.freeze([...urls].sort());
}
