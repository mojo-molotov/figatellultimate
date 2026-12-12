// Example app's published report: per-OS build, static acceptance and real-browser results, their logs, the content and
// routes rendered, and the generated artifacts' sizes. Run after `example:build` (and, when available, verify/browse):
// `node scripts/report.ts`. The report directory and step outcomes come from the environment, as the workflow sets them.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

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

interface ArtifactMetric {
  readonly name: string;
  readonly files: number;
  readonly bytes: number;
  readonly gzip: number;
}

/** The data rendered as one OS's report, separated from its collection for direct tests. */
export interface ExampleReportInput {
  readonly os: string;
  readonly node: string;
  readonly steps: readonly Step[];
  readonly locales: readonly LocaleMetric[];
  readonly routes: RouteMetric;
  readonly checks: { readonly total: number; readonly problems: readonly string[] };
  readonly artifacts: readonly ArtifactMetric[];
}

const cell = (value: unknown): string =>
  String(value ?? '-')
    .replaceAll('|', '｜')
    .replace(/\s+/g, ' ')
    .trim() || '-';

const mark = (outcome: string): string => (outcome === 'success' ? '✓' : outcome === 'failure' ? '✖' : '⏭');

const kib = (bytes: number): string => `${(bytes / 1024).toFixed(1)} KiB`;

/**
 * Renders one OS's build, acceptance and browser report as Markdown.
 *
 * @param input - The step results, content and route counts, static checks, artifact sizes and console logs.
 * @returns The report's Markdown, including a result count read by the reports index and collapsible console output.
 *
 * @example
 * renderExampleReport({ os: 'Linux', node: 'v26.0.0', steps: [], locales: [], routes: { mounted: 10, prerendered: 12,
 *   static: 12, other: [] }, checks: { total: 100, problems: [] }, artifacts: [] });
 */
export function renderExampleReport(input: ExampleReportInput): string {
  const passed = input.steps.filter((step) => step.outcome === 'success').length;
  const failed = input.steps.filter((step) => step.outcome === 'failure').length;
  const skipped = input.steps.length - passed - failed;
  const results = [`${String(passed)} passed`];

  if (failed > 0) results.push(`${String(failed)} failed`);

  if (skipped > 0) results.push(`${String(skipped)} skipped`);

  const lines = [
    `# Example app — ${input.os}`,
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
    `| Static acceptance checks | ${String(input.checks.total)} |`,
    `| Static acceptance failures | ${String(input.checks.problems.length)} |`,
    '',
    '## Generated artifacts',
    '',
    '| Artifact | Files | Raw | Gzip |',
    '| --- | ---: | ---: | ---: |',
    ...input.artifacts.map(
      (artifact) => `| ${artifact.name} | ${String(artifact.files)} | ${kib(artifact.bytes)} | ${kib(artifact.gzip)} |`,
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

  if (input.checks.problems.length > 0) {
    lines.push(
      '',
      '## Static acceptance failures',
      '',
      '| # | Problem |',
      '| ---: | --- |',
      ...input.checks.problems.map((problem, index) => `| ${String(index + 1)} | ${cell(problem)} |`),
    );
  }

  lines.push('', '## Console output', '');

  for (const step of input.steps) {
    lines.push(
      `<details><summary>${step.name}</summary><pre>`,
      step.log || 'No console output — step did not run.',
      '</pre></details>',
    );
  }

  return `${lines.join('\n')}\n`;
}

interface FileMetric {
  readonly files: number;
  readonly bytes: number;
  readonly gzip: number;
}

const filesUnder = (root: string, accept: (path: string) => boolean): string[] => {
  if (!existsSync(root)) return [];

  return readdirSync(root, { recursive: true, withFileTypes: true }).flatMap((entry) => {
    if (!entry.isFile()) return [];

    const path = join(entry.parentPath, entry.name);

    return accept(path) ? [path] : [];
  });
};

const measure = (name: string, files: readonly string[]): ArtifactMetric => {
  const metric: FileMetric = files.reduce(
    (total, file) => {
      const content = readFileSync(file);

      return {
        files: total.files + 1,
        bytes: total.bytes + content.length,
        gzip: total.gzip + gzipSync(content).length,
      };
    },
    { files: 0, bytes: 0, gzip: 0 },
  );

  return { name, ...metric };
};

const read = (path: string): string => (existsSync(path) ? readFileSync(path, 'utf8') : '');

const object = (value: unknown): Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null ? (value as Readonly<Record<string, unknown>>) : {};

const records = (value: unknown): readonly Readonly<Record<string, unknown>>[] =>
  Array.isArray(value)
    ? value.filter((entry): entry is Readonly<Record<string, unknown>> => typeof entry === 'object' && entry !== null)
    : [];

if (import.meta.main) {
  const reportDir = process.env['EXAMPLE_REPORT_DIR'] ?? '.tmp/example-report';
  const app = join(import.meta.dirname, '..', '.next', 'server', 'app');
  const staticDir = join(import.meta.dirname, '..', '.next', 'static');
  const searchDir = join(import.meta.dirname, '..', 'public', 'pagefind');
  const manifest = object(JSON.parse(read(join(app, '..', '..', 'prerender-manifest.json')) || '{}'));
  const routes = Object.entries(object(manifest['routes']));

  const other = routes.flatMap(([route, value]) => {
    const mode = object(value)['renderingMode'];

    return mode === undefined || mode === 'STATIC' ? [] : [`${route} (${String(mode)})`];
  });

  const verification = object(JSON.parse(read(join(reportDir, 'verify.json')) || '{}'));
  const problems = Array.isArray(verification['problems']) ? verification['problems'].map(String) : [];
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
    os: process.env['RUNNER_OS'] ?? process.platform,
    node: process.version,
    steps: [
      step('BUILD', 'Build the app', 'pnpm example:build'),
      step('VERIFY', 'Verify the generated site', 'pnpm example:verify'),
      step('BROWSE', 'Run the browser acceptance suite', 'pnpm example:browse'),
    ],
    locales,
    routes: { mounted, prerendered: routes.length, static: routes.length - other.length, other },
    checks: { total: typeof verification['checks'] === 'number' ? verification['checks'] : 0, problems },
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

  // Keep the generated files' sizes visible in the workflow log too.
  console.log(
    `Example report written to ${join(reportDir, 'report.md')} (${String(statSync(join(reportDir, 'report.md')).size)} bytes)`,
  );
}
