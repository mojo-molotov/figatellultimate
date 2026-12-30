/**
 * Compact, minified JSON digests (`digest/v1` and `digest-index/v1`) emitted alongside published CI and Gitflow
 * reports and the root Pages index so agents can answer status, failure, growth, staleness, and latest-train questions
 * in under 1,000 tokens instead of reading megabytes of raw report JSON.
 *
 *     ci summary + test-results  ──> buildCiDigest      ──> <site>/ci/digest.json      (<= 2 KB minified)
 *     gitflow.json               ──> buildGitflowDigest ──> <site>/gitflow/digest.json (<= 2 KB minified)
 *     _history/*.json + site     ──> buildReportsDigest ──> <site>/reports-digest.json (<= 4 KB minified)
 *
 * Key design decisions:
 *     - Explicit `null` for every unknown or missing measurement, never fabricated `0` or `"ok"`.
 *     - Hard byte budgets (`<= 2_048` bytes per family digest, `<= 4_096` bytes for the root index) enforced at
 *       serialization time by bounding arrays and marking truncation explicitly (`failuresTruncated`,
 *       `topRetriedTruncated`, `openPullRequestsTruncated`).
 *     - Deterministic SLA staleness rules: `push` compares against `devHead` (when supplied), `daily` flags > 36h,
 *       `weekly` flags > 8d, `manual` is informational, and unpublished families are always stale.
 *
 * Invariants, checked by `__tests__/reports-index.test.ts`:
 *     - Serialized family digests stay minified and at or under 2,048 UTF-8 bytes.
 *     - Serialized root digest index stays minified and at or under 4,096 UTF-8 bytes across all 15 families.
 *     - Missing inputs produce explicit `null` fields and `status: 'missing'`, never fabricated zeros.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { DASHBOARD_FAMILIES } from './dashboards/index.ts';

/** Minimal metadata shape read by the compact digest builders (structurally compatible with `ReportMeta`). */
interface DigestMeta {
  readonly family: string;
  readonly title: string;
  readonly frequency?: string | undefined;
  readonly published?: string | undefined;
  readonly counts?: Readonly<Partial<Record<'passed' | 'failed' | 'broken' | 'skipped', number>>> | undefined;
  readonly coverage?: { readonly lines: number; readonly href: string } | undefined;
  readonly commit?: { readonly sha: string; readonly url: string } | undefined;
  readonly run?: { readonly number: string; readonly url: string } | undefined;
}

/** Minimal site byte-budget shape read by `collectGrowthSignals` (structurally compatible with `SiteBudget`). */
interface DigestBudget {
  readonly totalBytes: number;
  readonly maxBytes: number;
}

/** File name for a per-family compact digest. */
export const DIGEST_FILE = 'digest.json';

/** File name for the root compact digest index. */
export const REPORTS_DIGEST_FILE = 'reports-digest.json';

/** Hard byte budget for any single `<family>/digest.json` payload (2 KiB). */
export const FAMILY_DIGEST_MAX_BYTES = 2_048;

/** Hard byte budget for the root `reports-digest.json` payload (4 KiB). */
export const INDEX_DIGEST_MAX_BYTES = 4_096;

/** Maximum failed test entries retained in a CI digest. */
export const MAX_CI_FAILURES = 10;

/** Maximum retried test entries retained in a CI digest. */
export const MAX_CI_RETRIED = 5;

/** Maximum open pull requests retained in a Gitflow digest. */
export const MAX_GITFLOW_OPEN_PRS = 10;

/** Known Allure report families published alongside the custom dashboards. */
const ALLURE_FAMILIES: readonly string[] = ['browsers', 'ci', 'conformance', 'macos', 'security', 'watch-lab'];

const DAILY_SLA_MS = 36 * 60 * 60 * 1_000;
const WEEKLY_SLA_MS = 8 * 24 * 60 * 60 * 1_000;
const MAX_ERROR_CHARS = 120;
const MAX_TITLE_CHARS = 96;

/** A failed test entry in a CI digest. */
interface CiDigestFailure {
  readonly suite: string | null;
  readonly test: string;
  readonly error: string | null;
}

