#!/usr/bin/env node
/**
 * Reusable Lighthouse runner for figatellultimate (production or local `next start`).
 *
 * Usage:
 *   node tooling/lighthouse-run.mts [options]
 *
 * Options:
 *   --origin <url>       Target origin (default: https://figatellultimate.vercel.app)
 *   --modes <list>       Comma-separated presets: desktop,mobile (default: desktop,mobile)
 *   --paths <list>       Comma-separated URL paths (default: 12 representative routes)
 *   --out <dir>          Directory for Lighthouse HTML and JSON reports (default: temp dir)
 *   --chrome <path>      Explicit Chrome/Chromium binary path
 *   --strict             Also fail on Perf < 99, A11y/BP/SEO < 100, or CLS > 0.01
 *
 * Key design decisions:
 *     - Published `.report.json` files strip embedded base64 screenshots (`fullPageScreenshot`,
 *       `audits.screenshot-thumbnails`, `audits.final-screenshot`) after summary extraction while keeping the full
 *       `.report.html` viewer intact, cutting JSON weight without losing numeric scores or audit details.
 *
 * Invariants, checked by `__tests__/lighthouse-history.test.ts`:
 *     - `stripLighthouseScreenshots` removes the three screenshot payloads without altering categories or other audits.
 */
import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';

import { LIGHTHOUSE_IMAGES_HEADING } from './lighthouse-images.ts';

const DEFAULT_ORIGIN = 'https://figatellultimate.vercel.app';
const LIGHTHOUSE_VERSION = '13.7.0';
const DEFAULT_MODES = ['desktop', 'mobile'];
const DEFAULT_PATHS = [
  '/',
  '/docs',
  '/docs/installation',
  '/docs/configuration',
  '/docs/tailwind',
  '/archive',
  '/series/type-discipline',
  '/blog/empire/registry?tags=bassoon&tags=cello&tags=flute&tags=mandolin&tags=saxophone&authors=igor&page=13',
  '/blog/maquis/corsicamon',
  '/blog/academy/typescript/first-lesson-on-strict-types',
  '/blog/maquis/scrub/lentisque',
  '/blog/maquis/corsicamon/pietra-strengths-and-weaknesses',
];

interface Options {
  origin: string;
  modes: readonly string[];
  paths: readonly string[];
  out: string | undefined;
  chrome: string | undefined;
  strict: boolean;
}

/** A request of a page, as Lighthouse lists it. */
interface NetworkItem {
  readonly url: string;
  readonly mimeType?: string;
  readonly transferSize?: number;
}

/** A request to Next's image optimizer. */
interface ImageRequest {
  readonly url: string;
  readonly sourcePath: string;
  readonly sourceUrl: string;
  readonly name: string;
  readonly w: string;
  readonly type: string;
  readonly kb: number;
}

/** A line of an audit's details: its columns depend on the audit. */
interface DetailItem extends NetworkItem {
  readonly wastedBytes?: number;
  readonly subItems?: { readonly items?: readonly { readonly reason: string }[] };
}

interface Audit {
  readonly title: string;
  readonly description?: string;
  readonly score: number | null;
  readonly scoreDisplayMode?: string;
  readonly displayValue?: string;
  readonly numericValue?: number;
  readonly warnings?: readonly string[];
  readonly details?: { readonly overallSavingsBytes?: number; readonly items?: readonly DetailItem[] };
}

interface LighthouseReport {
  readonly runtimeError?: { readonly code: string; readonly message?: string };
  readonly categories?: Readonly<
    Record<
      string,
      {
        readonly score: number | null;
        readonly auditRefs: readonly { readonly id: string; readonly weight: number }[];
      }
    >
  >;
  readonly audits?: Readonly<Record<string, Audit>>;
}

interface NonPerfect {
  readonly cat: string;
  readonly id: string;
  readonly score: number;
  readonly title: string;
  readonly description: string;
  readonly display?: string;
  readonly warnings?: readonly string[];
  readonly evidence?: readonly DetailItem[];
  readonly items?: readonly {
    readonly wastedBytes: number | undefined;
    readonly reasons: readonly string[] | undefined;
  }[];
}

interface FailedRun {
  readonly path: string;
  readonly mode: string;
  readonly error: string;
}

