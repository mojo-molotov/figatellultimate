import { readFileSync } from 'node:fs';
import { createServer, request, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Script } from 'node:vm';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';

import {
  againOf,
  isHere,
  isSite,
  LABELS,
  LOOKS,
  missingTools,
  pickDevice,
  readWalk,
  wrongServer,
} from '../iphone/check.ts';
import { createRelay, openings, type Recording } from '../iphone/record.ts';

const EXAMPLE = join(import.meta.dirname, '..', '..', 'examples', 'next');
const IOS = 'com.apple.CoreSimulator.SimRuntime.iOS-';

const devices = (found: Readonly<Record<string, readonly (readonly [name: string, state: string])[]>>): string =>
  JSON.stringify({
    devices: Object.fromEntries(
      Object.entries(found).map(([runtime, list]) => [
        runtime,
        list.map(([name, state]) => ({ udid: `${name} ${runtime.slice(-4)}`, name, state })),
      ]),
    ),
  });

describe('iphone:check, the machine', () => {
  const ready = devices({ [`${IOS}27-3`]: [['iPhone 17', 'Shutdown']] });

  it.each([
    ['another system', { platform: 'linux', xcode: undefined, devices: '' }, ['only runs on a Mac']],
    [
      'a Mac with nothing',
      { platform: 'darwin', xcode: undefined, devices: '' },
      ['xcodebuild -license accept', '-downloadPlatform iOS'],
    ],
    ['no simulated iPhone', { platform: 'darwin', xcode: 'Xcode 27.3', devices: devices({}) }, ['-downloadPlatform']],
    ['a Mac that is ready', { platform: 'darwin', xcode: 'Xcode 27.3', devices: ready }, []],
  ])('says all that is missing at once, with its command: %s', (_, machine, expected) => {
    const missing = missingTools(machine);

    expect(missing).toHaveLength(expected.length);
    expected.forEach((text, index) => {
      expect(missing[index]).toContain(text);
    });
  });

  it.each([
    [
      'the latest iOS, not the first in the alphabet',
      {
        [`${IOS}9-3`]: [['iPhone 6', 'Shutdown']],
        [`${IOS}27-3`]: [
          ['iPad Air', 'Booted'],
          ['iPhone 17', 'Shutdown'],
        ],
      },
      { udid: 'iPhone 17 27-3', name: 'iPhone 17', booted: false },
    ],
    [
      'the one already started',
      { [`${IOS}27-3`]: [['iPhone 17', 'Shutdown']], [`${IOS}26-0`]: [['iPhone 16', 'Booted']] },
      { udid: 'iPhone 16 26-0', name: 'iPhone 16', booted: true },
    ],
  ] as const)('uses %s', (_, found, expected) => {
    expect(pickDevice(devices(found))).toEqual(expected);
  });

  it('looks for words the site shows', () => {
    const shown = ['messages/fr.ts', 'content/pages/index.mdx']
      .map((file) => readFileSync(join(EXAMPLE, ...file.split('/')), 'utf8'))
      .join('\n');

    for (const label of [...Object.values(LABELS), ...LOOKS.flatMap((look) => look.split('+'))])
      expect(shown).toContain(label);
  });
});

