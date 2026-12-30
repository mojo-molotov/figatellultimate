// Load test (`pnpm example:load [--posts N]`): the example copied to `.tmp/load-<N>/` (gitignored), with N generated
// posts per locale spread over the blog's four subcategories, each read through its strictly typed getter by a module
// of the copy, then timed (figatellultimate build, typecheck, next build, search index) and measured (JavaScript,
// HTML, generated code, navigation in Chromium, a burst of clicks on next with the server a cold CDN away, with and
// without the listings' batches). Its report is written by `tooling/load-report.ts`. Plain Node, as `verify.ts`.
import { spawn, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { gzipSync } from 'node:zlib';

import { chromium, type Page } from 'playwright';

import { SITE_ORIGIN } from '../site-origin.ts';

import {
  benchmarkProcess,
  currentEnvironment,
  loadPreviousBenchmark,
  writeBenchmarkArtifacts,
  type BenchmarkMeasurement,
} from '../../../tooling/benchmarks.ts';
import { sizesOf } from '../../../tooling/sizes.ts';
import { CACHES, cacheSizesOf, STEPS } from '../../../tooling/benchmarks/caches.ts';
import { weighScripts, writeLoadReport, type LoadMeasurements } from '../../../tooling/load-report.ts';

type TransferKind = keyof LoadMeasurements['navigation'][number]['bytes'];
type ClickTimes = NonNullable<LoadMeasurements['pagination']>['listings'][number]['withBatches'];

type Suite = 'all' | 'pipeline' | 'next-attribution' | 'profiles';

function isSuite(value: string): value is Suite {
  return value === 'all' || value === 'pipeline' || value === 'next-attribution' || value === 'profiles';
}

const { values } = parseArgs({
  options: {
    posts: { type: 'string', default: '500' },
    port: { type: 'string', default: '3199' },
    runs: { type: 'string', default: '1' },
    suite: { type: 'string', default: 'all' },
    profile: { type: 'boolean', default: false },
    baseline: { type: 'boolean', default: false },
    warm: { type: 'boolean', default: false },
    previous: { type: 'string' },
    'skip-navigation': { type: 'boolean', default: false },
  },
});

if (!isSuite(values.suite))
  throw new TypeError(`--suite must be one of all, pipeline, next-attribution, profiles (got "${values.suite}")`);

const suite: Suite = values.suite;

const posts = Number(values.posts);
const port = Number(values.port);
const runs = Number(values.runs);

if (!Number.isInteger(posts) || posts < 0) throw new TypeError('--posts must be a whole number');

if (!Number.isInteger(runs) || runs < 1) throw new TypeError('--runs must be a positive integer');

const example = join(import.meta.dirname, '..');
const target = join(example, '..', '..', '.tmp', `load-${String(posts)}`);

// --- The copy ----------------------------------------------------------------------------------------------------
const SKIP = new Set([
  'node_modules',
  '.next',
  '.figatellultimate',
  '.content-collections',
  '.tmp',
  'pagefind',
  'tsconfig.tsbuildinfo',
]);

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(example, target, { recursive: true, filter: (source) => !SKIP.has(basename(source)) });
symlinkSync(join(example, 'node_modules'), join(target, 'node_modules'), 'dir');

// A repository of its own, as a user's site: Tailwind gives up every exclusion in a folder git ignores, as `.tmp/` is,
// and would read the 180,000 files of the packages at each build. A link is no folder for git: named without a slash.
const git = spawnSync('git', ['init', '--quiet', target], { encoding: 'utf8' });

if (git.status !== 0) throw new Error(`git init failed in the copy: ${git.stderr}`);

writeFileSync(join(target, '.git', 'info', 'exclude'), 'node_modules\n');

// Next stops at the nearest repository, and the packages are in the workspace's: the copy's config names it.
const nextConfig = join(target, 'next.config.ts');
const configured = readFileSync(nextConfig, 'utf8');
const options = 'const nextConfig: NextConfig = {';

if (!configured.includes(options)) throw new Error(`next.config.ts no longer holds "${options}"`);

writeFileSync(
  nextConfig,
  configured.replace(options, `${options}\n  turbopack: { root: ${JSON.stringify(join(example, '..', '..'))} },`),
);

// The published demo excludes the entire blog. Only the disposable full load test needs a large sitemap.
if (suite === 'all' && posts > 0) {
  const config = join(target, 'figatellultimate.config.ts');
  const source = readFileSync(config, 'utf8');

  if (!source.includes('indexed: false,')) throw new Error('Expected the demo blog to opt out of indexing');

  writeFileSync(config, source.replace('indexed: false,', 'indexed: true,'));
}

// --- The content: real posts' bodies, new titles, dates, tags and authors (deterministic) ------------------------
let seed = 42;

const random = (): number => {
  seed = (seed * 1_103_515_245 + 12_345) % 2 ** 31;

  return seed / 2 ** 31;
};

const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)] ?? list[0]!;

