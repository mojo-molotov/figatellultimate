/**
 * Checks a freshly scaffolded Next.js site in Chromium: its accessibility (`axe-core`, WCAG 2.2 AA), or its journeys.
 *
 *     next start <site> ──> Chromium ──┬─ by default ───> `/`, inject axe-core ──────────> assert 0 violations
 *                                      └─ --navigation ─> home to second post, fr and en ─> assert headings, 0 errors
 *
 * Usage:
 *     node tooling/site-a11y.ts <site> [port]                 (axe-core on the home page)
 *     node tooling/site-a11y.ts <site> [port] --navigation    (the journeys alone, without axe-core)
 *
 * Key design decisions:
 *     - Reuses `playwright` from the repository root and `axe-core/axe.min.js` from `examples/next` so the scaffold
 *       keeps zero extra runtime or test dependencies.
 *     - Always terminates the spawned `next start` process group and browser in `finally`.
 *     - `next start` listens on `localhost`, and the check loads `localhost` too: bound to `127.0.0.1`, Next 16
 *       rewrites a middleware's locale to an absolute `localhost` URL, and the scaffolded home page redirects to
 *       itself; one name keeps the probe, the page and its redirects on one origin, and the site off the network.
 *     - A page is left once its requests have been quiet for a while, so that a late error counts. Rejected:
 *       Playwright's `networkidle`, reached once per document, which a client transition never starts again.
 *     - A wait that times out names the last answer it got (a status, a redirect loop), not only that it waited.
 *
 * Limitations:
 *     - `--navigation` knows the default starter alone: a blog with one section and two posts, in French and English.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { setTimeout as wait } from 'node:timers/promises';

import { chromium, type Page, type Request } from 'playwright';

const AXE_TAGS: readonly string[] = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];
const START_TIMEOUT_MS = 90_000;
const QUIET_MS = 500;
const QUIET_TIMEOUT_MS = 30_000;

interface AxeViolation {
  readonly id: string;
  readonly impact?: string | null;
  readonly help: string;
  readonly nodes: readonly unknown[];
}

interface AxePayload {
  readonly violations: readonly AxeViolation[];
}

function isAxePayload(value: unknown): value is AxePayload {
  if (typeof value !== 'object' || value === null || !('violations' in value)) return false;

  return Array.isArray(value.violations);
}

function resolveAxeScript(): string {
  const examplePkg = join(import.meta.dirname, '..', 'examples', 'next', 'package.json');

  return createRequire(examplePkg).resolve('axe-core/axe.min.js');
}

async function waitForServer(url: string, deadlineMs: number): Promise<void> {
  let last = 'no answer';

  while (Date.now() < deadlineMs) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5_000) });

      if (response.ok) return;

      last = `HTTP ${String(response.status)}`;
      // Left unread, each answer would hold its connection until the deadline.
      await response.body?.cancel();
    } catch (error) {
      // Refused while the server starts; a redirect loop or a reset once it answers.
      const cause = error instanceof Error && error.cause instanceof Error ? `: ${error.cause.message}` : '';

      last = error instanceof Error ? `${error.message}${cause}` : String(error);
    }

    await wait(500);
  }

  throw new Error(`Timed out waiting for scaffolded site at ${url} (last answer: ${last})`);
}

function stopProcessGroup(pid: number | undefined): void {
  if (pid === undefined) return;

  try {
    process.kill(-pid, 'SIGTERM');
  } catch {
    // Already exited.
  }
}

/** Follows a page's requests, and gives the wait for them to stay quiet for `QUIET_MS`. */
function quietOf(page: Page): () => Promise<void> {
  const pending = new Set<Request>();
  let since = Date.now();

  const ended = (request: Request): void => {
    pending.delete(request);
    since = Date.now();
  };

  page.on('request', (request) => pending.add(request));
  page.on('requestfinished', ended);
  page.on('requestfailed', ended);

  return async () => {
    const start = Date.now();

    while (pending.size > 0 || Date.now() - Math.max(since, start) < QUIET_MS) {
      if (Date.now() - start > QUIET_TIMEOUT_MS) {
        const urls = [...pending].map((request) => request.url());

        throw new Error(`${page.url()} never went quiet, still waiting for: ${urls.join(', ') || 'new requests'}`);
      }

      await wait(50);
    }
  };
}