interface AuditedRun {
  readonly path: string;
  readonly mode: string;
  readonly error?: undefined;
  readonly report: string;
  readonly perf: number;
  readonly a11y: number;
  readonly bp: number;
  readonly seo: number;
  readonly fcp: string;
  readonly lcp: string;
  readonly tbt: string;
  readonly cls: number;
  readonly imgWastedKiB: number;
  readonly images: readonly (ImageRequest & { readonly preview: string | undefined })[];
  readonly nonPerfect: readonly NonPerfect[];
}

/** The items of a comma-separated option. */
const listOf = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');

function parseArgs(argv: readonly string[]): Options {
  const options: Options = {
    origin: DEFAULT_ORIGIN,
    modes: DEFAULT_MODES,
    paths: DEFAULT_PATHS,
    out: undefined,
    chrome: undefined,
    strict: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];

    if (arg === '--strict') {
      options.strict = true;
    } else if (arg === '--origin' && value) {
      options.origin = value.replace(/(?<!\/)\/+$/, '');
      i += 1;
    } else if (arg === '--modes' && value) {
      options.modes = listOf(value);
      i += 1;
    } else if (arg === '--paths' && value) {
      options.paths = listOf(value);
      i += 1;
    } else if (arg === '--out' && value) {
      options.out = value;
      i += 1;
    } else if (arg === '--chrome' && value) {
      options.chrome = value;
      i += 1;
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node tooling/lighthouse-run.mts [--origin URL] [--modes desktop,mobile] [--paths /,/docs,...] [--out DIR] [--chrome PATH] [--strict]',
      );
      process.exit(0);
    }
  }

  return options;
}

function findPlaywrightChromium(): string | undefined {
  const roots = [join(homedir(), 'Library', 'Caches', 'ms-playwright'), join(homedir(), '.cache', 'ms-playwright')];

  for (const root of roots) {
    if (!existsSync(root)) continue;

    const dirs = readdirSync(root)
      .filter((name) => /^chromium-\d+$/.test(name))
      .sort((a, b) => Number(b.slice('chromium-'.length)) - Number(a.slice('chromium-'.length)));

    for (const dir of dirs) {
      const candidates = [
        join(
          root,
          dir,
          'chrome-mac-arm64',
          'Google Chrome for Testing.app',
          'Contents',
          'MacOS',
          'Google Chrome for Testing',
        ),
        join(root, dir, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        join(root, dir, 'chrome-linux', 'chrome'),
      ];

      for (const candidate of candidates) {
        if (existsSync(candidate)) return candidate;
      }
    }
  }

  return undefined;
}

function resolveChrome(explicit: string | undefined): string | undefined {
  if (explicit) return explicit;

  const configured = process.env['CHROME_PATH'];

  if (configured && existsSync(configured)) return configured;

  const playwright = findPlaywrightChromium();

  if (playwright) return playwright;

  const systemCandidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];

  for (const candidate of systemCandidates) {
    if (existsSync(candidate)) return candidate;
  }

  return undefined;
}

function imageRequest(item: NetworkItem): ImageRequest {
  const request = new URL(item.url);
  const source = request.searchParams.get('url') ?? '';
  const sourceUrl = new URL(source, request.origin);

  return {
    url: item.url,
    sourcePath: source,
    sourceUrl: sourceUrl.href,
    name: decodeURIComponent(sourceUrl.pathname.split('/').pop() ?? source),
    w: request.searchParams.get('w') ?? '?',
    type: item.mimeType ?? '?',
    kb: +((item.transferSize ?? 0) / 1024).toFixed(1),
  };
}

function safePreviewUrl(imageUrl: string, auditedOrigin: string): string | undefined {
  try {
    const parsed = new URL(imageUrl);
    const expected = new URL(auditedOrigin);

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;

    if (parsed.origin !== expected.origin) return undefined;

    return parsed.href;
  } catch {
    return undefined;
  }
}

function markdownCell(value: string | undefined): string {
  return (value ?? '-').replaceAll('|', '｜').replace(/\s+/g, ' ').trim() || '-';
}

function sentence(value: string): string {
  const text = markdownCell(value);

  return text === '-' || /[.!?]$/.test(text) ? text : `${text}.`;
}

function flattenEvidence(value: unknown, prefix = '', target: Record<string, string> = {}): Record<string, string> {
  if (Array.isArray(value)) {
    target[prefix.slice(0, -1)] = value
      .map((item: unknown) => (typeof item === 'object' && item !== null ? JSON.stringify(item) : String(item)))
      .join('; ');
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, nested] of Object.entries(value)) flattenEvidence(nested, `${prefix}${key}.`, target);
  } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    target[prefix.slice(0, -1)] = String(value);
  }

  return target;
}