/** A retried test entry in a CI digest. */
interface CiDigestRetried {
  readonly suite: string | null;
  readonly test: string;
  readonly retries: number | null;
}

/** Compact `digest/v1` payload for the `ci` family. */
export interface CiDigest {
  readonly schema: 'digest/v1';
  readonly family: 'ci';
  readonly published: string | null;
  readonly commit: string | null;
  readonly run: string | null;
  readonly status: 'passed' | 'failed' | 'missing';
  readonly headline: string;
  readonly detailUrl: string;
  readonly counts: {
    readonly total: number | null;
    readonly passed: number | null;
    readonly failed: number | null;
    readonly broken: number | null;
    readonly skipped: number | null;
    readonly retries: number | null;
  };
  readonly coverageLinesPct: number | null;
  readonly failures: readonly CiDigestFailure[];
  readonly failuresTruncated: boolean;
  readonly flakyCount: number | null;
  readonly topRetried: readonly CiDigestRetried[];
  readonly topRetriedTruncated: boolean;
}

/** Compact latest-train summary in a Gitflow digest. */
interface GitflowDigestTrain {
  readonly number: number;
  readonly title: string;
  readonly mergedAt: string | null;
  readonly commit: string | null;
  readonly files: number | null;
  readonly reviewsOnGitHub: number | null;
  readonly aboard: readonly number[];
  readonly aboardTruncated: boolean;
}

/** Compact open pull request summary in a Gitflow digest. */
interface GitflowDigestPull {
  readonly number: number;
  readonly title: string;
  readonly kind: string;
  readonly base: string;
  readonly lacks: readonly string[];
}

/** Compact `digest/v1` payload for the `gitflow` family. */
export interface GitflowDigest {
  readonly schema: 'digest/v1';
  readonly family: 'gitflow';
  readonly published: string | null;
  readonly commit: string | null;
  readonly run: string | null;
  readonly status: 'ok' | 'attention' | 'missing';
  readonly headline: string;
  readonly detailUrl: string;
  readonly figures: {
    readonly waitingForBatch: number | null;
    readonly trainsMerged: number | null;
    readonly batchesMerged: number | null;
    readonly mergesAvoided: number | null;
    readonly exceptions: number | null;
  };
  readonly latestTrain: GitflowDigestTrain | null;
  readonly openPullRequests: readonly GitflowDigestPull[];
  readonly openPullRequestsTruncated: boolean;
}

/** A growth metric recorded in the root digest index, with explicit `null` when a baseline is absent. */
export interface GrowthSignal {
  readonly name: string;
  readonly unit: string;
  readonly current: number | null;
  readonly previous: number | null;
  readonly delta: number | null;
  readonly limit: number | null;
}

/** One family's compact row inside `reports-digest.json`. */
interface ReportDigestRow {
  readonly family: string;
  readonly published: string | null;
  readonly frequency: string | null;
  readonly commit: string | null;
  readonly run: string | null;
  readonly status: 'ok' | 'failed' | 'missing';
  readonly stale: boolean;
  readonly staleReason: string | null;
  readonly digest: string | null;
}

/** Compact `digest-index/v1` payload written at the Pages root (`reports-digest.json`). */
export interface ReportsDigestIndex {
  readonly schema: 'digest-index/v1';
  readonly asOf: string;
  readonly devHead: string | null;
  readonly families: readonly ReportDigestRow[];
  readonly familiesTruncated?: boolean;
  readonly growthSignals: readonly GrowthSignal[];
}

const field = (value: unknown, key: string): unknown =>
  typeof value === 'object' && value !== null && Object.hasOwn(value, key) ? Reflect.get(value, key) : undefined;

const str = (value: unknown): string | null => (typeof value === 'string' && value.length > 0 ? value : null);

const num = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);

const clampText = (value: string, max: number): string => {
  const compact = value.replace(/\s+/g, ' ').trim();

  return compact.length <= max ? compact : `${compact.slice(0, Math.max(0, max - 1))}…`;
};

const round2 = (value: number): number => Math.round(value * 100) / 100;

const utf8Bytes = (text: string): number => Buffer.byteLength(text, 'utf8');

