/**
 * Shows the example site to a real phone on the same Wi-Fi, and records what moves its pages (`pnpm iphone:record`):
 * for a fault that only a real phone shows, whatever its browser. Nothing to install on the phone, no cable.
 *
 *     phone ──> http://<this Mac>:4810 ──> the site (--site), each page with `page-recorder.ts` in it
 *       └────── what moved the page ─────> .tmp/iphone-recordings/<date>.jsonl ──> where each page opened
 *
 * Key design decisions:
 *     - A relay rather than a build with the recorder inside: the pages are the site's own, to a script.
 *     - Anyone on the same Wi-Fi can open the address: it only reads the site, records nothing but the pages'
 *       movements, and closes by itself (`--minutes`).
 *     - The policy headers are left out: they ask for HTTPS, which an address of the local network does not have.
 *
 * Invariants, checked by `../__tests__/iphone.test.ts`:
 *     - It answers for the site alone, never for another address, and only to read.
 *     - What a phone sends is checked before it is kept, and bounded.
 *     - A page the browser moved after it opened is said to be, with the page it came from.
 */
import { appendFileSync, mkdirSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { isSite } from './check.ts';
import { recordPage } from './page-recorder.ts';

/** The most a phone sends at once, and the most a recording holds, in bytes. */
const MAX_MESSAGE = 1024 * 1024;
const MAX_RECORDING = 50 * 1024 * 1024;
/** How long after an address changes a move of the page still belongs to its opening, in milliseconds. */
const OPENING = 1500;

const Text = v.pipe(v.string(), v.maxLength(2000));

const Recorded = v.object({
  id: v.pipe(v.string(), v.regex(/^[a-z0-9]{1,12}$/)),
  events: v.array(
    v.object({
      at: v.number(),
      kind: Text,
      detail: Text,
      y: v.number(),
      height: v.number(),
      page: v.number(),
      path: Text,
    }),
  ),
});

/** What a page sent: its events, in the order they happened. */
export type Recording = v.InferOutput<typeof Recorded>;

/**
 * Says where each page opened, from what the phone recorded.
 *
 * @param recordings - What was received, in order.
 * @returns A line for each page opened by a link or by Back.
 */
export function openings(recordings: readonly Recording[]): string[] {
  const pages = new Map<string, Recording['events'][number][]>();

  for (const { id, events } of recordings) pages.set(id, [...(pages.get(id) ?? []), ...events]);

  return [...pages.values()].flatMap((events) =>
    events.flatMap((event, index) => {
      if (event.kind !== 'pushState' && event.kind !== 'popstate') return [];

      const from = events
        .slice(0, index)
        .filter(({ path }) => path !== event.path)
        .at(-1);

      if (from === undefined) return [];

      const next = events.slice(index + 1);

      const stop = next.findIndex(
        ({ at, kind }) => at - event.at > OPENING || /^(touchstart|pushState|popstate)$/.test(kind),
      );

      const after = stop === -1 ? next : next.slice(0, stop);
      const end = after.at(-1) ?? event;

      const bars =
        event.height === end.height ? '' : `, bars moved (${String(event.height)} → ${String(end.height)} px)`;

      const way = event.kind === 'popstate' ? 'back' : 'link';
      const placed = after.findIndex(({ kind, y }) => /^(scrollTo|scrollTop|frame)$/.test(kind) && y === 0);
      const moved = way === 'link' && placed !== -1 && end.y !== 0 ? ', MOVED after it was at its top' : '';

      return [`${way}: ${from.path} (${String(from.y)} px) → ${event.path}, at ${String(end.y)} px${bars}${moved}`];
    }),
  );
}

async function bodyOf(request: IncomingMessage): Promise<string | undefined> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of request) {
    const part: unknown = chunk;

    if (!Buffer.isBuffer(part)) continue;

    size += part.length;

    if (size > MAX_MESSAGE) return undefined;

    chunks.push(part);
  }

  return Buffer.concat(chunks).toString('utf8');
}

/** Left out of the request and of the answer: what belongs to one connection, and the policies above. */
const DROPPED = new Set([
  'accept-encoding',
  'connection',
  'content-encoding',
  'content-length',
  'content-security-policy',
  'host',
  'keep-alive',
  'strict-transport-security',
  'transfer-encoding',
]);

const kept = (headers: Iterable<readonly [string, string]>): Record<string, string> =>
  Object.fromEntries([...headers].filter(([name]) => !DROPPED.has(name)));

/**
 * The relay, not listening yet.
 *
 * @param site - The site shown.
 * @param keep - Receives each recording once checked.
 * @returns The server.
 */
