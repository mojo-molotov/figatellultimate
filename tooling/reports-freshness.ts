/**
 * Verifies that a deployed GitHub Pages reports site matches the assembled snapshot (`.site`) and each family's
 * expected provenance (`_history/<family>.json`: run number, commit SHA, publish timestamp), HTML, and raw assets.
 *
 *     node tooling/reports-freshness.ts --site .site --url https://mojo-molotov.github.io/figatellultimate
 *                                       [--attempts 6] [--delay-ms 10000]
 *
 * Key design decisions:
 *     - Compares live responses against the exact local `.site` tree built by `assemble.sh` using SHA-256 digests and
 *       explicit provenance strings (`run`, `commit`, `published`), so HTTP 200 alone never masks stale Pages caches.
 *     - Appends a per-attempt cache-busting query string and sends `Cache-Control: no-cache` so CDNs do not replay an
 *       older generation.
 *     - Uses bounded retries with backoff to distinguish normal Pages propagation delay from a wrong assembly.
 *
 * Invariants, checked by `__tests__/reports-freshness.test.ts`:
 *     - Reports the affected family, URL, kind, expected provenance, and served provenance on failure.
 *     - Samples the files of a family that keeps several runs in its newest run's folder.
 *     - Passes once a stale response converges within the bounded retry budget.
 *     - Fails cleanly on persistent HTML, metadata, raw asset, or HTTP mismatches.
 *     - An assembled site without a report is an error: nothing would be compared.
 */
import { createHash } from 'node:crypto';
import { closeSync, existsSync, fstatSync, openSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const MAX_ASSET_BYTES = 5 * 1024 * 1024;
const MAX_ASSETS_PER_FAMILY = 2;
const DEFAULT_ATTEMPTS = 6;
const DEFAULT_DELAY_MS = 10_000;

/** Provenance metadata recorded in `_history/<family>.json`. */
export interface ProvenanceSummary {
  readonly published?: string | undefined;
  readonly runNumber?: string | undefined;
  readonly commitSha?: string | undefined;
}

/** One representative raw asset sampled from a report family. */
export interface ExpectedAsset {
  readonly relativePath: string;
  readonly sha256: string;
}

/** Expected snapshot for one report family (HTML, metadata, provenance, and sample raw assets). */
export interface ExpectedFamily {
  readonly family: string;
  readonly htmlSha256?: string | undefined;
  readonly metaRelativePath?: string | undefined;
  readonly metaSha256?: string | undefined;
  readonly provenance: ProvenanceSummary;
  readonly assets: readonly ExpectedAsset[];
}

/** Expected snapshot of the entire assembled reports site. */
export interface ExpectedSite {
  readonly rootHtmlSha256?: string | undefined;
  readonly families: readonly ExpectedFamily[];
}

/** One freshness or provenance mismatch detected against the deployed site. */
export interface FreshnessFailure {
  readonly family: string;
  readonly kind: 'html' | 'metadata' | 'asset' | 'http';
  readonly url: string;
  readonly expected: string;
  readonly served: string;
}

/** Result of verifying the deployed reports site across bounded retry attempts. */
export interface FreshnessCheckResult {
  readonly ok: boolean;
  readonly attempts: number;
  readonly failures: readonly FreshnessFailure[];
}

/** Minimal fetch interface used by `verifyDeployedReports` for easy unit testing. */
export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/** Options accepted by `verifyDeployedReports`. */
export interface VerifyOptions {
  readonly baseUrl: string;
  readonly siteDir: string;
  readonly attempts?: number | undefined;
  readonly delayMs?: number | undefined;
  readonly fetchImpl?: FetchLike | undefined;
  readonly sleepImpl?: ((ms: number) => Promise<void>) | undefined;
  readonly onAttempt?: ((attempt: number, failures: readonly FreshnessFailure[]) => void) | undefined;
}

const sha256 = (data: Uint8Array): string => createHash('sha256').update(data).digest('hex');

const field = (value: unknown, key: string): unknown =>
  typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;

const strField = (value: unknown, key: string): string | undefined => {
  const raw = field(value, key);

  return typeof raw === 'string' && raw.length > 0 ? raw : undefined;
};

function parseProvenance(bytes: Uint8Array): ProvenanceSummary {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(bytes).toString('utf8'));

    return {
      published: strField(parsed, 'published'),
      runNumber: strField(field(parsed, 'run'), 'number'),
      commitSha: strField(field(parsed, 'commit'), 'sha'),
    };
  } catch {
    return {};
  }
}