const bodyOf = (path: string): string =>
  readFileSync(path, 'utf8')
    .replace(/^---[\s\S]*?---\n/, '')
    .replace(/^# .*\n/m, '');

const BODIES = {
  fr: bodyOf(join(example, 'content/blog/empire/decrees/imperial-decree-on-banning-of-cors-errors.mdx')),
  en: bodyOf(join(example, 'content/blog/empire/decrees/en/imperial-decree-on-banning-of-cors-errors.mdx')),
};

const SUBCATEGORIES = ['empire/decrees', 'empire/chronicles', 'maquis/corsicamon', 'maquis/kitchen'];
const generatedUrls = new Set<string>();
const COVERS = readdirSync(join(example, 'public/covers'));

for (let i = 0; i < posts; i++) {
  const slug = `load-${String(i).padStart(5, '0')}`;
  const category = SUBCATEGORIES[i % SUBCATEGORIES.length] ?? '';
  const folder = join(target, 'content/blog', category);
  const day = new Date(Date.UTC(2020, 0, 1) + Math.floor(random() * 6 * 365) * 86_400_000).toISOString().slice(0, 10);
  const tags = ['piano', 'violin', 'flute', 'harp'].filter(() => random() < 0.5);
  const authors = random() < 0.2 ? ['igor', 'napoleon'] : [pick(['igor', 'napoleon'])];
  const cover = pick(COVERS);

  for (const [locale, title] of [
    ['fr', `Article de charge n° ${String(i)}`],
    ['en', `Load post #${String(i)}`],
  ] as const) {
    const dir = locale === 'fr' ? folder : join(folder, 'en');

    generatedUrls.add(`${SITE_ORIGIN}${locale === 'fr' ? '' : '/en'}/blog/${category}/${slug}`);
    mkdirSync(dir, { recursive: true });

    const frontmatter = [
      '---',
      `featuredPictureUrl: /covers/${cover}`,
      `title: '${title}'`,
      `metadescription: '${locale === 'fr' ? 'Un article généré pour le test de charge' : 'A post generated for the load test'}'`,
      `date: ${day}`,
      `authors: [${authors.join(', ')}]`,
      `tags: [${tags.join(', ')}]`,
      '---',
    ].join('\n');

    writeFileSync(join(dir, `${slug}.mdx`), `${frontmatter}\n\n# ${title}\n${BODIES[locale]}`);
  }
}

// --- The strictly typed getters, under load ------------------------------------------------------------------------
// Every generated post read through `getBlogPost`, its query literal: the type that checks it (`BlogPostTree`, a leaf
// per post and its locales) grows with the content, so the timed typecheck measures it at this size. Wrong queries
// under `@ts-expect-error`: a type accepting anything would fail the typecheck, never pass it for nothing.
// There for the typecheck only: no app holds thousands of such calls, and the scan of unused messages would read
// them in every other build timed.
const typedCalls: string[] = [];

for (let i = 0; i < posts; i++) {
  const [category, subcategory] = (SUBCATEGORIES[i % SUBCATEGORIES.length] ?? '').split('/');
  const slug = `load-${String(i).padStart(5, '0')}`;

  for (const locale of ['fr', 'en'])
    typedCalls.push(
      `  void getBlogPost({ locale: '${locale}', category: '${category ?? ''}', subcategory: '${subcategory ?? ''}', slug: '${slug}' });`,
    );
}

const typedGetters = join(target, 'lib', 'load-typed-getters.ts');

function writeTypedGetters(): void {
  if (posts === 0) return;

  mkdirSync(join(target, 'lib'), { recursive: true });
  writeFileSync(
    typedGetters,
    [
      '// Written by the load test: every generated post through its strictly typed getter, checked by the typecheck.',
      "import { getBlogPost } from '#figatellultimate/blog';",
      '',
      'export function readEveryPost(): void {',
      ...typedCalls,
      '}',
      '',
      'export function rejectWrongQueries(): void {',
      '  // @ts-expect-error a slug the content does not have',
      `  void getBlogPost({ locale: 'fr', category: 'empire', subcategory: 'decrees', slug: 'load-${String(posts).padStart(5, '0')}' });`,
      '  // @ts-expect-error a post of another subcategory',
      "  void getBlogPost({ locale: 'fr', category: 'empire', subcategory: 'chronicles', slug: 'load-00000' });",
      '  // @ts-expect-error a locale the site does not declare',
      "  void getBlogPost({ locale: 'de', category: 'empire', subcategory: 'decrees', slug: 'load-00000' });",
      '}',
      '',
    ].join('\n'),
  );
}

// --- Timed steps -------------------------------------------------------------------------------------------------
const bin = (name: string): string => join(target, 'node_modules/.bin', name);
const timings: Record<string, number> = {};
const measurements: BenchmarkMeasurement[] = [];

function quoteShellArg(value: string): string {
  return process.platform === 'win32' ? `"${value.replaceAll('"', '\\"')}"` : `'${value.replaceAll("'", `'"'"'`)}'`;
}

/** Cross-platform `--prepare` command for hyperfine so every repetition starts from a clean, cold state. */
function cleanCommand(...paths: readonly string[]): string {
  const script = `const fs=require('node:fs');for(const p of ${JSON.stringify(paths)})fs.rmSync(p,{recursive:true,force:true});`;

  return `${quoteShellArg(process.execPath)} -e ${quoteShellArg(script)}`;
}

/** Everything a build of the content leaves behind: erased, the next one starts cold. */
const OUTPUT = '.figatellultimate';
const CONTENT_STATE = [OUTPUT, ...CACHES.map((cache) => cache.path)];

function readIfPresent(path: string): string | undefined {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

/** Cross-platform `--prepare` command toggling a marker at the end of one file, to time a build after one edit. */
function touchOneFileCommand(file: string, comment: readonly [open: string, close: string]): string {
  const script = [
    `const fs=require('node:fs');`,
    `const f=${JSON.stringify(file)};`,
    `const s=fs.readFileSync(f,'utf8');`,
    `const next=s.includes('bench-tick-a')?s.replace('bench-tick-a','bench-tick-b'):s.includes('bench-tick-b')?s.replace('bench-tick-b','bench-tick-a'):s+${JSON.stringify(`\n${comment[0]} bench-tick-a ${comment[1]}\n`)};`,
    `fs.writeFileSync(f,next);`,
  ].join('');

  return `${quoteShellArg(process.execPath)} -e ${quoteShellArg(script)}`;
}

/** Cross-platform `--prepare` command adding a copy of one post, or removing it: the list of posts changes each time. */
function toggleCopyCommand(file: string, copy: string): string {
  const script = `const fs=require('node:fs');const [f,c]=${JSON.stringify([file, copy])};if(fs.existsSync(c))fs.rmSync(c);else fs.copyFileSync(f,c);`;

  return `${quoteShellArg(process.execPath)} -e ${quoteShellArg(script)}`;
}

async function run(
  label: string,
  command: string,
  args: readonly string[],
  options: {
    readonly prepare?: string | undefined;
    readonly warmup?: number | undefined;
    readonly runs?: number | undefined;
  } = {},
): Promise<void> {
  const measurement = await benchmarkProcess(label, command, args, {
    cwd: target,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    shell: process.platform === 'win32',
    runs: options.runs ?? runs,
    prepare: options.prepare,
    warmup: options.warmup,
  });

  measurements.push(measurement);
  timings[label] = measurement.durationMs / 1000;

  console.log(`✓ ${label}: ${timings[label].toFixed(1)} s`);
}

if (suite === 'all' || suite === 'pipeline') {
  await run(STEPS.cold, bin('figatellultimate'), ['build'], { prepare: cleanCommand(...CONTENT_STATE) });
  // Right after the build it is compared with, on the same machine. Cold only: a warm build starts no worker.
  await run(STEPS.withoutWorkers, bin('figatellultimate'), ['build', '--no-workers'], {
    prepare: cleanCommand(...CONTENT_STATE),
  });

  if (values.warm) {
    await run(STEPS.unchanged, bin('figatellultimate'), ['build'], { warmup: 1 });

    if (posts > 0) {
      const folder = join('content', 'blog', SUBCATEGORIES[0] ?? '');
      const copy = join(folder, 'load-added.mdx');

      await run(STEPS.added, bin('figatellultimate'), ['build'], {
        prepare: toggleCopyCommand(join(folder, 'load-00000.mdx'), copy),
        warmup: 1,
      });
      rmSync(join(target, copy), { force: true });
    }

    for (const [label, file, comment] of [
      [STEPS.post, join('content', 'blog', SUBCATEGORIES[0] ?? '', 'load-00000.mdx'), ['{/*', '*/}']],
      [STEPS.app, join('components', 'layout', 'github-icon.tsx'), ['/*', '*/']],
    ] as const) {
      const path = join(target, file);

      const original = readIfPresent(path);

      if (original === undefined) continue;

      try {
        await run(label, bin('figatellultimate'), ['build'], {
          prepare: touchOneFileCommand(file, comment),
          warmup: 1,
        });
      } finally {
        writeFileSync(path, original);
      }
    }

    // The warm-up run settles the caches the edits above left, then each run misses only what its step erases.
    for (const [label, missing] of [
      [STEPS.restored, OUTPUT],
      ...CACHES.map(({ path, without }) => [without, path] as const),
    ] as const)
      await run(label, bin('figatellultimate'), ['build'], { prepare: cleanCommand(missing), warmup: 1 });
  }

  // Next generates the route types (`PageProps`, `LayoutProps`) the app's typecheck reads.
  await run('next typegen', bin('next'), ['typegen'], { prepare: cleanCommand('.next/types') });
  writeTypedGetters();
  await run(STEPS.typecheckCold, bin('tsc'), ['--noEmit'], { prepare: cleanCommand('tsconfig.tsbuildinfo') });

  if (values.warm) await run(STEPS.typecheckWarm, bin('tsc'), ['--noEmit'], { warmup: 1 });

  rmSync(typedGetters, { force: true });
}

if (suite === 'next-attribution') {
  // Build `.figatellultimate/` once (untimed) so `next build` and its baseline run on the same prebuilt content.
  await benchmarkProcess('prepare: figatellultimate build', bin('figatellultimate'), ['build'], {
    cwd: target,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    shell: process.platform === 'win32',
    timing: 'direct',
  });
}

// Right before the build it is compared with: a shared machine changes speed within the half hour the steps take.
let baseline: BenchmarkMeasurement | undefined;

if ((suite === 'all' && values.baseline) || suite === 'next-attribution') {
  baseline = await benchmarkProcess('next build (baseline)', bin('next'), ['build'], {
    cwd: target,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', FIGATELLULTIMATE_SKIP_NEXT_PLUGIN: '1' },
    shell: process.platform === 'win32',
    runs,
    prepare: cleanCommand('.next'),
  });
  timings[baseline.label] = baseline.durationMs / 1000;
  console.log(`✓ ${baseline.label}: ${(baseline.durationMs / 1000).toFixed(1)} s`);
}

if (suite === 'all' || suite === 'next-attribution') {
  await run(STEPS.nextCold, bin('next'), ['build'], { prepare: cleanCommand('.next') });

  // The cold build just left its cache: no warm-up. Three runs at most, each as long as a build.
  if (values.warm) await run(STEPS.nextWarm, bin('next'), ['build'], { runs: Math.min(runs, 3) });

  await run(
    'figatellultimate search',
    bin('figatellultimate'),
    ['search', '--site', '.next/server/app', '--out', 'public/pagefind', '--locale-folders'],
    { prepare: cleanCommand('public/pagefind') },
  );
}

const profiles: BenchmarkMeasurement['profiles'][number][] = [];

if ((suite === 'all' && values.profile) || suite === 'profiles') {
  for (const [label, command, args, cleanPaths, folder] of [
    [STEPS.cold, bin('figatellultimate'), ['build'], CONTENT_STATE, 'figatellultimate-build'],
    // Right after the cold build, whose caches it finds: what is left to make faster once they are warm.
    ...(values.warm
      ? [[STEPS.unchanged, bin('figatellultimate'), ['build'], [], 'figatellultimate-build-warm'] as const]
      : []),
    [STEPS.nextCold, bin('next'), ['build'], ['.next'], 'next-build'],
  ] as const) {
    for (const path of cleanPaths) rmSync(join(target, path), { recursive: true, force: true });

    const directory = join(target, 'profiles', folder);

    const measurement = await benchmarkProcess(`profile: ${label}`, command, args, {
      cwd: target,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
      shell: process.platform === 'win32',
      profileDirectory: directory,
    });

    profiles.push(...measurement.profiles.map((profile) => ({ ...profile, label })));
    console.log(`✓ V8 CPU and heap profiles: ${label} (${String(measurement.profiles.length)} files)`);
  }
}

const previous = values.previous === undefined ? undefined : loadPreviousBenchmark(values.previous);

writeBenchmarkArtifacts(target, {
  title: `Benchmark: ${String(posts)} generated posts per locale`,
  measurements,
  baseline,
  profiles,
  environments: { [suite]: currentEnvironment() },
  workload: { posts, warm: values.warm },
  ...(suite === 'all' || suite === 'pipeline' ? { caches: cacheSizesOf(target) } : {}),
  previous,
});

if (suite !== 'all') process.exit(0);

// --- Static sizes ------------------------------------------------------------------------------------------------
const sizeOf = (path: string): number => {
  if (!existsSync(path)) return 0;

  const stat = statSync(path);

  return stat.isDirectory() ? readdirSync(path).reduce((sum, name) => sum + sizeOf(join(path, name)), 0) : stat.size;
};

const app = join(target, '.next/server/app');

const htmlFile = (url: string): string =>
  join(app, `${url.startsWith('/en') ? url : `/fr${url === '/' ? '' : url}`}.html`);

// Check primary locations, never an alternate link that happens to mention the missing page.
if (posts > 0) {
  const sitemap = readFileSync(join(app, 'sitemap.xml.body'), 'utf8');
  const locations = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]));

  for (const url of generatedUrls) {
    if (!locations.has(url)) throw new Error(`sitemap.xml: missing ${url}`);
  }

  console.log(`✓ sitemap.xml: ${String(generatedUrls.size)} generated posts`);
}

