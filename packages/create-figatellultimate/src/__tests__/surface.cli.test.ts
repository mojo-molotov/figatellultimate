/**
 * The surface of `npm create figatellultimate`, as a user meets it: the built binary in a real process, in a
 * disposable folder, its output and exit code read as a terminal shows them (cli-testing-library).
 *
 * Key design decisions:
 *     - The built binary and the packages' `dist`, as an installed command resolves them, the versions table the
 *       scaffolder was built with included: `pnpm build` first.
 *     - Outside a terminal, as in CI: the flags answer, the install is skipped (no network in tests); the questions
 *       are checked in process (`questions.test.ts`, `main.test.ts`).
 */
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { cleanup, render } from 'cli-testing-library';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';

const PACKAGE = join(import.meta.dirname, '..', '..');
const OFFLINE = new URL('../../../../tooling/__tests__/fixtures/offline.mjs', import.meta.url).href;
const BIN = ['--import', OFFLINE, join(PACKAGE, 'dist', 'bin.js')];
const folder = new FileSystem(join(PACKAGE, '.tmp', randomUUID()));

afterEach(cleanup);
afterAll(() => folder.cleanup());

/** A dependency's version in the example's `package.json`, the table's source for third parties. */
function exampleVersion(name: string): unknown {
  const manifest: unknown = JSON.parse(
    readFileSync(join(PACKAGE, '..', '..', 'examples', 'next', 'package.json'), 'utf8'),
  );

  const dependencies =
    typeof manifest === 'object' && manifest !== null && 'dependencies' in manifest ? manifest.dependencies : undefined;

  return typeof dependencies === 'object' && dependencies !== null
    ? Object.entries(dependencies).find(([key]) => key === name)?.[1]
    : undefined;
}

/** Runs the binary to its end in the folder: its exit code and everything it printed. */
async function createFigatellultimate(...args: string[]): Promise<{ readonly code: number; readonly output: string }> {
  await folder.create('.keep', '');

  const instance = await render(process.execPath, [...BIN, ...args], {
    cwd: folder.basePath,
    spawnOpts: { env: { ...process.env, NO_COLOR: '1', CI: '1' } },
  });

  const code = await vi.waitFor(
    () => {
      const exit = instance.hasExit();

      if (exit === null) throw new Error('still running');

      return exit.exitCode;
    },
    { timeout: 60_000, interval: 50 },
  );

  return { code, output: instance.getStdallStr() };
}

describe('npm create figatellultimate', () => {
  it('--help shows the usage and exits 0', async () => {
    const { code, output } = await createFigatellultimate('--help');

    expect([code, output.includes('Usage: npm create figatellultimate [folder] [options]')]).toEqual([0, true]);
  });

  it('a usage error says what is wrong, then the help, and exits 2', async () => {
    const { code, output } = await createFigatellultimate('--locale', 'fr');

    expect(code).toBe(2);
    expect(output.indexOf('Did you mean --locales?')).toBeLessThan(output.indexOf('Usage:'));
  });

  it('creates a site from flags, with the versions it was built with, and says what next', async () => {
    const { code, output } = await createFigatellultimate('my-site', '--yes', '--no-install', '--sections', 'blog');
    const manifest: unknown = JSON.parse(readFileSync(join(folder.basePath, 'my-site', 'package.json'), 'utf8'));
    const next = exampleVersion('next');

    if (typeof next !== 'string') throw new Error('Precondition: the example lists next.');

    expect(code).toBe(0);
    expect(output).toContain('cd my-site');
    expect(manifest).toMatchObject({
      name: 'my-site',
      dependencies: { next },
      figatellultimate: { features: ['base', 'pages', 'search', 'blog', 'llms', 'tailwind'] },
    });
  });
});