function formatProvenance(summary: ProvenanceSummary, fallbackHash: string): string {
  const parts = [
    summary.runNumber === undefined ? undefined : `run=${summary.runNumber}`,
    summary.commitSha === undefined ? undefined : `commit=${summary.commitSha}`,
    summary.published === undefined ? undefined : `published=${summary.published}`,
  ].filter((part): part is string => part !== undefined);

  return parts.length > 0 ? `${parts.join(', ')} (sha256:${fallbackHash.slice(0, 12)})` : `sha256:${fallbackHash}`;
}

const isFolder = (path: string): boolean => existsSync(path) && statSync(path).isDirectory();

/** Where a family's current files are: at its root when it keeps one run, in its newest run's folder otherwise. */
function filesFolder(siteDir: string, family: string): string | undefined {
  const runsDir = join(siteDir, family, 'runs');

  const runs = isFolder(runsDir)
    ? readdirSync(runsDir)
        .filter((run) => /^\d+$/.test(run))
        .sort((left, right) => Number(right) - Number(left))
    : [];

  return [`${family}/files`, ...runs.slice(0, 1).map((run) => `${family}/runs/${run}/files`)].find((folder) =>
    isFolder(join(siteDir, folder)),
  );
}

function collectSampleAssets(siteDir: string, family: string): readonly ExpectedAsset[] {
  const folder = filesFolder(siteDir, family);

  if (folder === undefined) return [];

  const filesDir = join(siteDir, folder);

  const entries = readdirSync(filesDir)
    .sort((left, right) => left.localeCompare(right))
    .filter((entry) => /\.(?:json|md|svg)$/i.test(entry));

  const assets: ExpectedAsset[] = [];

  for (const entry of entries) {
    if (assets.length >= MAX_ASSETS_PER_FAMILY) break;

    const fullPath = join(filesDir, entry);
    const fd = openSync(fullPath, 'r');

    try {
      const stat = fstatSync(fd);

      if (!stat.isFile() || stat.size > MAX_ASSET_BYTES) continue;

      assets.push({
        relativePath: `${folder}/${entry}`,
        sha256: sha256(readFileSync(fd)),
      });
    } finally {
      closeSync(fd);
    }
  }

  return assets;
}

/**
 * Reads the assembled local site tree (`.site`) and captures hashes and provenance metadata to compare against live Pages.
 *
 * @param siteDir - Directory produced by `.github/actions/reports-publish/assemble.sh`.
 * @returns Digests for the root index, each family's HTML and `_history/<family>.json`, and up to two raw assets.
 */