function suiteFromResult(entry: unknown): string | null {
  const fullName = str(field(entry, 'fullName'));

  if (fullName !== null) {
    const hash = fullName.indexOf('#');

    return clampText(hash === -1 ? fullName : fullName.slice(0, hash), 80);
  }

  const labels = field(entry, 'labels');

  if (Array.isArray(labels)) {
    for (const wanted of ['parentSuite', 'suite']) {
      for (const label of labels) {
        if (str(field(label, 'name')) === wanted) {
          const val = str(field(label, 'value'));

          if (val !== null) return clampText(val, 80);
        }
      }
    }
  }

  return null;
}

function errorFromResult(entry: unknown): string | null {
  const error = field(entry, 'error');
  const message = str(field(error, 'message')) ?? str(field(entry, 'statusMessage')) ?? str(error);

  return message === null ? null : clampText(message, MAX_ERROR_CHARS);
}

function retriesFromResult(entry: unknown): number | null {
  const explicit = num(field(entry, 'retriesCount'));

  if (explicit !== null) return explicit;

  const list = field(entry, 'retries');

  return Array.isArray(list) ? list.length : null;
}

function testResultEntries(testResults: unknown): readonly unknown[] {
  if (Array.isArray(testResults)) return testResults;

  const byId = field(testResults, 'byId');

  if (typeof byId === 'object' && byId !== null) return Object.values(byId);

  return [];
}

function readById(testResults: unknown, id: string): unknown {
  const byId = field(testResults, 'byId');

  return typeof byId === 'object' && byId !== null && Object.hasOwn(byId, id) ? Reflect.get(byId, id) : undefined;
}

/**
 * Serializes a digest object as compact minified JSON (no indentation, no trailing whitespace bloat).
 *
 * @param digest - Any `digest/v1` or `digest-index/v1` object.
 * @returns Minified JSON string.
 *
 * @example
 * serializeDigest({ schema: 'digest/v1' });
 */
export function serializeDigest(digest: unknown): string {
  return JSON.stringify(digest);
}

/**
 * Builds the compact `digest/v1` payload for the `ci` family, enforcing the 2 KiB byte cap and explicit `null` states.
 *
 * @param input - CI metadata, parsed `summary.json`, optional parsed `test-results.json`, optional per-test detail
 *   reader (`data/test-results/<id>.json`), and optional `detailUrl`.
 * @returns Bounded `CiDigest` whose minified JSON fits within `FAMILY_DIGEST_MAX_BYTES`.
 *
 * @example
 * buildCiDigest({ meta: { family: 'ci', title: 'CI' }, summary: { stats: { total: 10, passed: 10 }, status: 'passed' } });
 */
