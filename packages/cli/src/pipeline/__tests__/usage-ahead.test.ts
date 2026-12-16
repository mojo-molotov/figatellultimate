import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { FileSystem } from '@japa/file-system';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { startScanAhead } from '../usage-ahead.js';
import { cachedKeyUsage } from '../usage-cache.js';

const app = new FileSystem(join(import.meta.dirname, '..', '..', '..', '.tmp', randomUUID()));

const worker = (): URL => pathToFileURL(join(app.basePath, 'worker.mjs'));

/** A build that keeps its scan, then an edit of the app. */
async function editAfterBuild(skip: readonly string[] = []): Promise<void> {
  const read = [join(app.basePath, 'app.ts')];

  cachedKeyUsage(
    { directory: app.basePath, keys: ['ui.title'], skip, markers: [] },
    { scan: () => ({ used: new Set(), kept: [], read }) },
  );
  await app.create('app.ts', 'export const edited = true;\n');
}

beforeEach(async () => {
  await app.create('tsconfig.json', JSON.stringify({ include: ['**/*.ts'] }));
  await app.create('app.ts', 'export {};\n');
  await app.create(
    'worker.mjs',
    "import { parentPort, workerData } from 'node:worker_threads';\nparentPort.postMessage(workerData.keys);\n",
  );
});
afterEach(() => app.cleanup());

describe('the scan of unused messages made ahead', () => {
  it('starts nothing for a first build, nor when the output the app imports is missing', async () => {
    expect(startScanAhead(app.basePath, worker())).toBeUndefined();

    await editAfterBuild([join(app.basePath, 'output')]);

    expect(startScanAhead(app.basePath, worker())).toBeUndefined();

    // Precondition: the output there, the same edit is scanned.
    await app.create('output/index.ts', 'export {};\n');

    expect(await startScanAhead(app.basePath, worker())?.result).toEqual(['ui.title']);
  });

  it('asks a worker what the last build asked, once the app changed', async () => {
    await editAfterBuild();

    expect(await startScanAhead(app.basePath, worker())?.result).toEqual(['ui.title']);
  });

  it.each([
    ['cannot start', undefined],
    ['throws', "throw new Error('broken');\n"],
    ['stops without an answer', 'export {};\n'],
  ])('gives no scan when the worker %s', async (_case, source) => {
    await editAfterBuild();

    if (source === undefined) await app.remove('worker.mjs');
    else await app.create('worker.mjs', source);

    const ahead = startScanAhead(app.basePath, worker());

    expect(ahead).toBeDefined();
    expect(await ahead?.result).toBeUndefined();
  });

  it('gives no scan once stopped', async () => {
    await editAfterBuild();
    await app.create('worker.mjs', 'setInterval(() => undefined, 1000);\n');

    const ahead = startScanAhead(app.basePath, worker());

    ahead?.stop();

    expect(ahead).toBeDefined();
    expect(await ahead?.result).toBeUndefined();
  });
});