export function collectExpectedSite(siteDir: string): ExpectedSite {
  const rootIndexPath = join(siteDir, 'index.html');
  const rootHtmlSha256 = existsSync(rootIndexPath) ? sha256(readFileSync(rootIndexPath)) : undefined;
  const familySet = new Set<string>();
  const historyDir = join(siteDir, '_history');

  if (existsSync(historyDir) && statSync(historyDir).isDirectory()) {
    for (const entry of readdirSync(historyDir)) {
      if (entry.endsWith('.json')) familySet.add(entry.slice(0, -'.json'.length));
    }
  }

  if (existsSync(siteDir) && statSync(siteDir).isDirectory()) {
    for (const entry of readdirSync(siteDir)) {
      if (entry === '_history') continue;

      const full = join(siteDir, entry);

      if (statSync(full).isDirectory() && existsSync(join(full, 'index.html'))) familySet.add(entry);
    }
  }

  const families: ExpectedFamily[] = [...familySet]
    .sort((left, right) => left.localeCompare(right))
    .map((family) => {
      const htmlPath = join(siteDir, family, 'index.html');
      const metaRelativePath = `_history/${family}.json`;
      const metaPath = join(siteDir, metaRelativePath);
      const hasMeta = existsSync(metaPath) && statSync(metaPath).isFile();
      const metaBytes = hasMeta ? readFileSync(metaPath) : undefined;

      return {
        family,
        htmlSha256: existsSync(htmlPath) ? sha256(readFileSync(htmlPath)) : undefined,
        metaRelativePath: hasMeta ? metaRelativePath : undefined,
        metaSha256: metaBytes === undefined ? undefined : sha256(metaBytes),
        provenance: metaBytes === undefined ? {} : parseProvenance(metaBytes),
        assets: collectSampleAssets(siteDir, family),
      };
    });

  return { rootHtmlSha256, families };
}

function buildUrl(baseUrl: string, relativePath: string, cacheToken: string): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const url = new URL(relativePath, normalizedBase);

  url.searchParams.set('fresh', cacheToken);

  return url.toString();
}

async function fetchBytes(
  fetchImpl: FetchLike,
  url: string,
): Promise<{ readonly ok: true; readonly bytes: Uint8Array } | { readonly ok: false; readonly reason: string }> {
  try {
    const response = await fetchImpl(url, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });

    if (!response.ok) return { ok: false, reason: `HTTP ${String(response.status)}` };

    return { ok: true, bytes: new Uint8Array(await response.arrayBuffer()) };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : String(error) };
  }
}

async function checkOnce(
  baseUrl: string,
  expected: ExpectedSite,
  fetchImpl: FetchLike,
  cacheToken: string,
): Promise<readonly FreshnessFailure[]> {
  const failures: FreshnessFailure[] = [];

  if (expected.rootHtmlSha256 !== undefined) {
    const url = buildUrl(baseUrl, 'index.html', cacheToken);
    const result = await fetchBytes(fetchImpl, url);

    if (!result.ok) {
      failures.push({ family: 'root', kind: 'http', url, expected: 'HTTP 200', served: result.reason });
    } else {
      const actual = sha256(result.bytes);

      if (actual !== expected.rootHtmlSha256) {
        failures.push({
          family: 'root',
          kind: 'html',
          url,
          expected: `sha256:${expected.rootHtmlSha256.slice(0, 12)}`,
          served: `sha256:${actual.slice(0, 12)}`,
        });
      }
    }
  }

  for (const family of expected.families) {
    if (family.metaRelativePath !== undefined && family.metaSha256 !== undefined) {
      const url = buildUrl(baseUrl, family.metaRelativePath, cacheToken);
      const result = await fetchBytes(fetchImpl, url);

      if (!result.ok) {
        failures.push({ family: family.family, kind: 'http', url, expected: 'HTTP 200', served: result.reason });
      } else {
        const actual = sha256(result.bytes);

        if (actual !== family.metaSha256) {
          failures.push({
            family: family.family,
            kind: 'metadata',
            url,
            expected: formatProvenance(family.provenance, family.metaSha256),
            served: formatProvenance(parseProvenance(result.bytes), actual),
          });
        }
      }
    }

    if (family.htmlSha256 !== undefined) {
      const url = buildUrl(baseUrl, `${family.family}/index.html`, cacheToken);
      const result = await fetchBytes(fetchImpl, url);

      if (!result.ok) {
        failures.push({ family: family.family, kind: 'http', url, expected: 'HTTP 200', served: result.reason });
      } else {
        const actual = sha256(result.bytes);

        if (actual !== family.htmlSha256) {
          failures.push({
            family: family.family,
            kind: 'html',
            url,
            expected: `sha256:${family.htmlSha256.slice(0, 12)}`,
            served: `sha256:${actual.slice(0, 12)}`,
          });
        }
      }
    }

    for (const asset of family.assets) {
      const url = buildUrl(baseUrl, asset.relativePath, cacheToken);
      const result = await fetchBytes(fetchImpl, url);

      if (!result.ok) {
        failures.push({ family: family.family, kind: 'http', url, expected: 'HTTP 200', served: result.reason });
      } else {
        const actual = sha256(result.bytes);

        if (actual !== asset.sha256) {
          failures.push({
            family: family.family,
            kind: 'asset',
            url,
            expected: `sha256:${asset.sha256.slice(0, 12)}`,
            served: `sha256:${actual.slice(0, 12)}`,
          });
        }
      }
    }
  }

  return failures;
}

