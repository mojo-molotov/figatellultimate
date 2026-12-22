/**
 * A disposable copy of the example, changed, built and served as its author would, for the conformance tests.
 *
 *     examples/next ──copy──> .tmp/conformance-site ──write, remove──> build ──> serve ──> http://<address>:<port>
 *
 * Key design decisions:
 *     - The example itself rather than a small site: its content, its two languages and its routes are what readers
 *       get.
 *     - Its origin is the address the containers reach it at: a feed and a sitemap hold absolute addresses, and the
 *       published one would send the readers to the deployed site.
 *     - One level below the repository's `.tmp`: the example imports a file of `tooling/` by a relative path.
 *
 * Limitations:
 *     - One copy at a time: its folder has a fixed name.
 */
import { execFile, spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { cpSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { basename, dirname, join } from 'node:path';
import process from 'node:process';
import { setTimeout as wait } from 'node:timers/promises';
import { promisify } from 'node:util';

const ROOT = join(import.meta.dirname, '..', '..');
const EXAMPLE = join(ROOT, 'examples', 'next');
const COPY = join(ROOT, '.tmp', 'conformance-site');
const NEXT = join('node_modules', 'next', 'dist', 'bin', 'next');
const NOT_COPIED = new Set(['node_modules', '.next', 'pagefind']);

const run = promisify(execFile);

/** Without Vitest's `NODE_ENV=test`, which Next would build with. */
const ENV = { ...process.env, NODE_ENV: 'production' } as const;

/** The copy: its addresses, its files, its build and its server. */
export interface DisposableSite {
  /** The address the containers reach it at, also its declared origin. */
  readonly origin: string;
  /** Its `host:port`, as the containers name it. */
  readonly host: string;
  readonly write: (path: string, content: string) => void;
  readonly remove: (path: string) => void;
  /** Builds the site, then serves it in the place of its previous build. */
  readonly publish: () => Promise<void>;
  /** Reads a path of the served site. */
  readonly read: (path: string) => Promise<string>;
  /** Opens a page by its full address, following no redirect: a sitemap names final addresses. */
  readonly open: (url: string) => Promise<{ readonly status: number; readonly html: string }>;
  readonly dispose: () => Promise<void>;
}

async function freePort(): Promise<number> {
  const server = createServer().listen(0);

  await once(server, 'listening');

  const address = server.address();

  server.close();

  if (address === null || typeof address === 'string') throw new Error('No free port');

  return address.port;
}

/**
 * Copies the example under an address the containers reach, its posts open to search engines.
 *
 * @param address - This machine's IP address, as the containers reach it.
 * @returns The copy, neither built nor served yet.
 * @throws When the example no longer holds what the copy changes.
 *
 * @example
 * const site = await createDisposableSite(await buildReaders());
 * await site.publish();
 */
export async function createDisposableSite(address: string): Promise<DisposableSite> {
  const port = await freePort();
  const host = `${address}:${String(port)}`;
  const origin = `http://${host}`;
  const local = `http://localhost:${String(port)}`;
  let server: ChildProcess | undefined;

  rmSync(COPY, { recursive: true, force: true });
  cpSync(EXAMPLE, COPY, { recursive: true, filter: (path) => !NOT_COPIED.has(basename(path)) });
  symlinkSync(join(EXAMPLE, 'node_modules'), join(COPY, 'node_modules'), 'junction');

  const replace = (path: string, from: string, to: string): void => {
    const source = readFileSync(join(COPY, path), 'utf8');

    if (!source.includes(from)) throw new Error(`${path} no longer holds ${from}`);

    writeFileSync(join(COPY, path), source.replace(from, to));
  };

  replace('site-origin.ts', 'https://figatellultimate.vercel.app', origin);
  // The example hides its filler posts from search engines: without them, its sitemap would have no date to check.
  replace('figatellultimate.config.ts', 'indexed: false', 'indexed: true');

  const stop = async (): Promise<void> => {
    if (server === undefined) return;

    if (server.exitCode !== null || server.signalCode !== null) {
      server = undefined;

      return;
    }

    const exited = once(server, 'exit');

    server.kill();
    await exited;
    server = undefined;
  };

  const answers = (signal: AbortSignal): Promise<boolean> =>
    fetch(local, { signal }).then(
      (response) => response.ok,
      () => false,
    );

  return {
    origin,
    host,
    write: (path, content) => {
      mkdirSync(dirname(join(COPY, path)), { recursive: true });
      writeFileSync(join(COPY, path), content);
    },
    remove: (path) => {
      rmSync(join(COPY, path));
    },
    publish: async () => {
      await stop();
      await run(process.execPath, [NEXT, 'build'], { cwd: COPY, env: ENV, maxBuffer: 2 ** 26 }).catch(
        (error: unknown) => {
          // What the build printed says what is wrong, the error only that it failed.
          const output =
            error instanceof Error
              ? ['stdout', 'stderr'].map((key) => String(Reflect.get(error, key) ?? '').slice(-3000)).join('\n')
              : '';

          throw new Error(`The site does not build:\n${output}`, { cause: error });
        },
      );
      server = spawn(process.execPath, [NEXT, 'start', '-p', String(port)], { cwd: COPY, env: ENV, stdio: 'ignore' });

      const deadline = AbortSignal.timeout(90_000);

      while (!(await answers(deadline))) {
        if (deadline.aborted) throw new Error('next start did not respond within 90 seconds');

        if (server.signalCode !== null) throw new Error(`next start terminated by ${server.signalCode}`);

        if (server.exitCode !== null) throw new Error(`next start exited with ${String(server.exitCode)}`);

        await wait(250);
      }
    },
    read: async (path) => (await fetch(`${local}${path}`)).text(),
    open: async (url) => {
      const response = await fetch(url.replace(origin, local), { redirect: 'manual' });

      return { status: response.status, html: await response.text() };
    },
    dispose: async () => {
      await stop();
      rmSync(COPY, { recursive: true, force: true });
    },
  };
}