const firstPost = `/blog/${SUBCATEGORIES[0] ?? ''}/load-00000`;
const LISTS = ['/blog', '/blog/empire', `/blog/${SUBCATEGORIES[0] ?? ''}`, '/authors/igor'];
const PAGES = ['/', ...LISTS, '/docs', firstPost];
const staticJs = join(target, '.next/static');

const jsFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? jsFiles(join(dir, entry.name)) : entry.name.endsWith('.js') ? [join(dir, entry.name)] : [],
  );

const allJs = jsFiles(staticJs);

const loaded = new Map<string, { readonly html: Buffer; readonly scripts: ReadonlyMap<string, Buffer> }>();

for (const url of PAGES) {
  const html = existsSync(htmlFile(url)) ? readFileSync(htmlFile(url)) : Buffer.alloc(0);

  // Modern browsers skip `nomodule` scripts (the polyfills): not counted. Those the page preloads (a list's own) are.
  const scripts = [
    ...html.toString('utf8').matchAll(/<(?:script(?![^>]*noModule)[^>]+src|link[^>]+href)="\/_next\/([^"]+\.js)"/gi),
  ].map((match) => join(target, '.next', match[1] ?? ''));

  const js = [...new Set(scripts)].filter(existsSync).map((file) => [file, readFileSync(file)] as const);

  loaded.set(url, { html, scripts: new Map(js) });
}

