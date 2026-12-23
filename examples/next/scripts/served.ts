/** Pages of the built site as a visitor gets them, for what Next runs at each request and leaves no file of. */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { join } from 'node:path';

/** What the site answered to one address. */
export interface Served {
  readonly status: number;
  readonly body: string;
  /** Where a redirect leads, not followed; `null` for any other answer. */
  readonly location: string | null;
}

/** How long one page may take: stops a hang, never judges a slow machine. */
const ANSWER_MS = 30_000;

/** Fails when something already listens on the port: its answers would pass for the built site's. */
async function assertFree(port: number): Promise<void> {
  const probe = createServer().listen(port);

  await once(probe, 'listening').catch((cause: unknown) => {
    throw new Error(`port ${String(port)} is already in use`, { cause });
  });
  probe.close();
  await once(probe, 'close');
}

/**
 * Starts the built site, asks it for each path, and stops it.
 *
 * @param paths - The paths, with their query string.
 * @param port - A free port.
 * @returns Each path's answer.
 * @throws {Error} When the site does not start (not built, port taken), or when it or one of its pages does
 *     not answer within thirty seconds.
 */
export async function serve(paths: readonly string[], port: number): Promise<ReadonlyMap<string, Served>> {
  const base = `http://localhost:${String(port)}`;

  await assertFree(port);

  const nextCli = createRequire(import.meta.url).resolve('next/dist/bin/next');

  const server = spawn(process.execPath, [nextCli, 'start', '-p', String(port)], {
    cwd: join(import.meta.dirname, '..'),
    stdio: 'ignore',
  });

  try {
    await once(server, 'spawn');
    const deadline = Date.now() + ANSWER_MS;

    while (
      !(await fetch(base, { signal: AbortSignal.timeout(ANSWER_MS) }).then(
        ({ ok }) => ok,
        () => false,
      ))
    ) {
      if (server.exitCode !== null) throw new Error(`next start exited with code ${String(server.exitCode)}`);

      if (Date.now() > deadline) throw new Error(`next start did not answer on ${base} within 30 s`);

      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    return new Map(
      await Promise.all(
        paths.map(async (path): Promise<[string, Served]> => {
          try {
            const response = await fetch(`${base}${path}`, {
              redirect: 'manual',
              signal: AbortSignal.timeout(ANSWER_MS),
            });

            // The same delay covers the body: a page may send its headers, then stall.
            const body = await response.text();

            return [path, { status: response.status, body, location: response.headers.get('location') }];
          } catch (cause) {
            throw new Error(`${path} got no whole answer from the built site`, { cause });
          }
        }),
      ),
    );
  } finally {
    server.kill();
  }
}
