/**
 * A writer's session on a real site: `next dev` runs, a page is edited, broken, then repaired, its tests being the
 * Scaffolding workflow's own runs on each site it creates.
 *
 *     run dev ──> the home page answers ──> a sentence added ──> served
 *                                       ──> the title removed ──> the terminal names the file
 *                                       ──> the page repaired ──> served again
 *
 * Key design decisions:
 *     - On a site `npm create figatellultimate` made, never on the example: the page edited is a disposable one.
 *     - Read over HTTP, without a browser: what is checked is the way from the file to the page, not React's refresh.
 *     - The page edited is the one served at `/`: the default language's, read from the site's config, since the explicit
 *       notation puts it in a folder.
 *     - An edit is written again until it is seen, as a writer saves again: a watch that has just started can miss the
 *       first change.
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';
import { setTimeout as wait } from 'node:timers/promises';

const [site = '', manager = 'npm', port = '4390'] = process.argv.slice(2);
const root = resolve(site);
const pages = join(root, 'content', 'pages');

/** The default language's home page: at the root of the pages, or in its folder in the explicit notation. */
function homePage(): string | undefined {
  const config = join(root, 'figatellultimate.config.ts');

  const locale = existsSync(config)
    ? /\bdefault:\s*(['"])([^'"]+)\1/.exec(readFileSync(config, 'utf8'))?.[2]
    : undefined;

  const candidates = [join(pages, 'index.mdx'), ...(locale === undefined ? [] : [join(pages, locale, 'index.mdx')])];

  return candidates.find((path) => existsSync(path));
}

const page = homePage();
const LIMIT = 180_000;

if (site === '' || page === undefined) {
  console.error(`Usage: node tooling/site-dev.ts <site> [npm|pnpm] [port]; no home page in ${pages}`);
  process.exit(2);
}

const original = readFileSync(page, 'utf8');
let output = '';

const dev = spawn(manager, ['run', 'dev'], {
  cwd: root,
  // A group of its own, so that the manager, Next and its workers all stop together.
  detached: true,
  env: { ...process.env, PORT: port },
  stdio: ['ignore', 'pipe', 'pipe'],
});

for (const stream of [dev.stdout, dev.stderr])
  stream.on('data', (chunk: Buffer) => {
    output += chunk.toString();
  });

const served = (): Promise<string> =>
  fetch(`http://localhost:${port}/`).then(
    async (response) => (response.ok ? await response.text() : ''),
    () => '',
  );

/** Repeats an action until what it should lead to is seen; fails with the terminal's last lines. */
async function until(what: string, seen: () => boolean | Promise<boolean>, act?: () => void): Promise<void> {
  const start = Date.now();

  while (Date.now() - start < LIMIT) {
    act?.();
    await wait(2000);

    if (await seen()) {
      console.log(`✓ ${what} (${String(Math.round((Date.now() - start) / 1000))} s)`);

      return;
    }

    if (dev.exitCode !== null) break;
  }

  throw new Error(`✖ ${what}\n${output.slice(-3000)}`);
}

try {
  await until('the home page answers', async () => (await served()) !== '');

  const sentence = 'Written while the site runs.';

  await until(
    'a sentence added to the page is served',
    async () => (await served()).includes(sentence),
    () => {
      writeFileSync(page, `${original}\n${sentence}\n`);
    },
  );

  const before = output.length;

  await until(
    'a page without its title is named in the terminal',
    () => output.slice(before).includes('index.mdx') && /title/.test(output.slice(before)),
    () => {
      writeFileSync(page, original.replace(/^title:.*\n/m, ''));
    },
  );

  const repaired = 'Repaired while the site runs.';

  await until(
    'the repaired page is served',
    async () => (await served()).includes(repaired),
    () => {
      writeFileSync(page, `${original}\n${repaired}\n`);
    },
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  writeFileSync(page, original);

  try {
    if (dev.pid !== undefined) process.kill(-dev.pid, 'SIGTERM');
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'ESRCH')) {
      console.error(error);
      process.exitCode = 1;
    }
  }
}