export function buildCiDigest(input: {
  readonly meta: DigestMeta;
  readonly summary?: unknown;
  readonly testResults?: unknown;
  readonly readDetail?: ((id: string) => unknown) | undefined;
  readonly detailUrl?: string | undefined;
}): CiDigest {
  const stats = field(input.summary, 'stats');
  const hasStats = typeof stats === 'object' && stats !== null;
  const total = hasStats ? num(field(stats, 'total')) : null;

  const passed = hasStats ? (num(field(stats, 'passed')) ?? (total !== null ? 0 : null)) : null;
  const failed = hasStats ? (num(field(stats, 'failed')) ?? (total !== null ? 0 : null)) : null;
  const broken = hasStats ? (num(field(stats, 'broken')) ?? (total !== null ? 0 : null)) : null;
  const skipped = hasStats ? (num(field(stats, 'skipped')) ?? (total !== null ? 0 : null)) : null;
  const retries = hasStats ? (num(field(stats, 'retries')) ?? (total !== null ? 0 : null)) : null;

  const rawStatus = str(field(input.summary, 'status'));

  const status: CiDigest['status'] =
    !hasStats && rawStatus === null
      ? 'missing'
      : (failed ?? 0) > 0 || (broken ?? 0) > 0 || rawStatus === 'failed' || rawStatus === 'broken'
        ? 'failed'
        : 'passed';

  const coverageLinesPct = input.meta.coverage === undefined ? null : round2(input.meta.coverage.lines);

  const flakyTests = field(input.summary, 'flakyTests');
  const flakyCount = Array.isArray(flakyTests) ? flakyTests.length : null;

  const allFailures: CiDigestFailure[] = [];

  for (const entry of testResultEntries(input.testResults)) {
    const entryStatus = str(field(entry, 'status'));

    if (entryStatus !== 'failed' && entryStatus !== 'broken') continue;

    const id = str(field(entry, 'id'));
    const detail = id !== null && input.readDetail !== undefined ? input.readDetail(id) : undefined;
    const source = detail ?? entry;
    const testName = str(field(source, 'name')) ?? str(field(entry, 'name')) ?? id ?? 'unknown';

    allFailures.push({
      suite: suiteFromResult(source),
      test: clampText(testName, MAX_TITLE_CHARS),
      error: errorFromResult(source),
    });
  }

  let failures = allFailures.slice(0, MAX_CI_FAILURES);
  let failuresTruncated = allFailures.length > failures.length;

  const retryIdsRaw = field(input.summary, 'retryTests');
  const retryIds = Array.isArray(retryIdsRaw) ? retryIdsRaw.filter((id): id is string => typeof id === 'string') : [];
  const allRetried: CiDigestRetried[] = [];

  for (const id of retryIds.slice(0, MAX_CI_RETRIED * 4)) {
    const detail = input.readDetail?.(id);
    const brief = readById(input.testResults, id);
    const source = detail ?? brief;

    if (source === undefined) continue;

    allRetried.push({
      suite: suiteFromResult(source),
      test: clampText(str(field(source, 'name')) ?? id, MAX_TITLE_CHARS),
      retries: retriesFromResult(source),
    });
  }

  allRetried.sort((a, b) => (b.retries ?? 0) - (a.retries ?? 0) || a.test.localeCompare(b.test));
  let topRetried = allRetried.slice(0, MAX_CI_RETRIED);
  let topRetriedTruncated = retryIds.length > topRetried.length;

  const headline =
    status === 'missing'
      ? 'No CI summary published'
      : status === 'failed'
        ? `${String((failed ?? 0) + (broken ?? 0))} failing of ${String(total ?? '?')}`
        : `${String(passed ?? '?')}/${String(total ?? '?')} passed${coverageLinesPct === null ? '' : `, ${coverageLinesPct.toFixed(1)}% lines`}`;

  const assemble = (): CiDigest => ({
    schema: 'digest/v1',
    family: 'ci',
    published: input.meta.published ?? null,
    commit: input.meta.commit?.sha ?? null,
    run: input.meta.run?.number ?? null,
    status,
    headline,
    detailUrl: input.detailUrl ?? 'ci/',
    counts: { total, passed, failed, broken, skipped, retries },
    coverageLinesPct,
    failures,
    failuresTruncated,
    flakyCount,
    topRetried,
    topRetriedTruncated,
  });

  let digest = assemble();

  while (utf8Bytes(serializeDigest(digest)) + 1 > FAMILY_DIGEST_MAX_BYTES && topRetried.length > 0) {
    topRetried = topRetried.slice(0, -1);
    topRetriedTruncated = true;
    digest = assemble();
  }

  while (utf8Bytes(serializeDigest(digest)) + 1 > FAMILY_DIGEST_MAX_BYTES && failures.length > 0) {
    failures = failures.slice(0, -1);
    failuresTruncated = true;
    digest = assemble();
  }

  return digest;
}

/**
 * Builds the compact `digest/v1` payload for the `gitflow` family, enforcing the 2 KiB byte cap and explicit `null`
 * states when `gitflow.json` is absent.
 *
 * @param input - Gitflow metadata, parsed `files/gitflow.json`, and optional `detailUrl`.
 * @returns Bounded `GitflowDigest` whose minified JSON fits within `FAMILY_DIGEST_MAX_BYTES`.
 *
 * @example
 * buildGitflowDigest({ meta: { family: 'gitflow', title: 'Gitflow' }, facts: { steps: [], oddities: [], spared: 0 } });
 */