const defaultSleep = async (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Verifies the live reports site against the assembled `.site` directory with bounded retries for CDN propagation.
 *
 * @param options - Live base URL, assembled local site path, retry count, backoff delay, and optional test doubles.
 * @returns Overall pass/fail status, attempt count used, and any remaining mismatches with expected vs. served provenance.
 */
export async function verifyDeployedReports(options: VerifyOptions): Promise<FreshnessCheckResult> {
  const maxAttempts = Math.max(1, options.attempts ?? DEFAULT_ATTEMPTS);
  const delayMs = Math.max(0, options.delayMs ?? DEFAULT_DELAY_MS);
  const fetchImpl = options.fetchImpl ?? fetch;
  const sleepImpl = options.sleepImpl ?? defaultSleep;
  const expected = collectExpectedSite(options.siteDir);

  let failures: readonly FreshnessFailure[] = [];

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const token = `${String(Date.now())}-${String(attempt)}`;

    failures = await checkOnce(options.baseUrl, expected, fetchImpl, token);
    options.onAttempt?.(attempt, failures);

    if (failures.length === 0) return { ok: true, attempts: attempt, failures: [] };

    if (attempt < maxAttempts && delayMs > 0) await sleepImpl(delayMs);
  }

  return { ok: false, attempts: maxAttempts, failures };
}

/** Formats freshness verification results for terminal and GitHub Actions logs. */
export function formatFreshnessReport(result: FreshnessCheckResult): string {
  if (result.ok) {
    const suffix = result.attempts === 1 ? '' : ` after ${String(result.attempts)} attempts`;

    return `Deployed reports match the assembled snapshot and provenance${suffix}.`;
  }

  const lines = [
    `Deployed reports did not match the assembled snapshot after ${String(result.attempts)} attempts:`,
    ...result.failures.map(
      (failure) =>
        `✖ [${failure.family}] ${failure.kind} ${failure.url} — expected: ${failure.expected} | served: ${failure.served}`,
    ),
  ];

  return lines.join('\n');
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      site: { type: 'string', default: '.site' },
      url: { type: 'string' },
      attempts: { type: 'string', default: String(DEFAULT_ATTEMPTS) },
      'delay-ms': { type: 'string', default: String(DEFAULT_DELAY_MS) },
    },
  });

  if (values.url === undefined || values.url.length === 0) {
    process.stderr.write('Missing required --url argument.\n');
    process.exitCode = 1;
  } else if (collectExpectedSite(values.site).families.length === 0) {
    process.stderr.write(`No report in ${values.site}: nothing to compare with ${values.url}.\n`);
    process.exitCode = 1;
  } else {
    const result = await verifyDeployedReports({
      baseUrl: values.url,
      siteDir: values.site,
      attempts: Number.parseInt(values.attempts, 10),
      delayMs: Number.parseInt(values['delay-ms'], 10),
      onAttempt: (attempt, failures) => {
        if (failures.length > 0)
          process.stdout.write(
            `Attempt ${String(attempt)}: ${String(failures.length)} pending mismatch(es) (${[...new Set(failures.map((item) => item.family))].join(', ')})\n`,
          );
      },
    });

    process.stdout.write(`${formatFreshnessReport(result)}\n`);

    if (!result.ok) process.exitCode = 1;
  }
}