export function createRelay(site: string, keep: (recording: Recording) => void): Server {
  const { origin } = new URL(site);
  const script = `(${recordPage.toString()})()`;

  const answer = async (
    request: IncomingMessage,
  ): Promise<{ status: number; headers?: object; body?: Buffer | string }> => {
    const { method = 'GET', url = '/' } = request;

    if (method === 'POST' && url === '/__recorder') {
      const body = await bodyOf(request);
      const read = v.safeParse(v.pipe(v.string(), v.parseJson(), Recorded), body);

      if (!read.success) return { status: 400 };

      keep(read.output);

      return { status: 204 };
    }

    if (method !== 'GET' && method !== 'HEAD') return { status: 405 };

    if (url === '/__recorder.js')
      return { status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' }, body: script };

    // `//elsewhere/` and a whole address are paths to a client that means harm.
    const wanted = URL.canParse(url, origin) ? new URL(url, origin) : undefined;

    if (wanted?.origin !== origin) return { status: 400 };

    // Built on the site's own address: a request only gives the path and the query, whatever the check above let through.
    const target = new URL(origin);

    target.pathname = wanted.pathname;
    target.search = wanted.search;

    const asked = Object.entries(request.headers).flatMap(([name, value]) =>
      typeof value === 'string' ? [[name, value] as const] : [],
    );

    const response = await fetch(target, { method, headers: kept(asked), redirect: 'manual' });
    const headers = kept(response.headers);
    const body = Buffer.from(await response.arrayBuffer());

    if (headers['location'] !== undefined) headers['location'] = headers['location'].replace(origin, '');

    if (headers['content-type']?.startsWith('text/html') !== true) return { status: response.status, headers, body };

    return {
      status: response.status,
      headers: { ...headers, 'cache-control': 'no-store' },
      body: body.toString('utf8').replace(/<head[^>]*>/, (head) => `${head}<script src="/__recorder.js"></script>`),
    };
  };

  return createServer((request, response) => {
    answer(request).then(
      ({ status, headers = {}, body }) => {
        response.writeHead(status, { ...headers }).end(request.method === 'HEAD' ? undefined : body);
      },
      () => {
        response.writeHead(502).end('The site did not answer.');
      },
    );
  });
}

/** The addresses of this machine on its networks. */
const addresses = (): string[] =>
  Object.values(networkInterfaces()).flatMap((found = []) =>
    found.filter(({ family, internal }) => family === 'IPv4' && !internal).map(({ address }) => address),
  );

function main(): void {
  const { values } = parseArgs({
    options: {
      site: { type: 'string', default: 'http://localhost:3000' },
      port: { type: 'string', default: '4810' },
      minutes: { type: 'string', default: '30' },
    },
  });

  const minutes = Number(values.minutes);

  if (!isSite(values.site) || !/^\d+$/.test(values.port) || !(minutes > 0 && minutes <= 240)) {
    process.stderr.write('Usage: pnpm iphone:record [--site <http://…>] [--port <number>] [--minutes <up to 240>]\n');
    process.exitCode = 2;

    return;
  }

  const folder = join(import.meta.dirname, '..', '..', '.tmp', 'iphone-recordings');
  const file = join(folder, `${new Date().toISOString().replace(/[:.]/g, '-')}.jsonl`);
  const recordings: Recording[] = [];
  let size = 0;

  mkdirSync(folder, { recursive: true });

  const server = createRelay(values.site, (recording) => {
    const line = `${JSON.stringify(recording)}\n`;

    if (size + line.length > MAX_RECORDING) return;

    size += line.length;
    recordings.push(recording);
    appendFileSync(file, line);
  });

  const stop = (): void => {
    const lines = openings(recordings);

    process.stdout.write(lines.length === 0 ? '\nNo page was opened by a link.\n' : `\n${lines.join('\n')}\n${file}\n`);
    server.close();
    server.closeAllConnections();
    clearTimeout(end);
  };

  const end = setTimeout(stop, minutes * 60_000);

  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  server.on('error', (error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
    clearTimeout(end);
  });
  server.listen(Number(values.port), () => {
    process.stdout.write(
      `On the phone, on the same Wi-Fi, open:\n${addresses()
        .map((address) => `    http://${address}:${values.port}\n`)
        .join(
          '',
        )}It shows ${values.site} and records what moves the pages. Ctrl+C ends it and says where each page opened; it closes by itself after ${values.minutes} minutes.\n`,
    );
  });
}

if (import.meta.main) main();
