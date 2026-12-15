/**
 * The built worker of the scan made ahead: a worker that fails leaves its scan to the main thread, so a build would be
 * right, only slower, and no other test would tell.
 */
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { FileSystem } from '@japa/file-system';
import { afterAll, beforeAll, expect, it } from 'vitest';

import { startScanAhead } from '../pipeline/usage-ahead.js';
import { cachedKeyUsage } from '../pipeline/usage-cache.js';

const PACKAGE = join(import.meta.dirname, '..', '..');
const WORKER = pathToFileURL(join(PACKAGE, 'dist', 'usage-worker.js'));

const app = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

const APP = `type Key = 'ui.title' | 'ui.dead';
declare function t(key: Key): string;
export const title = t('ui.title');
`;

beforeAll(async () => {
  await app.create(
    'tsconfig.json',
    JSON.stringify({ compilerOptions: { strict: true, types: [] }, include: ['*.ts'] }),
  );
  await app.create('app.ts', APP);
});
afterAll(() => app.cleanup());

it('scans the edited app as the main thread does', async () => {
  const input = { directory: app.basePath, keys: ['ui.title', 'ui.dead'], skip: [], markers: [] };

  expect([...(cachedKeyUsage(input)?.used ?? [])]).toEqual(['ui.title']);

  await app.create('app.ts', APP.replace("t('ui.title')", "t('ui.dead')"));

  expect((await startScanAhead(app.basePath, WORKER)?.result)?.used).toEqual(['ui.dead']);
});