export function buildGitflowDigest(input: {
  readonly meta: DigestMeta;
  readonly facts?: unknown;
  readonly detailUrl?: string | undefined;
}): GitflowDigest {
  const rawSteps = field(input.facts, 'steps');
  const rawOddities = field(input.facts, 'oddities');
  const rawSpared = num(field(input.facts, 'spared'));

  if (!Array.isArray(rawSteps)) {
    return {
      schema: 'digest/v1',
      family: 'gitflow',
      published: input.meta.published ?? null,
      commit: input.meta.commit?.sha ?? null,
      run: input.meta.run?.number ?? null,
      status: 'missing',
      headline: 'No Gitflow data published',
      detailUrl: input.detailUrl ?? 'gitflow/',
      figures: {
        waitingForBatch: null,
        trainsMerged: null,
        batchesMerged: null,
        mergesAvoided: null,
        exceptions: null,
      },
      latestTrain: null,
      openPullRequests: [],
      openPullRequestsTruncated: false,
    };
  }

  const waitingForBatch = rawSteps.filter((step) => field(step, 'isWaiting') === true).length;

  const mergedTrains = rawSteps.filter(
    (step) => str(field(step, 'kind')) === 'train' && str(field(step, 'state')) === 'merged',
  );

  const mergedBatches = rawSteps.filter(
    (step) => str(field(step, 'kind')) === 'batch' && str(field(step, 'state')) === 'merged',
  );

  const exceptions = Array.isArray(rawOddities) ? rawOddities.length : null;
  const latestRaw: unknown = mergedTrains.at(-1);

  let latestTrain: GitflowDigestTrain | null = null;

  if (latestRaw !== undefined) {
    const trainNumber = num(field(latestRaw, 'number'));

    if (trainNumber !== null) {
      const aboard = rawSteps
        .filter((step) => num(field(step, 'train')) === trainNumber)
        .map((step) => num(field(step, 'number')))
        .filter((value): value is number => value !== null)
        .sort((a, b) => a - b);

      const commitRaw = str(field(latestRaw, 'commit'));

      latestTrain = {
        number: trainNumber,
        title: clampText(str(field(latestRaw, 'title')) ?? `train #${String(trainNumber)}`, MAX_TITLE_CHARS),
        mergedAt: str(field(latestRaw, 'mergedAt')),
        commit: commitRaw === null ? null : commitRaw.slice(0, 12),
        files: num(field(latestRaw, 'files')),
        reviewsOnGitHub: num(field(latestRaw, 'reviewsOnGitHub')),
        aboard,
        aboardTruncated: false,
      };
    }
  }

  const allOpen: GitflowDigestPull[] = [];

  for (const step of rawSteps) {
    if (str(field(step, 'state')) !== 'open') continue;

    const number = num(field(step, 'number'));

    if (number === null) continue;

    const rawLacks = field(step, 'lacks');

    const lacks = Array.isArray(rawLacks)
      ? rawLacks.filter((item): item is string => typeof item === 'string').slice(0, 3)
      : [];

    allOpen.push({
      number,
      title: clampText(str(field(step, 'title')) ?? `#${String(number)}`, 72),
      kind: str(field(step, 'kind')) ?? 'change',
      base: str(field(step, 'base')) ?? 'dev',
      lacks,
    });
  }

  let openPullRequests = allOpen.slice(0, MAX_GITFLOW_OPEN_PRS);
  let openPullRequestsTruncated = allOpen.length > openPullRequests.length;

  const hasFailingOpen = allOpen.some((pull) => pull.lacks.some((lack) => /fail/i.test(lack)));
  const status: GitflowDigest['status'] = (exceptions ?? 0) > 0 || hasFailingOpen ? 'attention' : 'ok';

  const trainLabel = latestTrain === null ? 'no merged train' : `latest train #${String(latestTrain.number)}`;

  const headline = `${String(waitingForBatch)} waiting for batch, ${trainLabel}, ${String(allOpen.length)} open PR${allOpen.length === 1 ? '' : 's'}`;

  const assemble = (): GitflowDigest => ({
    schema: 'digest/v1',
    family: 'gitflow',
    published: input.meta.published ?? null,
    commit: input.meta.commit?.sha ?? null,
    run: input.meta.run?.number ?? null,
    status,
    headline,
    detailUrl: input.detailUrl ?? 'gitflow/',
    figures: {
      waitingForBatch,
      trainsMerged: mergedTrains.length,
      batchesMerged: mergedBatches.length,
      mergesAvoided: rawSpared,
      exceptions,
    },
    latestTrain,
    openPullRequests,
    openPullRequestsTruncated,
  });

  let digest = assemble();

  if (
    utf8Bytes(serializeDigest(digest)) + 1 > FAMILY_DIGEST_MAX_BYTES &&
    latestTrain !== null &&
    latestTrain.aboard.length > 10
  ) {
    latestTrain = { ...latestTrain, aboard: latestTrain.aboard.slice(0, 10), aboardTruncated: true };
    digest = assemble();
  }

  while (utf8Bytes(serializeDigest(digest)) + 1 > FAMILY_DIGEST_MAX_BYTES && openPullRequests.length > 0) {
    openPullRequests = openPullRequests.slice(0, -1);
    openPullRequestsTruncated = true;
    digest = assemble();
  }

  while (
    utf8Bytes(serializeDigest(digest)) + 1 > FAMILY_DIGEST_MAX_BYTES &&
    latestTrain !== null &&
    latestTrain.aboard.length > 0
  ) {
    latestTrain = { ...latestTrain, aboard: latestTrain.aboard.slice(0, -1), aboardTruncated: true };
    digest = assemble();
  }

  return digest;
}

