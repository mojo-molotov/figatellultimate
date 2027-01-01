// Example app's published report: per-OS build, static acceptance and real-browser results, their logs, the content and
// routes rendered, and the generated artifacts' sizes. Run after `example:build` (and, when available, verify/browse):
// `node scripts/report.ts`. The report directory and step outcomes come from the environment, as the workflow sets them.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

import { acceptanceStatus, type AcceptanceCriterion, type AcceptanceResults } from './acceptance.ts';

import { BROTLI_LABEL, sizesOf, type Sizes } from '../../../tooling/sizes.ts';

interface Step {
  readonly name: string;
  readonly command: string;
  readonly outcome: string;
  readonly log: string;
}

interface LocaleMetric {
  readonly locale: string;
  readonly mounted: number;
  readonly posts: number;
}

interface RouteMetric {
  readonly mounted: number | undefined;
  readonly prerendered: number;
  readonly static: number;
  readonly other: readonly string[];
}

interface ArtifactMetric extends Sizes {
  readonly name: string;
  readonly files: number;
}

/** The data rendered as one OS's report, separated from its collection for direct tests. */
export interface ExampleReportInput {
  readonly os: string;
  readonly node: string;
  readonly steps: readonly Step[];
  readonly locales: readonly LocaleMetric[];
  readonly routes: RouteMetric;
  readonly verify?: AcceptanceResults | undefined;
  readonly browse?: AcceptanceResults | undefined;
  readonly ocarina?: AcceptanceResults | undefined;
  readonly artifacts: readonly ArtifactMetric[];
}

const cell = (value: unknown): string =>
  String(value ?? '-')
    .replaceAll('|', '｜')
    .replace(/\s+/g, ' ')
    .trim() || '-';

const mark = (outcome: string): string =>
  outcome === 'success' ? '✓' : outcome === 'failure' || outcome === 'cancelled' ? '✖' : '⏭';

const kib = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KiB`;

function stepCounts(steps: readonly Step[]): { passed: number; failed: number; skipped: number } {
  const passed = steps.filter((step) => step.outcome === 'success').length;
  const failed = steps.filter((step) => step.outcome === 'failure' || step.outcome === 'cancelled').length;

  return { passed, failed, skipped: steps.length - passed - failed };
}

function acceptanceTable(
  title: string,
  results: AcceptanceResults | undefined,
  step: Step | undefined,
  unit: 'assertions' | 'steps' = 'assertions',
): string[] {
  const heading = ['', `## ${title}`, ''];

  if (results === undefined)
    return [...heading, step?.outcome === 'skipped' ? 'The step was skipped.' : 'Criterion results are unavailable.'];

  const details = results.criteria.flatMap(({ criterion, problems, skipped, blocked }) => [
    ...problems.map((problem) => `| ${cell(criterion)} | ${cell(problem)} |`),
    ...(skipped === undefined ? [] : [`| ${cell(criterion)} | ${cell(skipped)} |`]),
    ...(blocked === undefined ? [] : [`| ${cell(criterion)} | ${cell(blocked)} |`]),
  ]);

  const counts = results.criteria.reduce((total, { checks }) => total + checks, 0);

  return [
    ...heading,
    `- ${String(results.criteria.length)} criteria, ${String(counts)} ${unit} executed`,
    ...(step?.outcome === 'success' ? [] : ['- Results available for the checks the script completed.']),
    '',
    `| Area | Criterion | ${unit === 'steps' ? 'Steps' : 'Checks'} | Result |`,
    '| --- | --- | ---: | --- |',
    ...results.criteria.map(
      (row) => `| ${cell(row.area)} | ${cell(row.criterion)} | ${String(row.checks)} | ${acceptanceStatus(row)} |`,
    ),
    ...(details.length === 0
      ? []
      : ['', '### Details', '', '| Criterion | Problem or reason |', '| --- | --- |', ...details]),
  ];
}

/**
 * Renders one OS's build, acceptance and browser report as Markdown.
 *
 * @param input - The step results, content and route counts, static checks, artifact sizes and console logs.
 * @returns The report's Markdown, including step results, structured acceptance tables and collapsible console output.
 *
 * @example
 * renderExampleReport({ os: 'Linux', node: 'v26.0.0', steps: [], locales: [], routes: { mounted: 10, prerendered: 12,
 *   static: 12, other: [] }, artifacts: [] });
 */