function printEvidence(items: readonly DetailItem[]): void {
  const rows = items.map((item) => flattenEvidence(item));
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];

  if (columns.length === 0) return;

  console.log(`| ${columns.map(markdownCell).join(' | ')} |`);
  console.log(`| ${columns.map(() => '---').join(' | ')} |`);

  for (const row of rows) console.log(`| ${columns.map((key) => markdownCell(row[key])).join(' | ')} |`);
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Strips embedded base64 screenshot payloads from a parsed Lighthouse JSON report while preserving all category
 * scores, numeric metrics, and non-screenshot audit details.
 *
 * @param report - Parsed Lighthouse `.report.json` object.
 * @returns Shallow copy without `fullPageScreenshot`, `audits.screenshot-thumbnails`, or `audits.final-screenshot`.
 *
 * @example
 * stripLighthouseScreenshots({ fullPageScreenshot: {}, audits: { 'final-screenshot': {}, lcp: { score: 1 } } });
 */
export function stripLighthouseScreenshots(report: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const cleaned: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(report)) {
    if (key === 'fullPageScreenshot') continue;

    if (key === 'audits' && isRecord(value)) {
      const audits: Record<string, unknown> = {};

      for (const [auditId, auditValue] of Object.entries(value)) {
        if (auditId === 'screenshot-thumbnails' || auditId === 'final-screenshot') continue;

        audits[auditId] = auditValue;
      }

      cleaned[key] = audits;
    } else {
      cleaned[key] = value;
    }
  }

  return cleaned;
}

