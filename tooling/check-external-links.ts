/**
 * Polite external link checker CLI (`pnpm links:check`): extracts external `http(s)` links from Markdown/MDX files,
 * reuses a persistent TTL cache, applies bounded retries with exponential backoff, and warns by default.
 *
 *     paths ──> collectMarkdownFiles ──> extractExternalUrls ──> TTL cache / fetch (HEAD→GET) ──> report
 *
 * Key design decisions:
 *     - Reuses `collectMarkdownFiles` (`tooling/content-lint.ts`) and the cache/backoff helpers
 *       (`tooling/link-check-cache.ts`) so zero extraction or caching logic is duplicated.
 *     - Failures emit warnings with exit code `0` by default; pass `--strict` to exit `1` in CI gates.
 *     - Network I/O and delays are injected in `checkExternalLinks` so tests run deterministically offline.
 *
 * Invariants, checked by `tooling/__tests__/check-external-links.test.ts`:
 *     - Fresh cached entries never trigger a network request; only an address that answered is kept.
 *     - A link is broken once `GET` fails, whatever `HEAD` answered.
 *     - Retry attempts never exceed `maxRetries` and only fire on retryable statuses (`429`, `502`, `503`, `504`).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { collectMarkdownFiles } from './content-lint.ts';
import {
  extractExternalUrls,
  nextRetryDelayMs,
  readCachedLink,
  shouldRetryStatus,
  writeCachedLink,
  type LinkCheckCache,
  type LinkCheckCacheEntry,
} from './link-check-cache.ts';

/** Result of checking one external URL. */
export interface ExternalLinkResult {
  readonly url: string;
  readonly status: number;
  readonly ok: boolean;
  readonly cached: boolean;
  readonly attempts: number;
  readonly error?: string | undefined;
}

/** Injectable options for `checkExternalLinks`. */
export interface CheckExternalLinksOptions {
  readonly cache?: LinkCheckCache | undefined;
  readonly ttlMs?: number | undefined;
  readonly nowMs?: (() => number) | undefined;
  readonly fetchFn?: ((url: string, init: RequestInit) => Promise<Response>) | undefined;
  readonly sleepFn?: ((ms: number) => Promise<void>) | undefined;
  readonly maxRetries?: number | undefined;
  readonly baseDelayMs?: number | undefined;
  readonly maxDelayMs?: number | undefined;
  readonly minDelayMs?: number | undefined;
  readonly timeoutMs?: number | undefined;
}

/** Aggregate report returned by `checkExternalLinks`. */
export interface ExternalLinksReport {
  readonly results: readonly ExternalLinkResult[];
  readonly cache: LinkCheckCache;
  readonly failedCount: number;
  readonly cachedCount: number;
  readonly ok: boolean;
}

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_MAX_RETRIES = 2;
const DEFAULT_BASE_DELAY_MS = 250;
const DEFAULT_MAX_DELAY_MS = 2_000;
const DEFAULT_MIN_DELAY_MS = 100;
const DEFAULT_TIMEOUT_MS = 10_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Loads a persisted `LinkCheckCache` JSON file, returning an empty cache when missing or unreadable.
 *
 * @param cachePath - Path to the JSON cache file.
 * @returns Immutable cache object keyed by URL.
 *
 * @example
 * const cache = loadLinkCache('.figatellultimate/external-links-cache.json');
 */
export function loadLinkCache(cachePath: string): LinkCheckCache {
  if (!existsSync(cachePath)) return Object.freeze({});

  try {
    const parsed: unknown = JSON.parse(readFileSync(cachePath, 'utf8'));

    if (!isRecord(parsed)) return Object.freeze({});

    const entries: Record<string, LinkCheckCacheEntry> = {};

    for (const [key, raw] of Object.entries(parsed)) {
      if (!isRecord(raw)) continue;

      const url = raw['url'];
      const status = raw['status'];
      const ok = raw['ok'];
      const checkedAtMs = raw['checkedAtMs'];

      if (
        typeof url === 'string' &&
        typeof status === 'number' &&
        typeof ok === 'boolean' &&
        typeof checkedAtMs === 'number'
      ) {
        entries[key] = Object.freeze({ url, status, ok, checkedAtMs });
      }
    }

    return Object.freeze(entries);
  } catch {
    return Object.freeze({});
  }
}