export function renderExampleReport(input: ExampleReportInput): string {
  const { passed, failed, skipped } = stepCounts(input.steps);
  const results = [`${String(passed)} passed`];

  if (failed > 0) results.push(`${String(failed)} failed`);

  if (skipped > 0) results.push(`${String(skipped)} skipped`);

  const lines = [
    `# Example app: ${input.os}`,
    '',
    `- results: ${results.join(', ')}`,
    `- Node.js: ${input.node}`,
    '',
    '| Step | Command | Result |',
    '| --- | --- | --- |',
    ...input.steps.map((step) => `| ${step.name} | \`${step.command}\` | ${mark(step.outcome)} |`),
    '',
    '## Content and rendering',
    '',
    '| Locale | Mounted URLs | Blog entries |',
    '| --- | ---: | ---: |',
    ...input.locales.map((locale) => `| ${locale.locale} | ${String(locale.mounted)} | ${String(locale.posts)} |`),
    '',
    '| Rendering metric | Value |',
    '| --- | ---: |',
    `| Mounted URLs | ${input.routes.mounted === undefined ? '-' : String(input.routes.mounted)} |`,
    `| Routes in the prerender manifest | ${String(input.routes.prerendered)} |`,
    `| Fully static routes | ${String(input.routes.static)} |`,
    `| Other rendering modes | ${String(input.routes.other.length)} |`,
    '',
    '## Generated artifacts',
    '',
    `| Artifact | Files | Raw | Gzip | ${BROTLI_LABEL} |`,
    '| --- | ---: | ---: | ---: | ---: |',
    ...input.artifacts.map(
      ({ name, files, raw, gzip, brotli }) =>
        `| ${name} | ${String(files)} | ${kib(raw)} | ${kib(gzip)} | ${kib(brotli)} |`,
    ),
  ];

  if (input.routes.other.length > 0) {
    lines.push(
      '',
      '### Routes not fully static',
      '',
      '| Route |',
      '| --- |',
      ...input.routes.other.map((route) => `| ${cell(route)} |`),
    );
  }

  lines.push(
    ...acceptanceTable(
      'Static acceptance',
      input.verify,
      input.steps.find(({ command }) => command === 'pnpm example:verify'),
    ),
  );
  lines.push(
    ...acceptanceTable(
      'Browser acceptance',
      input.browse,
      input.steps.find(({ command }) => command === 'pnpm example:browse'),
    ),
  );

  lines.push(
    ...acceptanceTable(
      'Looks, screens and pages',
      input.ocarina,
      input.steps.find(({ command }) => command === 'pnpm example:ocarina'),
      'steps',
    ),
  );

  lines.push('', '## Console output', '');

  for (const step of input.steps) {
    const content = step.log || 'No console output: the step did not run.';
    const fence = codeFenceFor(content);

    lines.push(`<details><summary>${html(step.name)}</summary>`, '', `${fence}text`, content, fence, '', '</details>');
  }

  return `${lines.join('\n')}\n`;
}