function stalenessOf(
  meta: DigestMeta | undefined,
  now: Date,
  devHead: string | null,
): { readonly stale: boolean; readonly staleReason: string | null } {
  const published = meta?.published;

  if (published === undefined) return { stale: true, staleReason: 'never-published' };

  const publishedAt = Date.parse(published);

  if (Number.isNaN(publishedAt)) return { stale: true, staleReason: 'invalid-date' };

  const frequency = meta?.frequency;

  if (frequency === 'push') {
    if (devHead === null) return { stale: false, staleReason: null };

    const commit = meta?.commit?.sha;

    if (commit === undefined) return { stale: true, staleReason: 'missing-commit' };

    return commit.slice(0, 7) === devHead
      ? { stale: false, staleReason: null }
      : { stale: true, staleReason: 'behind-dev' };
  }

  const age = now.getTime() - publishedAt;

  if (frequency === 'daily')
    return age > DAILY_SLA_MS ? { stale: true, staleReason: 'older-than-36h' } : { stale: false, staleReason: null };

  if (frequency === 'weekly')
    return age > WEEKLY_SLA_MS ? { stale: true, staleReason: 'older-than-8d' } : { stale: false, staleReason: null };

  return { stale: false, staleReason: null };
}

/**
 * Builds the root `reports-digest.json` (`digest-index/v1`) aggregating all report families with explicit `null`
 * fields, SLA staleness markers, and growth signals within the 4 KiB budget.
 *
 * @param input - Recorded family metadata, current timestamp, optional 7-char `dev` head SHA, optional site directory
 *   to detect `<family>/digest.json` files, optional explicit family set, and optional growth signals.
 * @returns Compact `ReportsDigestIndex` whose minified JSON fits within `INDEX_DIGEST_MAX_BYTES`.
 *
 * @example
 * buildReportsDigest({ reports: [], now: new Date('2026-12-25T12:00:00Z'), devHead: '468ac32' });
 */