// The default starter omits the French prefix. Follow its actual links so a broken href
// fails even when the destination would still work if opened directly.
async function browseStarter(page: Page, origin: string): Promise<void> {
  const errors: string[] = [];
  const quiet = quietOf(page);

  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`HTTP ${String(response.status())} on ${response.url()}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  for (const locale of ['fr', 'en']) {
    const prefix = locale === 'fr' ? '' : '/en';
    const home = new URL(prefix || '/', origin).href;

    const headings = page.locator(`html[lang="${locale}"]`);
    const french = locale === 'fr';

    const destinations = [
      ['/blog', 'Blog'],
      ['/blog/news', french ? 'Actualités' : 'News'],
      ['/blog/news/first-post', french ? 'Premier billet' : 'First post'],
      ['/blog/news/second-post', french ? 'Second billet' : 'Second post'],
    ] as const;

    await page.goto(home);
    await page.waitForURL(home);
    await headings.getByRole('heading', { level: 1, name: french ? 'Accueil' : 'Home', exact: true }).waitFor();
    await quiet();

    for (const [path, name] of destinations) {
      const href = prefix + path;

      await page.locator(`a[href="${href}"]:visible`).first().click();
      await page.waitForURL(new URL(href, origin).href);
      // A client transition can update the address before it replaces the previous page.
      await headings.getByRole('heading', { level: 1, name, exact: true }).waitFor();
      await quiet();
    }

    if (errors.length > 0) throw new Error(`Browser errors in ${locale}: ${errors.join('\n')}`);

    process.stdout.write(`Passed ${locale}: home, blog, news, first and second posts.\n`);
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const [siteArg = '', portArg = '4391'] = args.filter((arg) => arg !== '--navigation');

  if (siteArg.trim() === '') {
    process.stderr.write('Usage: node tooling/site-a11y.ts <site> [port] [--navigation]\n');
    process.exitCode = 2;

    return;
  }

  const root = resolve(siteArg);
  const nextBin = join(root, 'node_modules', 'next', 'dist', 'bin', 'next');

  if (!existsSync(nextBin)) {
    process.stderr.write(`Next.js binary not found at ${nextBin}. Build the site first.\n`);
    process.exitCode = 2;

    return;
  }

  const url = `http://localhost:${portArg}/`;

  const server = spawn(process.execPath, [nextBin, 'start', '-H', 'localhost', '-p', portArg], {
    cwd: root,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let serverLog = '';

  for (const stream of [server.stdout, server.stderr]) {
    stream.on('data', (chunk: Buffer) => {
      serverLog = (serverLog + chunk.toString('utf8')).slice(-4_000);
    });
  }

  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;

  try {
    await waitForServer(url, Date.now() + START_TIMEOUT_MS);
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    if (args.includes('--navigation')) {
      await browseStarter(page, url);

      return;
    }

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.addScriptTag({ path: resolveAxeScript() });

    const raw: unknown = await page.evaluate(async (tags: readonly string[]): Promise<unknown> => {
      const axe: unknown = Reflect.get(globalThis, 'axe');

      if (typeof axe !== 'object' || axe === null || !('run' in axe)) {
        throw new Error('axe-core failed to initialize in the page');
      }

      const run: unknown = axe.run;

      if (typeof run !== 'function') {
        throw new Error('axe-core run function is unavailable');
      }

      const result: unknown = await Reflect.apply(run, axe, [{ runOnly: { type: 'tag', values: tags } }]);

      return result;
    }, AXE_TAGS);

    if (!isAxePayload(raw)) {
      throw new Error('Unexpected axe-core result shape');
    }

    if (raw.violations.length > 0) {
      process.stderr.write(`Found ${String(raw.violations.length)} axe-core violation(s) on ${url}:\n`);

      for (const violation of raw.violations) {
        process.stderr.write(
          `- [${violation.impact ?? 'unknown'}] ${violation.id}: ${violation.help} (${String(violation.nodes.length)} node(s))\n`,
        );
      }

      process.exitCode = 1;

      return;
    }

    process.stdout.write(`axe-core passed on ${url} (${AXE_TAGS.join(', ')}): 0 violations.\n`);
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);

    if (serverLog.trim() !== '') {
      process.stderr.write(`Server output:\n${serverLog}\n`);
    }

    process.exitCode = 1;
  } finally {
    await browser?.close();
    stopProcessGroup(server.pid);
  }
}

await main();
