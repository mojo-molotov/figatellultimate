import { join } from 'node:path';

import { describe, expect, it, vi } from 'vitest';

import { indexNextSearch } from '../next.js';

describe('indexNextSearch', () => {
  it('indexes every prerendered site and copies the result into the adapter output @allure.label.tag:search', async () => {
    const cwd = join(import.meta.dirname, 'app');
    const run = vi.fn(() => Promise.resolve(0));
    const copy = vi.fn(() => true);
    const log = vi.fn();

    await expect(indexNextSearch({ cwd, argv: ['--verbose'], run, copy, log })).resolves.toBe(0);

    expect(run).toHaveBeenCalledWith([
      'search',
      '--site',
      join('.next', 'server', 'app'),
      '--out',
      join('public', 'pagefind'),
      '--locale-folders',
      '--verbose',
    ]);
    expect(copy).toHaveBeenCalledWith({
      next: join(cwd, '.next'),
      from: join(cwd, 'public', 'pagefind'),
      to: 'pagefind',
    });
    expect(log).toHaveBeenCalledOnce();

    // The JSON document is the whole output: the copy is made without a word.
    await indexNextSearch({ cwd, argv: ['--json'], run, copy, log });

    expect([copy.mock.calls.length, log.mock.calls.length]).toEqual([2, 1]);
  });

  it('does not copy a failed index @allure.label.tag:search', async () => {
    const copy = vi.fn(() => true);

    await expect(indexNextSearch({ cwd: import.meta.dirname, run: () => Promise.resolve(1), copy })).resolves.toBe(1);
    expect(copy).not.toHaveBeenCalled();
  });
});