/**
 * Writes a `LinkCheckCache` JSON file, creating parent directories if needed.
 *
 * @param cachePath - Target JSON cache path.
 * @param cache - Cache object to persist.
 *
 * @example
 * saveLinkCache('.figatellultimate/external-links-cache.json', {});
 */
export function saveLinkCache(cachePath: string, cache: LinkCheckCache): void {
  mkdirSync(dirname(cachePath), { recursive: true });
  writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`, 'utf8');
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

interface Answer {
  /** 0 when there was no answer. */
  readonly status: number;
  readonly ok: boolean;
  readonly error?: string | undefined;
}

/** Whether a failure may pass by itself: no answer, or a server that is busy. */
const mayPass = ({ status }: Answer): boolean => status === 0 || shouldRetryStatus(status);

async function probeOnce(
  url: string,
  fetchFn: (url: string, init: RequestInit) => Promise<Response>,
  timeoutMs: number,
  isLast: boolean,
): Promise<Answer> {
  const ask = async (method: 'HEAD' | 'GET'): Promise<Answer> => {
    try {
      const { status, ok } = await fetchFn(url, { method, redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });

      return { status, ok };
    } catch (error) {
      return { status: 0, ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  };

  const head = await ask('HEAD');

  // A server may refuse `HEAD` in any way, 404, 503 or silence: only its answer to a reader counts. A busy one is given
  // its retries first.
  return head.ok || (mayPass(head) && !isLast) ? head : ask('GET');
}

/**
 * Checks a list of external URLs sequentially using TTL caching, polite spacing, and bounded retries.
 *
 * @param urls - External `http(s)` URLs to check.
 * @param options - Cache, timing, retry, and `fetch` overrides.
 * @returns Frozen report containing per-URL outcomes and the updated cache.
 *
 * @example
 * const report = await checkExternalLinks(['https://example.com']);
 */
export async function checkExternalLinks(
  urls: readonly string[],
  options: CheckExternalLinksOptions = {},
): Promise<ExternalLinksReport> {
  const ttlMs = options.ttlMs ?? DEFAULT_TTL_MS;
  const nowMs = options.nowMs ?? Date.now;
  const fetchFn = options.fetchFn ?? fetch;
  const sleepFn = options.sleepFn ?? defaultSleep;
  const maxRetries = Math.max(0, Math.trunc(options.maxRetries ?? DEFAULT_MAX_RETRIES));
  const baseDelayMs = options.baseDelayMs ?? DEFAULT_BASE_DELAY_MS;
  const maxDelayMs = options.maxDelayMs ?? DEFAULT_MAX_DELAY_MS;
  const minDelayMs = Math.max(0, options.minDelayMs ?? DEFAULT_MIN_DELAY_MS);
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const uniqueUrls = [...new Set(urls)].sort();
  let cache: LinkCheckCache = options.cache ?? Object.freeze({});
  const results: ExternalLinkResult[] = [];
  let cachedCount = 0;
  let fetchedAny = false;

  for (const url of uniqueUrls) {
    const cached = readCachedLink(cache, url, ttlMs, nowMs());

    if (cached !== undefined) {
      cachedCount += 1;
      results.push(Object.freeze({ url, status: cached.status, ok: cached.ok, cached: true, attempts: 0 }));
      continue;
    }

    if (fetchedAny && minDelayMs > 0) {
      await sleepFn(minDelayMs);
    }

    fetchedAny = true;
    let attempts = 0;
    let lastStatus = 0;
    let lastOk = false;
    let lastError: string | undefined;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      attempts += 1;
      const outcome = await probeOnce(url, fetchFn, timeoutMs, attempt === maxRetries);

      lastStatus = outcome.status;
      lastOk = outcome.ok;
      lastError = outcome.error;

      if (outcome.ok) break;

      if (!mayPass(outcome) || attempt === maxRetries) break;

      await sleepFn(nextRetryDelayMs(attempt, baseDelayMs, maxDelayMs));
    }

    // A failure is asked again the next time: kept, a minute's outage would be reported for a day.
    if (lastOk) cache = writeCachedLink(cache, { url, status: lastStatus, ok: lastOk, checkedAtMs: nowMs() });

    results.push(
      Object.freeze({
        url,
        status: lastStatus,
        ok: lastOk,
        cached: false,
        attempts,
        ...(lastError === undefined ? {} : { error: lastError }),
      }),
    );
  }

  const failedCount = results.filter((entry) => !entry.ok).length;

  return Object.freeze({
    results: Object.freeze(results),
    cache,
    failedCount,
    cachedCount,
    ok: failedCount === 0,
  });
}

/**
 * Formats an `ExternalLinksReport` as concise human-readable text.
 *
 * @param report - Result returned by `checkExternalLinks`.
 * @returns Plain-text summary suitable for CLI output.
 *
 * @example
 * process.stdout.write(formatExternalLinksText(report));
 */
export function formatExternalLinksText(report: ExternalLinksReport): string {
  const lines: string[] = [];

  for (const entry of report.results) {
    if (entry.ok) continue;

    const detail = entry.error !== undefined ? entry.error : `HTTP ${String(entry.status)}`;

    lines.push(`WARN ${entry.url} (${detail}, attempts: ${String(entry.attempts)})`);
  }

  const total = report.results.length;
  const header = `Checked ${String(total)} external link(s) (${String(report.cachedCount)} cached, ${String(report.failedCount)} failed).`;

  return lines.length === 0 ? `${header}\n` : `${header}\n${lines.join('\n')}\n`;
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      cache: { type: 'string', default: '.figatellultimate/external-links-cache.json' },
      'ttl-hours': { type: 'string', default: '24' },
      'max-retries': { type: 'string', default: String(DEFAULT_MAX_RETRIES) },
      'min-delay-ms': { type: 'string', default: String(DEFAULT_MIN_DELAY_MS) },
      'timeout-ms': { type: 'string', default: String(DEFAULT_TIMEOUT_MS) },
      format: { type: 'string', default: 'text' },
      strict: { type: 'boolean', default: false },
    },
  });

  if (positionals.length === 0) {
    process.stderr.write(
      'Usage: node tooling/check-external-links.ts <file-or-dir>... [--cache <path>] [--ttl-hours 24] [--max-retries 2] [--min-delay-ms 100] [--format text|json] [--strict]\n',
    );
    process.exitCode = 1;

    return;
  }

  const files = positionals.flatMap((target) => collectMarkdownFiles(target));
  const urls = files.flatMap((file) => extractExternalUrls(readFileSync(file, 'utf8')));
  const cache = loadLinkCache(values.cache);
  const ttlHours = Number.parseFloat(values['ttl-hours']);
  const maxRetries = Number.parseInt(values['max-retries'], 10);
  const minDelayMs = Number.parseInt(values['min-delay-ms'], 10);
  const timeoutMs = Number.parseInt(values['timeout-ms'], 10);

  const report = await checkExternalLinks(urls, {
    cache,
    ttlMs: Number.isFinite(ttlHours) && ttlHours > 0 ? ttlHours * 60 * 60 * 1000 : DEFAULT_TTL_MS,
    maxRetries: Number.isFinite(maxRetries) ? maxRetries : DEFAULT_MAX_RETRIES,
    minDelayMs: Number.isFinite(minDelayMs) ? minDelayMs : DEFAULT_MIN_DELAY_MS,
    timeoutMs: Number.isFinite(timeoutMs) ? timeoutMs : DEFAULT_TIMEOUT_MS,
  });

  saveLinkCache(values.cache, report.cache);

  process.stdout.write(
    values.format === 'json' ? `${JSON.stringify(report, null, 2)}\n` : formatExternalLinksText(report),
  );

  if (values.strict && !report.ok) {
    process.exitCode = 1;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
