import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { cacheFileOf } from '../build-cache.js';
import { cachedKeyUsage, outdatedScanOf, scanToKeep } from '../usage-cache.js';
import type { KeyUsage, KeyUsageInput } from '../usage.js';

const app = new FileSystem(join(import.meta.dirname, '..', '..', '..', '.tmp', randomUUID()));

/** A scan standing for the real one: what it read is the app's file, and each call is a program built. */
function countingScan(): { scan: (input: KeyUsageInput) => KeyUsage; readonly calls: () => number } {
  let calls = 0;

  return {
    scan: (input) => {
      calls += 1;

      return { used: new Set(['ui.title']), kept: [], read: [join(input.directory, 'app.ts')] };
    },
    calls: () => calls,
  };
}

const inputOf = (keys: readonly string[] = ['ui.title', 'ui.dead']): KeyUsageInput => ({
  directory: app.basePath,
  keys,
  skip: [],
  markers: [join(app.basePath, 'schema.ts')],
});

beforeEach(async () => {
  await app.create('tsconfig.json', JSON.stringify({ compilerOptions: { strict: true }, include: ['**/*.ts'] }));
  await app.create('app.ts', "export const title = 'ui.title';\n");
  await app.create('schema.ts', 'export const schema = {};\n');
});
afterEach(() => app.cleanup());

describe('the scan of unused messages kept between builds', () => {
  it('gives the kept result back, without building a program, while nothing changed', () => {
    const { scan, calls } = countingScan();
    const first = cachedKeyUsage(inputOf(), { scan });
    const second = cachedKeyUsage(inputOf(), { scan });

    expect(calls()).toBe(1);
    expect([...(second?.used ?? [])]).toEqual([...(first?.used ?? [])]);
    expect(second?.kept).toEqual(first?.kept);
  });

  it.each([
    ['a file the program read', () => app.create('app.ts', "export const title = 'ui.dead';\n")],
    ['its root files, a file added', () => app.create('more.ts', 'export {};\n')],
    ['a marker', () => app.create('schema.ts', '// figatellultimate-keep: kept\nexport const schema = {};\n')],
    ['the tsconfig', () => app.create('tsconfig.json', JSON.stringify({ include: ['**/*.ts'] }))],
    ['the lockfile', () => app.create('pnpm-lock.yaml', "lockfileVersion: '9.0'\n")],
  ])('scans the app again after a change to %s', async (_change, change) => {
    const { scan, calls } = countingScan();

    cachedKeyUsage(inputOf(), { scan });
    await change();
    cachedKeyUsage(inputOf(), { scan });

    expect(calls()).toBe(2);
  });

  it('scans the app again for other keys', () => {
    const { scan, calls } = countingScan();

    cachedKeyUsage(inputOf(), { scan });
    cachedKeyUsage(inputOf(['ui.title', 'ui.fresh']), { scan });

    expect(calls()).toBe(2);
  });

  it.each(['{ not json', JSON.stringify({ fingerprint: 1 })])(
    'reads a corrupt or foreign cache as a miss: %s',
    async (text) => {
      const { scan, calls } = countingScan();

      cachedKeyUsage(inputOf(), { scan });
      await app.create(cacheFileOf('', 'unused-messages.json'), text);

      expect(cachedKeyUsage(inputOf(), { scan })?.used.has('ui.title')).toBe(true);
      expect(calls()).toBe(2);
    },
  );

  it('uses a scan made ahead, without another program, while the app is the one it read', async () => {
    const { scan, calls } = countingScan();

    cachedKeyUsage(inputOf(), { scan });
    await app.create('app.ts', "export const title = 'ui.dead';\n");

    const ahead = scanToKeep(inputOf(), () => ({
      used: new Set(['ui.dead']),
      kept: [],
      read: [join(app.basePath, 'app.ts')],
    }));

    expect([...(cachedKeyUsage(inputOf(), { scan, ahead })?.used ?? [])]).toEqual(['ui.dead']);
    // Kept in its turn, for the next build.
    expect([...(cachedKeyUsage(inputOf(), { scan })?.used ?? [])]).toEqual(['ui.dead']);
    expect(calls()).toBe(1);
  });

  it.each([
    ['a file it read', () => app.create('app.ts', "export const other = 'ui.title';\n"), inputOf()],
    ['the root files', () => app.create('more.ts', 'export {};\n'), inputOf()],
    ['the keys', () => Promise.resolve(), inputOf(['ui.title', 'ui.fresh'])],
  ])('scans again when %s changed since the scan made ahead', async (_change, change, input) => {
    const { scan, calls } = countingScan();
    const ahead = scanToKeep(inputOf(), () => ({ used: new Set(), kept: [], read: [join(app.basePath, 'app.ts')] }));

    await change();

    expect(cachedKeyUsage(input, { scan, ahead })?.used.has('ui.title')).toBe(true);
    expect(calls()).toBe(1);
  });

  it('asks the kept scan again only once the app changed', async () => {
    expect(outdatedScanOf(app.basePath)).toBeUndefined();

    cachedKeyUsage(inputOf(), { scan: countingScan().scan });
    expect(outdatedScanOf(app.basePath)).toBeUndefined();

    await app.create('app.ts', "export const title = 'ui.dead';\n");
    expect(outdatedScanOf(app.basePath)).toEqual(inputOf());
  });
});