function runOne(
  origin: string,
  path: string,
  mode: string,
  outDir: string,
  chromePath: string | undefined,
): FailedRun | AuditedRun {
  const parsed = new URL(path, DEFAULT_ORIGIN);
  const name = parsed.pathname === '/' ? 'home' : parsed.pathname.slice(1).replace(/[^a-zA-Z0-9._-]+/g, '_');
  const query = parsed.search === '' ? '' : `-${createHash('sha256').update(parsed.search).digest('hex').slice(0, 8)}`;
  const slug = `${name}${query}-${mode}`;
  const outPrefix = join(outDir, slug);
  const args = [
    '--yes',
    '--loglevel=error',
    `lighthouse@${LIGHTHOUSE_VERSION}`,
    `${origin}${path}`,
    '--output=json',
    '--output=html',
    // Lighthouse replaces the last extension with .report.json and .report.html for multiple formats.
    `--output-path=${outPrefix}.json`,
    '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
    '--quiet',
    '--only-categories=performance,accessibility,best-practices,seo',
  ];

  if (mode === 'desktop') args.push('--preset=desktop');

  const env = chromePath ? { ...process.env, CHROME_PATH: chromePath } : process.env;
  const res = spawnSync('npx', args, { encoding: 'utf8', env, timeout: 120_000 });

  if (res.status !== 0) {
    const detail = res.error?.message ?? res.stderr.trim();

    return { path, mode, error: detail ? detail.slice(-400) : `Lighthouse exited with status ${String(res.status)}` };
  }

  let categories: NonNullable<LighthouseReport['categories']>;
  let audits: NonNullable<LighthouseReport['audits']>;

  try {
    const raw: unknown = JSON.parse(readFileSync(`${outPrefix}.report.json`, 'utf8'));
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Lighthouse writes this report. Check the required sections before use.
    const report: LighthouseReport = JSON.parse(JSON.stringify(raw));

    if (report.runtimeError) throw new Error(report.runtimeError.message ?? report.runtimeError.code);
    if (!report.categories || !report.audits) throw new Error('Lighthouse returned no category or audit data');
    if (!existsSync(`${outPrefix}.report.html`)) throw new Error('Lighthouse did not write its HTML report');

    ({ categories, audits } = report);

    if (isRecord(raw))
      writeFileSync(`${outPrefix}.report.json`, `${JSON.stringify(stripLighthouseScreenshots(raw))}\n`);
  } catch (error) {
    return { path, mode, error: error instanceof Error ? error.message : String(error) };
  }

  const cat = (id: string): number => Math.round((categories[id]?.score ?? 0) * 100);
  const audit = (id: string): Audit | undefined => audits[id];
  const imgWastedBytes =
    audit('image-delivery-insight')?.details?.overallSavingsBytes ??
    audit('uses-responsive-images')?.details?.overallSavingsBytes ??
    0;

  const nonPerfect: NonPerfect[] = [];

  for (const [catId, catObj] of Object.entries(categories)) {
    for (const ref of catObj.auditRefs) {
      if (ref.weight === 0 && catId === 'performance') continue;

      const a = audits[ref.id];

      if (a && a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'notApplicable') {
        nonPerfect.push({
          cat: catId,
          id: ref.id,
          score: a.score,
          title: a.title,
          display: a.displayValue ?? a.title,
          description: a.description ?? '',
          warnings: a.warnings ?? [],
          evidence: a.details?.items ?? [],
        });
      }
    }
  }

  const imgInsight = audit('image-delivery-insight');

  if (imgInsight && imgInsight.score !== null && imgInsight.score < 1) {
    const items = (imgInsight.details?.items ?? []).map((it) => ({
      wastedBytes: it.wastedBytes,
      reasons: it.subItems?.items?.map((s) => s.reason),
    }));

    nonPerfect.push({
      cat: 'insight',
      id: 'image-delivery-insight',
      score: imgInsight.score,
      title: imgInsight.title,
      description: imgInsight.description ?? '',
      items,
    });
  }

  const images: AuditedRun['images'][number][] = [];

  for (const item of audit('network-requests')?.details?.items ?? []) {
    if (!item.url.includes('/_next/image')) continue;

    const image = imageRequest(item);

    images.push({ ...image, preview: safePreviewUrl(image.url, origin) });
  }

  return {
    path,
    mode,
    report: slug,
    perf: cat('performance'),
    a11y: cat('accessibility'),
    bp: cat('best-practices'),
    seo: cat('seo'),
    fcp: audit('first-contentful-paint')?.displayValue ?? '-',
    lcp: audit('largest-contentful-paint')?.displayValue ?? '-',
    tbt: audit('total-blocking-time')?.displayValue ?? '-',
    cls: audit('cumulative-layout-shift')?.numericValue ?? 0,
    imgWastedKiB: +(imgWastedBytes / 1024).toFixed(1),
    images,
    nonPerfect,
  };
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const outDir = options.out
    ? (mkdirSync(options.out, { recursive: true }), options.out)
    : mkdtempSync(join(tmpdir(), 'fig-lh-'));
  const chromePath = resolveChrome(options.chrome);

  console.error(`Chrome: ${chromePath ?? 'default (auto)'}\nReports: ${outDir}`);
  const provenance = {
    origin: options.origin,
    auditedAt: new Date().toISOString(),
    auditorRevision: process.env['GITHUB_SHA'] ?? null,
    auditedRevision: await detectAuditedRevision(options.origin),
  };
  const repositoryUrl = `${process.env['GITHUB_SERVER_URL'] ?? 'https://github.com'}/${process.env['GITHUB_REPOSITORY'] ?? 'mojo-molotov/figatellultimate'}`;
  const commitLink = (revision: string | null): string =>
    revision === null || !/^[0-9a-f]{7,40}$/i.test(revision)
      ? 'unknown'
      : `[${revision.slice(0, 7)}](${repositoryUrl}/commit/${revision})`;
  const auditedAt = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(new Date(provenance.auditedAt));

  console.log(
    [
      '# Lighthouse audit',
      '',
      `- Audited origin [${provenance.origin}](${provenance.origin})`,
      `- Audit started \`${auditedAt}\``,
      `- Audit workflow commit ${commitLink(provenance.auditorRevision)}`,
      `- Audited website commit ${commitLink(provenance.auditedRevision)}`,
      `- Lighthouse \`${LIGHTHOUSE_VERSION}\``,
      '',
    ].join('\n'),
  );

  const results: (FailedRun | AuditedRun)[] = [];

  for (const mode of options.modes) {
    for (const path of options.paths) {
      results.push(runOne(options.origin, path, mode, outDir, chromePath));
    }
  }

  for (const mode of options.modes) {
    printMode(
      mode,
      results.filter((r) => r.mode === mode),
    );
  }

  const failed = results.filter((r) => r.error !== undefined).length;

  await writeFile(
    join(outDir, 'results.json'),
    JSON.stringify({ ...provenance, passed: results.length - failed, failed, skipped: 0 }, null, 2) + '\n',
  );
  const hasStrictFailure =
    options.strict &&
    results.some(
      (r) => r.error === undefined && (r.perf < 99 || r.a11y < 100 || r.bp < 100 || r.seo < 100 || r.cls > 0.01),
    );

  if (failed > 0 || hasStrictFailure) process.exit(1);
}

