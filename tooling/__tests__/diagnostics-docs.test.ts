import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../..');

describe('docs/guides/diagnostics.md', () => {
  it('documents every diagnostic code handled by packages/cli/src/output/report.ts', () => {
    const reportSource = readFileSync(resolve(ROOT, 'packages/cli/src/output/report.ts'), 'utf8');
    const doc = readFileSync(resolve(ROOT, 'docs/guides/diagnostics.md'), 'utf8');

    const codes = [...new Set([...reportSource.matchAll(/case '([a-z-]+)':/g)].map((match) => match[1] ?? ''))].sort();

    expect(codes.length).toBeGreaterThan(0);

    const missing = codes.filter((code) => !doc.includes(`| \`${code}\` |`));

    expect(missing).toEqual([]);
  });
});