const { shell, own } = weighScripts(new Map([...loaded].map(([url, { scripts }]) => [url, scripts])));

const pages = new Map(
  [...loaded].map(([url, { html, scripts }]): [string, LoadMeasurements['pages'][number]] => [
    url,
    { url, html: sizesOf([html]), scripts: sizesOf([...scripts.values()]), ownScripts: own.get(url) ?? sizesOf([]) },
  ]),
);

/** The French posts a listing holds, counted in the content: a subcategory's files, or an author's posts. */
const frenchPosts = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? entry.name === 'en'
        ? []
        : frenchPosts(join(dir, entry.name))
      : entry.name.endsWith('.mdx')
        ? [join(dir, entry.name)]
        : [],
  );

// --- Navigation in Chromium: what crosses the network, per step --------------------------------------------------
const navigation: LoadMeasurements['navigation'][number][] = [];
// Each listing's pagination, the server far away, with its batches and without them.
let pagination: LoadMeasurements['pagination'];

if (!values['skip-navigation']) {
  const server = spawn(bin('next'), ['start', '-p', String(port)], {
    cwd: target,
    stdio: 'ignore',
    shell: process.platform === 'win32',
  });

  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;

  try {
    let ready = false;

    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) throw new Error(`next start exited early with code ${String(server.exitCode)}`);

      const up = await fetch(`http://localhost:${String(port)}/`).then(
        (r) => r.ok,
        () => false,
      );

      if (up) {
        ready = true;
        break;
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    if (!ready) throw new Error(`next start did not respond on port ${String(port)} within 30s`);

    browser = await chromium.launch();
    const launched = browser;
    const page: Page = await (await launched.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    const transfers: { kind: TransferKind; bytes: number }[] = [];

    page.on('requestfinished', async (request) => {
      const sizes = await request.sizes().catch(() => undefined);
      const url = request.url();

      const kind =
        url.includes('_rsc=') || request.headers()['rsc'] === '1'
          ? 'RSC'
          : /\.(jpe?g|png|svg|webp)/.test(url)
            ? 'image'
            : url.endsWith('.js')
              ? 'JS'
              : request.resourceType() === 'document'
                ? 'HTML'
                : 'other';

      transfers.push({ kind, bytes: (sizes?.responseBodySize ?? 0) + (sizes?.responseHeadersSize ?? 0) });
    });
    const base = `http://localhost:${String(port)}`;

    const steps: [string, () => Promise<unknown>][] = [
      ['open the home page', () => page.goto(`${base}/`, { waitUntil: 'networkidle' })],
      [
        'go to the blog',
        async () => {
          await page.click('[data-slot="navbar-trigger"]:has-text("Blog")');
          await page.click('a[href="/blog"] >> nth=0');
        },
      ],
      // A category and a subcategory with generated posts, wherever their pages list them: through the navbar, then
      // on the category's first page.
      [
        'go to a category',
        async () => {
          await page.click('[data-slot="navbar-trigger"]:has-text("Blog")');
          await page.click('[data-slot="navbar-content"] a[href="/blog/maquis"]');
        },
      ],
      ['go to a subcategory', () => page.click('a[href="/blog/maquis/corsicamon"] >> nth=0')],
      ['page 2', () => page.click('[data-slot="pagination-next"]')],
      [
        'sort oldest first',
        async () => {
          await page.click('[data-slot="sort-select-trigger"]');
          await page.click('[data-slot="sort-select-item"] >> nth=1');
        },
      ],
      ['open a post', () => page.click('[data-slot="entry-card-link"] >> nth=0')],
      ['back to the list', () => page.goBack()],
      ['an author page', () => page.click('a[data-slot="entry-card-author"] >> nth=0')],
      [
        'search "migrations"',
        async () => {
          await page.keyboard.press('Control+k');
          await page.keyboard.type('migrations');
        },
      ],
    ];

    // Steps that change what their page shows, not the page.
    const IN_PLACE = new Set(['page 2', 'sort oldest first', 'search "migrations"']);

    for (const [label, action] of steps) {
      transfers.length = 0;
      await action();
      await page.waitForLoadState('networkidle').catch(() => undefined);
      await page.waitForTimeout(1500);

      const by = (kind: TransferKind): number =>
        transfers.filter((t) => t.kind === kind).reduce((sum, t) => sum + t.bytes, 0);

      navigation.push({
        step: label,
        kind: label === steps[0]?.[0] ? 'load' : IN_PLACE.has(label) ? 'in place' : 'transition',
        rscRequests: transfers.filter((t) => t.kind === 'RSC').length,
        bytes: { HTML: by('HTML'), RSC: by('RSC'), JS: by('JS'), image: by('image'), other: by('other') },
      });
    }

    // --- Pagination, the server far away: a burst of clicks on next, a cold CDN's delay on every page and index ------
    // Each click's time until the first card changes, with the listing's batches (its pages shown in the browser) and
    // without them (refused: each page through the router, loaded ahead three on each side), on the same build.
    const COLD = 300;
    const CLICKS = 12;

    const burst = async (url: string, batches: boolean): Promise<number[]> => {
      const context = await launched.newContext({ viewport: { width: 1440, height: 900 } });

      await context.route('**/*', async (route) => {
        const request = route.request();
        const path = new URL(request.url()).pathname;

        if (!batches && path.includes('/pages/')) return route.abort();

        if (request.headers()['rsc'] !== undefined || path.includes('listing/'))
          await new Promise((resolve) => setTimeout(resolve, COLD));

        return route.continue();
      });
      const tab = await context.newPage();

      const first = (): Promise<string> =>
        tab.evaluate(
          () => document.querySelector('[data-slot="listing-cards"] [data-key]')?.getAttribute('data-key') ?? '',
        );

      const times: number[] = [];

      await tab.goto(`http://localhost:${String(port)}${url}`, { waitUntil: 'networkidle' });
      // The reader looks at the page a moment: idle, the batch (or the pages loaded ahead) on its way.
      await tab.waitForTimeout(1500);

      const next = tab.locator('[data-slot="pagination-next"]').first();

      // Fewer clicks when the listing ends before: a run on few posts has short ones.
      for (let click = 0; click < CLICKS && (await next.isEnabled()); click++) {
        const before = await first();
        const start = performance.now();

        await next.click();
        await tab.waitForFunction(
          (shown) =>
            document.querySelector('[data-slot="listing-cards"] [data-key]')?.getAttribute('data-key') !== shown,
          before,
          { timeout: 30_000 },
        );
        times.push(performance.now() - start);
        // The next click soon after: a reader going through the list.
        await tab.waitForTimeout(150);
      }

      await context.close();

      return times;
    };

    const median = (values: readonly number[]): number =>
      [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? Infinity;

    const timesOf = async (url: string, batches: boolean): Promise<ClickTimes> => {
      const clicksMs = await burst(url, batches);

      return { medianMs: median(clicksMs), worstMs: Math.max(...clicksMs), clicksMs };
    };

    const listings = [];

    for (const url of [`/blog/${SUBCATEGORIES[0] ?? ''}`, '/authors/igor'])
      listings.push({ url, withoutBatches: await timesOf(url, false), withBatches: await timesOf(url, true) });

    pagination = { serverDelayMs: COLD, listings };

    // The source files give an independent count even if the generated listing index lost a chunk.
    const listing = `/blog/${SUBCATEGORIES[0] ?? ''}`;
    const files = frenchPosts(join(target, 'content', listing));
    const tagged = files.filter((file) => /^tags: \[.*\bharp\b/m.test(readFileSync(file, 'utf8')));

    if (tagged.length === 0 || tagged.length === files.length) throw new Error('Expected harp to narrow the listing');

    for (const [url, expected] of [
      [listing, files],
      [`${listing}?tags=harp`, tagged],
    ] as const) {
      const allowed = new Set(expected.map((file) => `${listing}/${basename(file, '.mdx')}`));

      await page.goto(`${base}${url}`, { waitUntil: 'networkidle' });
      const cards = page.locator('[data-slot="listing-cards"] [data-key]');
      const total = await page.locator('[data-slot="listing-total"]').innerText();
      const shown = await cards.evaluateAll((items) => items.map((item) => item.getAttribute('data-key') ?? ''));

      if (Number(total.replace(/\D/g, '')) !== allowed.size)
        throw new Error(`${url}: expected ${String(allowed.size)} posts, saw "${total}"`);

      // The example config sets six cards per subcategory page.
      const count = Math.min(6, allowed.size);

      if (shown.length !== count || new Set(shown).size !== shown.length || shown.some((key) => !allowed.has(key)))
        throw new Error(`${url}: expected ${String(count)} distinct matching cards, saw ${JSON.stringify(shown)}`);

      console.log(`✓ ${url}: ${String(allowed.size)} posts, ${String(shown.length)} matching cards`);
    }
  } finally {
    await browser?.close();
    server.kill();
  }
}

// --- Budgets: what must not grow with the content, and how fast listings may -------------------------------
const listed = (url: string): number => {
  const author = /^\/authors\/(.+)$/.exec(url)?.[1];

  if (author === undefined) return frenchPosts(join(target, 'content', url)).length;

  return frenchPosts(join(target, 'content/blog')).filter((file) =>
    new RegExp(`^authors: \\[.*\\b${author}\\b`, 'm').test(readFileSync(file, 'utf8')),
  ).length;
};

const KB = 1024;
// A subcategory's first batch: its first ten pages' keys and cards.
const batchFile = join(app, 'fr', 'listing', `${SUBCATEGORIES[0] ?? ''}`, 'pages', '1.body');
const batchGzip = existsSync(batchFile) ? gzipSync(readFileSync(batchFile)).length : Infinity;
// A subcategory's index, the JSON its listing fetches on a filter or a sort: every post's item and card, or, split by
// volume, every item as numbers (its cards in chunks beside it, fetched per view).
const indexFile = join(app, 'fr', 'listing', `${SUBCATEGORIES[0] ?? ''}.body`);
const indexGzip = existsSync(indexFile) ? gzipSync(readFileSync(indexFile)).length : Infinity;
// An author's index, the same for their posts.
const authorIndexFile = join(app, 'fr', 'author-listing', 'igor.body');
const authorIndexGzip = existsSync(authorIndexFile) ? gzipSync(readFileSync(authorIndexFile)).length : Infinity;

const openedPost = navigation
  .filter(({ step }) => step === 'open a post')
  .reduce((_, { bytes }) => Object.values(bytes).reduce((sum, value) => sum + value, 0), Infinity);

const budgets: [string, number, number][] = [
  // [what, measured, at most]
  ['typecheck (s)', timings['typecheck (tsc)'] ?? Infinity, 10],
  ...PAGES.map((url): [string, number, number] => [
    `JS gzip of ${url} (kB)`,
    (pages.get(url)?.scripts.gzip ?? Infinity) / KB,
    // The home page is rich by choice: a TV, music, dialogues and cards. Its scripts are its own (`home-lazy.tsx`), so its
    // budget is too: raise it alone. A list brings its filters, its sort and its pagination, in a script no other loads.
    url === '/' ? 260 : LISTS.includes(url) ? 244 : 228,
  ]),
  // The home page carries the texts of its five steps, dialogues and cards included.
  ['HTML gzip of / (kB)', (pages.get('/')?.html.gzip ?? Infinity) / KB, 31],
  // The root also carries its filters' labels, for an address that filters its posts.
  ['HTML gzip of /blog (kB)', (pages.get('/blog')?.html.gzip ?? Infinity) / KB, 14],
  // `/docs` prerenders a paginated section list with desktop image preloads and anti-CLS pagination fallbacks.
  ['HTML gzip of /docs (kB)', (pages.get('/docs')?.html.gzip ?? Infinity) / KB, 14],
  ...(posts > 0
    ? [[`HTML gzip of a post (kB)`, (pages.get(firstPost)?.html.gzip ?? Infinity) / KB, 25] as [string, number, number]]
    : []),
  // A subcategory's page and an author's carry their slice alone: their size holds whatever the count of posts (an
  // author's page once listed every post of theirs, megabytes of HTML). Their indexes, fetched on a filter or a sort,
  // grow by under a hundred and twenty bytes per post, never the whole blog. An author's page adds the long bio, and
  // its facets span every subcategory (all the tags). Their budgets leave room for the page's own design (a card's
  // line, a control): they catch a page carrying more than its slice, which costs ten times as much.
  ...(posts === 0
    ? []
    : ([
        [
          `HTML gzip of /blog/${SUBCATEGORIES[0] ?? ''} (kB)`,
          (pages.get(`/blog/${SUBCATEGORIES[0] ?? ''}`)?.html.gzip ?? Infinity) / KB,
          25,
        ],
        [
          `index gzip per listed post on /blog/${SUBCATEGORIES[0] ?? ''} (bytes)`,
          indexGzip / Math.max(1, listed(`/blog/${SUBCATEGORIES[0] ?? ''}`)),
          120,
        ],
        ['HTML gzip of /authors/igor (kB)', (pages.get('/authors/igor')?.html.gzip ?? Infinity) / KB, 25],
        [
          'index gzip per listed post on /authors/igor (bytes)',
          authorIndexGzip / Math.max(1, listed('/authors/igor')),
          120,
        ],
      ] satisfies [string, number, number][])),
  // The post's page, its images and its own JavaScript: the cover alone weighs most of it.
  ...(values['skip-navigation']
    ? []
    : [['opening a post (kB on the wire)', openedPost / KB, 175] as [string, number, number]]),
  // Next, clicked in a burst, the server far away: a page its batch holds shows at once, whatever the list's length.
  ...(pagination?.listings ?? []).flatMap(({ url, withBatches }): [string, number, number][] => [
    [`next on ${url}, the median click (ms)`, withBatches.medianMs, 100],
    [`next on ${url}, the worst click (ms)`, withBatches.worstMs, 250],
  ]),
  // A batch: ten pages' keys and cards, the same size whatever the list's length.
  ...(posts === 0 ? [] : [['a batch gzip (kB)', batchGzip / KB, 10] as [string, number, number]]),
];

if (budgets.some(([, measured, most]) => measured > most)) process.exitCode = 1;

const directory = join(target, 'load-report');

const summary = writeLoadReport(directory, {
  measuredAt: new Date().toISOString(),
  posts,
  environment: currentEnvironment(),
  times: Object.entries(timings).map(([step, seconds]) => ({ step, seconds })),
  sizes: {
    typedGetterCalls: typedCalls.length,
    blogFiles: readdirSync(join(target, 'content/blog'), { recursive: true }).filter((name) =>
      String(name).endsWith('.mdx'),
    ).length,
    generatedBytes: sizeOf(join(target, '.figatellultimate')),
    clientScripts: { files: allJs.length, bytes: allJs.reduce((sum, file) => sum + statSync(file).size, 0) },
    searchIndexBytes: sizeOf(join(target, 'public/pagefind')),
  },
  pages: [...pages.values()],
  shell,
  navigation,
  pagination,
  budgets: budgets.map(([label, measured, atMost]) => ({ label, measured, atMost })),
});

console.log(`\n${summary}\nReport: ${relative(process.cwd(), join(directory, 'load-report.md'))}`);