const html = (value: string): string => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function codeFenceFor(content: string): string {
  const runs = content.match(/`{3,}/g);
  const longest = runs === null ? 0 : Math.max(...runs.map((run) => run.length));

  return '`'.repeat(Math.max(3, longest + 1));
}

const filesUnder = (root: string, accept: (path: string) => boolean): string[] => {
  if (!existsSync(root)) return [];

  return readdirSync(root, { recursive: true, withFileTypes: true }).flatMap((entry) => {
    if (!entry.isFile()) return [];

    const path = join(entry.parentPath, entry.name);

    return accept(path) ? [path] : [];
  });
};

const measure = (name: string, files: readonly string[]): ArtifactMetric => ({
  name,
  files: files.length,
  ...sizesOf(files.map((file) => readFileSync(file))),
});

const read = (path: string): string => (existsSync(path) ? readFileSync(path, 'utf8') : '');

const object = (value: unknown): Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null ? (value as Readonly<Record<string, unknown>>) : {};

const records = (value: unknown): readonly Readonly<Record<string, unknown>>[] =>
  Array.isArray(value)
    ? value.filter((entry): entry is Readonly<Record<string, unknown>> => typeof entry === 'object' && entry !== null)
    : [];

function isCriterion(value: unknown): value is AcceptanceCriterion {
  const { area, criterion, checks, problems, skipped, blocked } = object(value);

  return (
    typeof area === 'string' &&
    typeof criterion === 'string' &&
    typeof checks === 'number' &&
    Number.isSafeInteger(checks) &&
    checks >= 0 &&
    Array.isArray(problems) &&
    problems.every((problem: unknown) => typeof problem === 'string') &&
    (skipped === undefined || typeof skipped === 'string') &&
    (blocked === undefined || typeof blocked === 'string')
  );
}

function readAcceptance(path: string): AcceptanceResults | undefined {
  try {
    const criteria = object(JSON.parse(read(path)))['criteria'];

    return Array.isArray(criteria) && criteria.every(isCriterion) ? { criteria } : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Reads Ocarina's JSON results (campaign, suite, test, then its outcome and its steps) as acceptance criteria.
 *
 * @param text - The file Ocarina wrote.
 * @returns One criterion a test, or nothing when the file is not one of Ocarina's.
 *
 * @example
 * ocarinaResults('{"Readers":{"Phones":{"Phone 320x700":[{"status":"success"},22,"phone-320"]}}}');
 */
export function ocarinaResults(text: string): AcceptanceResults | undefined {
  let campaigns: Readonly<Record<string, unknown>>;

  try {
    campaigns = object(JSON.parse(text));
  } catch {
    return undefined;
  }

  const criteria = Object.values(campaigns).flatMap((suites) =>
    Object.entries(object(suites)).flatMap(([area, tests]) =>
      Object.entries(object(tests)).map(([criterion, test]): AcceptanceCriterion => {
        const [outcome, steps]: readonly unknown[] = Array.isArray(test) ? test : [];
        const { status, error } = object(outcome);
        const checks = typeof steps === 'number' && steps > 0 ? steps : 0;

        if (status === 'success') return { area, criterion, checks, problems: [] };

        // Ocarina writes no outcome for a test it never ran.
        if (status === undefined) return { area, criterion, checks, problems: [], blocked: 'The test did not run' };

        return { area, criterion, checks, problems: [typeof error === 'string' ? error : 'Failed without a message'] };
      }),
    ),
  );

  return criteria.length > 0 ? { criteria } : undefined;
}

/**
 * Ocarina names its results file at random. An interrupted run may have only screenshots.
 * @param reportDir - Root of the example report.
 * @returns The completed results, when available.
 */
export function readOcarinaResults(reportDir: string): AcceptanceResults | undefined {
  const [file] = filesUnder(join(reportDir, 'ocarina', 'results'), (path) => path.endsWith('.json'));

  return file === undefined ? undefined : ocarinaResults(read(file));
}

if (import.meta.main) {
  const reportDir = process.env['EXAMPLE_REPORT_DIR'] ?? '.tmp/example-report';
  const app = join(import.meta.dirname, '..', '.next', 'server', 'app');
  const staticDir = join(import.meta.dirname, '..', '.next', 'static');
  const searchDir = join(import.meta.dirname, '..', 'public', 'pagefind');
  const manifest = object(JSON.parse(read(join(app, '..', '..', 'prerender-manifest.json')) || '{}'));
  const routes = Object.keys(object(manifest['routes']));

  // What a route leaves to the request is its `postponed` state, beside its HTML (see `verify.ts`).
  const other = routes.filter(
    (route) =>
      object(JSON.parse(read(join(app, `${route === '/' ? 'index' : route}.meta`)) || '{}'))['postponed'] !== undefined,
  );

  const locales: LocaleMetric[] = [];
  let mounted: number | undefined;

  try {
    const generated = join(import.meta.dirname, '..', '.figatellultimate');
    const urls = object(await import(pathToFileURL(join(generated, 'urls', 'index.js')).href));
    const blog = object(await import(pathToFileURL(join(generated, 'blog', 'index.js')).href));
    const mountedUrls = records(urls['mountedUrls']);
    const blogIndex = records(blog['blogIndex']);

    mounted = mountedUrls.length;

    for (const locale of new Set(
      mountedUrls.map((entry) => entry['locale']).filter((locale) => typeof locale === 'string'),
    )) {
      locales.push({
        locale,
        mounted: mountedUrls.filter((entry) => entry['locale'] === locale).length,
        posts: blogIndex.filter((entry) => entry['locale'] === locale && entry['reserved'] !== true).length,
      });
    }
  } catch {
    mounted = undefined;
  }

  const step = (id: string, name: string, command: string): Step => ({
    name,
    command,
    outcome: process.env[`EXAMPLE_${id}_OUTCOME`] ?? 'skipped',
    log: read(join(reportDir, `${id.toLowerCase()}.log`)),
  });

  const input: ExampleReportInput = {
    os: `${process.env['RUNNER_OS'] ?? process.platform}${process.env['CACHE_COMPONENTS'] === '1' ? ', Cache Components' : ''}`,
    node: process.version,
    steps: [
      step('BUILD', 'Build the app', 'pnpm example:build'),
      step('VERIFY', 'Verify the generated site', 'pnpm example:verify'),
      step('BROWSE', 'Run the browser acceptance suite', 'pnpm example:browse'),
      step('OCARINA', 'Check every look, screen and page', 'pnpm example:ocarina'),
    ],
    locales,
    routes: { mounted, prerendered: routes.length, static: routes.length - other.length, other },
    verify: readAcceptance(join(reportDir, 'verify.json')),
    browse: readAcceptance(join(reportDir, 'browse.json')),
    ocarina: readOcarinaResults(reportDir),
    artifacts: [
      measure(
        'Prerendered HTML',
        filesUnder(app, (path) => path.endsWith('.html')),
      ),
      measure(
        'Client JavaScript',
        filesUnder(staticDir, (path) => path.endsWith('.js')),
      ),
      measure(
        'CSS',
        filesUnder(staticDir, (path) => path.endsWith('.css')),
      ),
      measure(
        'Search indexes',
        filesUnder(searchDir, () => true),
      ),
    ],
  };

  mkdirSync(reportDir, { recursive: true });
  writeFileSync(join(reportDir, 'report.md'), renderExampleReport(input));
  writeFileSync(join(reportDir, 'results.json'), `${JSON.stringify(stepCounts(input.steps))}\n`);

  // Keep the generated files' sizes visible in the workflow log too.
  console.log(
    `Example report written to ${join(reportDir, 'report.md')} (${String(statSync(join(reportDir, 'report.md')).size)} bytes)`,
  );
}