export function buildReportsDigest(input: {
  readonly reports: readonly DigestMeta[];
  readonly now: Date;
  readonly devHead?: string | null | undefined;
  readonly site?: string | undefined;
  readonly families?: readonly string[] | undefined;
  readonly growthSignals?: readonly GrowthSignal[] | undefined;
}): ReportsDigestIndex {
  const known = new Map(input.reports.map((report) => [report.family, report]));

  const familyNames = [
    ...new Set(input.families ?? [...known.keys(), ...DASHBOARD_FAMILIES, ...ALLURE_FAMILIES]),
  ].sort();

  const trimmedHead = input.devHead?.trim() ?? '';
  const devHead = trimmedHead === '' ? null : trimmedHead.slice(0, 7);

  let families: ReportDigestRow[] = familyNames.map((family) => {
    const meta = known.get(family);
    const { stale, staleReason } = stalenessOf(meta, input.now, devHead);
    const failed = (meta?.counts?.failed ?? 0) + (meta?.counts?.broken ?? 0);

    const status: ReportDigestRow['status'] = meta?.published === undefined ? 'missing' : failed > 0 ? 'failed' : 'ok';

    const digest =
      input.site !== undefined && existsSync(join(input.site, family, DIGEST_FILE)) ? `${family}/${DIGEST_FILE}` : null;

    return {
      family,
      published: meta?.published ?? null,
      frequency: meta?.frequency ?? null,
      commit: meta?.commit?.sha ?? null,
      run: meta?.run?.number ?? null,
      status,
      stale,
      staleReason,
      digest,
    };
  });

  let growthSignals = [...(input.growthSignals ?? [])];
  let familiesTruncated = false;

  const assemble = (): ReportsDigestIndex => ({
    schema: 'digest-index/v1',
    asOf: input.now.toISOString(),
    devHead,
    families,
    ...(familiesTruncated ? { familiesTruncated: true } : {}),
    growthSignals,
  });

  let index = assemble();

  while (utf8Bytes(serializeDigest(index)) + 1 > INDEX_DIGEST_MAX_BYTES && growthSignals.length > 0) {
    growthSignals = growthSignals.slice(0, -1);
    index = assemble();
  }

  while (utf8Bytes(serializeDigest(index)) + 1 > INDEX_DIGEST_MAX_BYTES && families.length > 0) {
    families = families.slice(0, -1);
    familiesTruncated = true;
    index = assemble();
  }

  return index;
}

function readJsonOptional(path: string): unknown {
  if (!existsSync(path)) return undefined;

  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return undefined;
  }
}

/**
 * Extracts deterministic growth signals from an assembled Pages site, emitting explicit `null` for `previous` and
 * `delta` whenever no prior observation exists.
 *
 * @param site - The assembled `.site` directory.
 * @param budget - Measured site budget from `siteBudget(site)`.
 * @returns Compact array of growth signals for `reports-digest.json`.
 *
 * @example
 * collectGrowthSignals('.site', siteBudget('.site'));
 */
export function collectGrowthSignals(site: string, budget: DigestBudget): readonly GrowthSignal[] {
  const signals: GrowthSignal[] = [
    {
      name: 'pages-site',
      unit: 'MB',
      current: round2(budget.totalBytes / 1_000_000),
      previous: null,
      delta: null,
      limit: round2(budget.maxBytes / 1_000_000),
    },
  ];

  const benchHistory = readJsonOptional(join(site, 'benchmarks', 'files', 'benchmark-history.json'));

  if (Array.isArray(benchHistory) && benchHistory.length > 0) {
    for (const [metric, name] of [
      ['coldMs', 'benchmarks-cold'],
      ['nextMs', 'benchmarks-next'],
    ] as const) {
      const latest = num(field(benchHistory.at(-1), metric));
      const prev = benchHistory.length >= 2 ? num(field(benchHistory.at(-2), metric)) : null;

      if (latest !== null) {
        signals.push({
          name,
          unit: 'ms',
          current: round2(latest),
          previous: prev === null ? null : round2(prev),
          delta: prev === null ? null : round2(latest - prev),
          limit: null,
        });
      }
    }
  }

  const pkgHistory = readJsonOptional(join(site, 'packages', 'files', 'package-history.json'));

  if (Array.isArray(pkgHistory) && pkgHistory.length > 0) {
    const totalGzip = (entry: unknown): number | null => {
      const gzip = field(entry, 'gzip');

      if (typeof gzip !== 'object' || gzip === null) return null;

      const values = Object.values(gzip).filter(
        (value): value is number => typeof value === 'number' && Number.isFinite(value),
      );

      return values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0);
    };

    const latest = totalGzip(pkgHistory.at(-1));
    const prev = pkgHistory.length >= 2 ? totalGzip(pkgHistory.at(-2)) : null;

    if (latest !== null) {
      signals.push({
        name: 'packages-gzip',
        unit: 'KiB',
        current: round2(latest / 1024),
        previous: prev === null ? null : round2(prev / 1024),
        delta: prev === null ? null : round2((latest - prev) / 1024),
        limit: null,
      });
    }
  }

  return signals;
}