async function detectAuditedRevision(origin: string): Promise<string | null> {
  const configured = process.env['LIGHTHOUSE_AUDITED_REVISION']?.trim();

  if (configured) return configured;

  try {
    const response = await globalThis.fetch(`${origin}/`, {
      method: 'HEAD',
      signal: globalThis.AbortSignal.timeout(10_000),
    });
    const revision = response.headers.get('x-app-revision')?.trim();

    return revision && /^[0-9a-f]{7,40}$/i.test(revision) ? revision : null;
  } catch {
    return null;
  }
}

function printMode(mode: string, results: readonly (FailedRun | AuditedRun)[]): void {
  const audited = results.filter((result) => result.error === undefined);

  console.log(`\n## ${mode === 'desktop' ? 'Desktop' : 'Mobile'}\n`);
  console.log('### Scores\n');
  console.log('| Page | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | imgWasted | Audit | Full report |');
  console.log('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |');

  for (const r of results) {
    if (r.error !== undefined) {
      console.log(`| \`${r.path}\` | - | - | - | - | - | - | - | - | - | ✖ | - |`);
      continue;
    }

    console.log(
      `| \`${r.path}\` | ${String(r.perf)} | ${String(r.a11y)} | ${String(r.bp)} | ${String(r.seo)} | ${r.fcp} | ${r.lcp} | ${r.tbt} | ${r.cls.toFixed(4)} | ${String(r.imgWastedKiB)} KiB | ✓ | [HTML](files/${r.report}.report.html), [JSON](files/${r.report}.report.json) |`,
    );
  }

  if (results.some((r) => r.error !== undefined)) {
    console.log('\n### Audit errors\n');
    console.log('| Page | Error |');
    console.log('| --- | --- |');

    for (const r of results) {
      if (r.error !== undefined) console.log(`| \`${r.path}\` | ${r.error.replace(/\s+/g, ' ')} |`);
    }
  }

  if (audited.some((r) => r.images.length > 0)) {
    console.log(`\n${LIGHTHOUSE_IMAGES_HEADING}\n`);
    console.log(
      '| Page | Preview | File | Source path | Source URL | Width | Type | Transfer | Optimized request URL |',
    );
    console.log('| --- | --- | --- | --- | --- | ---: | --- | ---: | --- |');

    for (const r of audited) {
      for (const image of r.images) {
        const preview = image.preview === undefined ? '-' : `![${image.name}](${image.preview})`;

        console.log(
          `| \`${r.path}\` | ${preview} | ${image.name} | \`${image.sourcePath}\` | [${image.sourceUrl}](${image.sourceUrl}) | ${image.w} | ${image.type} | ${String(image.kb)} KiB | [${image.url}](${image.url}) |`,
        );
      }
    }
  }

  const flagged = audited.filter((r) => r.nonPerfect.length > 0);

  if (flagged.length > 0) {
    console.log('\n### Non-perfect audits');
    console.log('| Page | Category | Audit | Score | Finding | Explanation | Warnings |');
    console.log('| --- | --- | --- | ---: | --- | --- | --- |');

    for (const r of flagged) {
      for (const np of r.nonPerfect) {
        const audit = `${np.title} (\`${np.id}\`)`;
        const explanation = sentence(np.description);
        const warnings = markdownCell((np.warnings ?? []).join(' '));

        if (np.items !== undefined) {
          for (const item of np.items) {
            const wasted = ((item.wastedBytes ?? 0) / 1024).toFixed(1);
            const reasons = markdownCell((item.reasons ?? []).join(' '));

            console.log(
              `| \`${r.path}\` | ${np.cat} | ${audit} | ${String(Math.round(np.score * 100))} | ${wasted} KiB, ${reasons} | ${explanation} | ${warnings} |`,
            );
          }
        } else {
          console.log(
            `| \`${r.path}\` | ${np.cat} | ${audit} | ${String(Math.round(np.score * 100))} | ${markdownCell(np.display)} | ${explanation} | ${warnings} |`,
          );
        }
      }
    }

    if (flagged.some((r) => r.nonPerfect.some((np) => np.evidence?.length))) {
      console.log('\n### Audit evidence');

      for (const r of flagged) {
        for (const np of r.nonPerfect) {
          if (!np.evidence?.length) continue;

          console.log(`\n#### \`${r.path}\`: ${np.title} (\`${np.id}\`)\n`);
          printEvidence(np.evidence);
        }
      }
    }
  }
}

if (import.meta.main) await main();