describe('iphone:check, the server', () => {
  // As Next does: each page embeds the identifier of its own build (unescaped JSON or escaped RSC payload).
  const serve = async (build: string, escaped = false): Promise<string> => {
    const marker = escaped ? `\\"b\\":\\"${build}\\"` : `"b":"${build}"`;

    const server = createServer(({ url = '' }, response) => {
      if (url === '/') {
        response.writeHead(200, { 'content-type': 'text/html' }).end(`<script>{${marker}}</script>`);
      } else {
        response.writeHead(404).end();
      }
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    onTestFinished(() => void server.close());

    const address = server.address();

    return `http://127.0.0.1:${String(typeof address === 'object' ? address?.port : address)}`;
  };

  const checkout = new FileSystem(join(tmpdir(), `figatellultimate-iphone-${String(process.pid)}`));

  afterEach(() => checkout.cleanup());

  /** The example's build folder of a checkout, with the build it holds, or none. */
  const folder = async (build?: string): Promise<string> => {
    await checkout.mkdir('.');

    if (build !== undefined) await checkout.create('BUILD_ID', `${build}\n`);

    return checkout.basePath;
  };

  it.each([
    ['takes the build of this checkout', 'mine', 'mine', false, undefined],
    ['takes the build from an escaped RSC payload', 'mine', 'mine', true, undefined],
    ['refuses another build', 'older', 'mine', false, 'serves another build'],
    ['refuses a server when nothing was built here', 'older', undefined, false, 'no build to compare it with'],
  ])('%s', async (_, served, built, escaped, reason) => {
    const wrong = await wrongServer(await serve(served, escaped), await folder(built));

    if (reason === undefined) expect(wrong).toBeUndefined();
    else expect(wrong).toContain(reason);
  });

  it.each([
    ['http://localhost:3000', true],
    ['http://127.0.0.1:3000', true],
    ['http://[::1]:3000', true],
    ['http://0.0.0.0:3000', true],
    ['http://[::]:3000', true],
    ['http://Studio.local:3000', true],
    ['http://studio:3000', true],
    ['http://192.168.1.20:3000', true],
    ['http://[fe80::1]:3000', true],
    ['http://192.168.1.21:3000', false],
    ['https://example.com', false],
  ])('takes %s for this machine: %s', (site, expected) => {
    expect(isHere(site, { name: 'Studio.local', addresses: ['127.0.0.1', '192.168.1.20', 'fe80::1'] })).toBe(expected);
  });

  it('says that nothing answers when a server takes the connection and stays silent', async () => {
    const silent = createServer(() => {
      // Never answers, as a server suspended with Ctrl+Z.
    });

    await new Promise<void>((resolve) => silent.listen(0, '127.0.0.1', resolve));
    onTestFinished(() => {
      silent.closeAllConnections();
      silent.close();
    });

    const address = silent.address();
    const port = String(typeof address === 'object' ? address?.port : address);

    expect(await wrongServer(`http://127.0.0.1:${port}`, await folder('mine'), 200)).toContain('does not answer');
  });

  it('says that nothing answers', async () => {
    // A port kept for the whole test, each connection dropped at once: freed, another process could take it.
    const server = createServer();

    server.on('connection', (socket) => socket.destroy());
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    onTestFinished(() => void server.close());

    const address = server.address();
    const port = String(typeof address === 'object' ? address?.port : address);

    expect(await wrongServer(`http://127.0.0.1:${port}`, await folder('mine'))).toContain('does not answer');
  });
});

describe('iphone:check, the walk', () => {
  const opened = (to: string, position = 0): string =>
    `READER ${JSON.stringify({ kind: 'opened', by: 'next', from: 'Home', to, positions: [0, position], good: position === 0 })}`;

  const look = (option: string, chosen = true): string => `READER ${JSON.stringify({ kind: 'look', option, chosen })}`;

  const missing = (option: string): string =>
    `READER ${JSON.stringify({ kind: 'missing', option, look: 'Plein+Sombre' })}`;

  const LOST = 'READER {"kind":"lost","why":"the page went away"}';
  const END = 'READER {"kind":"end"}';
  const expected = { steps: 4, looks: ['Plein+Sombre'] };
  const chosen = [look('Plein'), look('Sombre')];

  it.each([
    ['http://localhost:3000', true],
    ['https://example.com', true],
    ['localhost:3000', false],
    ['site', false],
  ])('takes a site by its whole address: %s, %s', (site, expected) => {
    expect(isSite(site)).toBe(expected);
  });

  it('gives the command that plays the same walk again', () => {
    const walk = { site: 'http://localhost:3000', steps: 6, seed: '42' };
    const command = 'pnpm iphone:check --site http://localhost:3000 --steps 6 --seed 42';

    expect(againOf({ ...walk, looks: [...LOOKS] })).toBe(command);
    expect(againOf({ ...walk, looks: ['Plein+Clair'] })).toBe(`${command} --look 'Plein+Clair'`);
  });

  it.each([
    ['passes when each page is at its top', [...chosen, opened('A'), opened('B'), END], []],
    ['names a page that opened elsewhere', [...chosen, opened('A'), opened('B', 6102), END], ['"B", opened by "next"']],
    ['fails without its end', [...chosen, opened('A'), opened('B')], ['did not reach its end']],
    ['fails when too few pages opened', [...chosen, opened('A'), END], ['Only 1 pages opened, 2 at least']],
    [
      'fails when a look was not found',
      [look('Plein'), missing('Sombre'), opened('A'), opened('B'), END],
      ['"Sombre" was not found in the appearance dialog, for Plein+Sombre'],
    ],
    [
      'names it when the walk stops later',
      [look('Plein'), missing('Sombre'), opened('A'), opened('B'), LOST],
      ['"Sombre" was not found', 'the page went away', 'its end'],
    ],
    [
      'blames the dialog for no look that a stopped walk never reached',
      [look('Plein'), opened('A'), opened('B'), LOST],
      ['the page went away', 'its end'],
    ],
    [
      'fails when a look was not taken',
      [look('Plein'), look('Sombre', false), opened('A'), opened('B'), END],
      ['"Sombre" could not be chosen'],
    ],
    ['fails when nothing ran', [], ['its end', 'Only 0 pages']],
  ])('%s', (_, lines, problems) => {
    const walk = readWalk(['Testing started', ...lines, '** TEST EXECUTE SUCCEEDED **'].join('\n'), expected);

    expect(walk.problems).toHaveLength(problems.length);
    problems.forEach((text, index) => {
      expect(walk.problems[index]).toContain(text);
    });
  });
});

describe('iphone:record', () => {
  const servers: Server[] = [];

  const listen = (server: Server): Promise<number> =>
    new Promise((resolve) => {
      servers.push(server);
      server.listen(0, '127.0.0.1', () => {
        const address = server.address();

        resolve(typeof address === 'object' && address !== null ? address.port : 0);
      });
    });

  afterEach(async () => {
    await Promise.all(
      servers.splice(0).map(
        (server) =>
          new Promise((resolve) => {
            server.close(resolve);
            server.closeAllConnections();
          }),
      ),
    );
  });

  /** A site, and its relay; `send` writes the path as given, which `fetch` would tidy. */
  async function relayed() {
    const asked: string[] = [];
    const received: Recording[] = [];

    const site = await listen(
      createServer(({ method = '', url = '' }, response) => {
        asked.push(`${method} ${url}`);
        response
          .writeHead(200, {
            'content-type': url === '/a.txt' ? 'text/plain' : 'text/html',
            'content-security-policy': 'x',
          })
          .end('<html><head lang="fr"><title>A</title></head></html>');
      }),
    );

    const port = await listen(createRelay(`http://127.0.0.1:${String(site)}`, (recording) => received.push(recording)));

    const send = (
      method: string,
      path: string,
      body = '',
    ): Promise<{ status: number; policy: unknown; text: string }> =>
      new Promise((resolve, reject) => {
        request({ host: '127.0.0.1', port, method, path }, (response) => {
          let text = '';

          response.on('data', (chunk: Buffer) => (text += chunk.toString()));
          response.on('end', () => {
            resolve({ status: response.statusCode ?? 0, policy: response.headers['content-security-policy'], text });
          });
        })
          .on('error', reject)
          .end(body);
      });

    return { asked, received, send };
  }

  const event = { at: 1, kind: 'frame', detail: '', y: 0, height: 663, page: 2000, path: '/' };

  it('puts the recorder in the pages alone, and its script runs by itself', async () => {
    const { send } = await relayed();

    expect(await send('GET', '/docs')).toEqual({
      status: 200,
      policy: undefined,
      text: '<html><head lang="fr"><script src="/__recorder.js"></script><title>A</title></head></html>',
    });
    expect((await send('GET', '/a.txt')).text).not.toContain('__recorder');

    const { text } = await send('GET', '/__recorder.js');

    // Compiles alone, as the phone reads it: no type left, nothing imported.
    expect(() => new Script(text)).not.toThrow();
    expect(text).not.toMatch(/__vi|import\(/);
  });

  it.each([
    ['another host', 'GET', '//example.com/x', 400],
    ['a whole address', 'GET', 'http://example.com/x', 400],
    ['a write to the site', 'POST', '/api', 405],
    ['a deletion', 'DELETE', '/', 405],
  ])('answers for the site alone, and only to read: %s @allure.label.tag:security', async (_, method, path, status) => {
    const { asked, send } = await relayed();

    expect((await send(method, path)).status).toBe(status);
    expect(asked).toEqual([]);
  });

  it.each([
    ['not JSON', '{'],
    ['another shape', '{"id":"a","events":[{"kind":"frame"}]}'],
    ['an id that is a path', JSON.stringify({ id: '../a', events: [event] })],
    ['too much', JSON.stringify({ id: 'a', events: Array.from({ length: 20_000 }, () => event) })],
  ])('keeps nothing of what is not a recording: %s @allure.label.tag:security', async (_, body) => {
    const { received, send } = await relayed();

    expect((await send('POST', '/__recorder', JSON.stringify({ id: 'a', events: [event] }))).status).toBe(204);
    expect((await send('POST', '/__recorder', body)).status).toBe(400);
    expect(received).toEqual([{ id: 'a', events: [event] }]);
  });

  it('says where each page opened, and which the browser moved', () => {
    const at = (time: number, kind: string, path: string, y: number, height = 663): Recording['events'][number] => ({
      ...event,
      ...{ at: time, kind, path, y, height },
    });

    // As Brave did it: the page is placed, then its toolbar returns and the old scroll with it.
    const moved = [
      at(0, 'click', '/', 6860, 741),
      at(10, 'pushState', '/docs', 6860, 741),
      at(38, 'scrollTop', '/docs', 0, 741),
      at(56, 'resize', '/docs', 6860, 700),
      at(304, 'frame', '/docs', 6129),
    ];

    const well = [
      at(5000, 'pushState', '/blog', 6129),
      at(5030, 'frame', '/blog', 0),
      at(9000, 'frame', '/blog', 800),
      at(9100, 'popstate', '/docs', 800),
      at(9140, 'frame', '/docs', 6129),
    ];

    expect(
      openings([
        { id: 'a', events: moved },
        { id: 'b', events: [event] },
        { id: 'a', events: well },
      ]),
    ).toEqual([
      'link: / (6860 px) → /docs, at 6129 px, bars moved (741 → 663 px), MOVED after it was at its top',
      'link: /docs (6129 px) → /blog, at 0 px',
      'back: /blog (800 px) → /docs, at 6129 px',
    ]);
  });
});
