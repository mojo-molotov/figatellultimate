/**
 * A created site under Cache Components and partial prefetching, as `create-next-app` sets a new project, its tests
 * being the Scaffolding workflow's own runs on each site it creates.
 *
 *     next.config.ts: both options on ──> run build ──> refused, its pages named with the line each one lacks
 *                                     ──> the line added to each ──> run build ──> a page answers 200
 *                                                                              ──> an unknown URL answers 404
 *                                                                              ──> the search knows its collections
 *
 * Key design decisions:
 *     - Partial prefetching, the strictest mode: Cache Components alone ask nothing of a site, which the example checks
 *       page by page (`example.yml`).
 *     - The refusal is checked first: a build that let these pages through would answer 200 to every dead link.
 *     - The site keeps both options afterwards: it is a disposable one.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { setTimeout as wait } from 'node:timers/promises';

const [site = '', manager = 'npm', port = '4391'] = process.argv.slice(2);
const root = resolve(site);
const config = join(root, 'next.config.ts');
const OPENING = 'const nextConfig: NextConfig = {';
const LINE = "export const ensureStatic = 'navigation';";

if (site === '' || !existsSync(config) || !readFileSync(config, 'utf8').includes(OPENING)) {
  console.error(`Usage: node tooling/site-modes.ts <site> [npm|pnpm] [port]; no \`${OPENING}\` in ${config}`);
  process.exit(2);
}

/** Ends the run unless a fact holds, with what explains it. */
function expectThat(what: string, holds: boolean, details = ''): void {
  if (!holds) throw new Error(`✖ ${what}\n${details.slice(-3000)}`);

  console.log(`✓ ${what}`);
}

function build(): { readonly ok: boolean; readonly output: string } {
  const run = spawnSync(manager, ['run', 'build'], { cwd: root, encoding: 'utf8' });

  return { ok: run.status === 0, output: `${run.stdout}${run.stderr}` };
}

/** The status a reader ends on: the explicit notation first sends an address to its default language. */
const statusOf = (path: string): Promise<number> =>
  fetch(`http://localhost:${port}${path}`).then(
    (response) => response.status,
    () => 0,
  );

/** The search's bundles, one per language, and those without a filter file, whose pages the search would all drop. */
function searchBundles(): { readonly all: readonly string[]; readonly withoutCollections: readonly string[] } {
  const folder = join(root, 'public', 'pagefind');
  const all = existsSync(folder) ? readdirSync(folder) : [];

  return {
    all,
    withoutCollections: all.filter((locale) => {
      const filters = join(folder, locale, 'filter');

      return !existsSync(filters) || readdirSync(filters).length === 0;
    }),
  };
}

async function checkServed(): Promise<void> {
  const next = spawn(process.execPath, [join('node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-p', port], {
    cwd: root,
    stdio: 'ignore',
  });

  try {
    let home = 0;

    for (let attempt = 0; attempt < 120 && home === 0; attempt += 1) {
      home = await statusOf('/');

      if (home === 0) await wait(500);
    }

    expectThat('the home page answers', home === 200, String(home));

    for (const path of ['/no-such-page', '/no/such/page']) {
      const status = await statusOf(path);

      expectThat(`${path} answers 404`, status === 404, String(status));
    }
  } finally {
    next.kill('SIGTERM');
  }
}

try {
  const before = readFileSync(config, 'utf8');

  writeFileSync(config, before.replace(OPENING, `${OPENING}\n  cacheComponents: true,\n  partialPrefetching: true,`));

  const refused = build();
  const pages = [...new Set(refused.output.match(/\b(?:src\/)?app\/[^\s,]*page\.tsx/g) ?? [])];

  expectThat('the build refuses pages that would answer 200 to an unknown URL', !refused.ok, refused.output);
  expectThat('it names them, and the line to add', pages.length > 0 && refused.output.includes(LINE), refused.output);

  for (const page of pages) {
    const path = join(root, page);

    writeFileSync(path, `${readFileSync(path, 'utf8')}\n${LINE}\n`);
  }

  const accepted = build();

  expectThat('the build accepts them once the line is there', accepted.ok, accepted.output);

  // Written by the search brick: without it, the site has no index to check. Run here too, since the brick added to a
  // site leaves its build script alone.
  if (existsSync(join(root, 'scripts', 'search.ts'))) {
    const indexed = spawnSync(process.execPath, [join('scripts', 'search.ts')], { cwd: root, encoding: 'utf8' });

    expectThat('the search index builds', indexed.status === 0, `${indexed.stdout}${indexed.stderr}`);

    const { all, withoutCollections } = searchBundles();

    expectThat(
      `the search knows the collections of its pages (${all.join(', ')})`,
      all.length > 0 && withoutCollections.length === 0,
      `without them: ${withoutCollections.join(', ')}`,
    );
  }

  await checkServed();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
