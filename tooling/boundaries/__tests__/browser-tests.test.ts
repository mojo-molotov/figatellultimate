import { Linter } from 'eslint';
import { parser } from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import { browserTests } from '../browser-tests.ts';

const TESTS = 'packages/ui/src/__tests__';

const reported = (code: string, file = `${TESTS}/a.test.tsx`): number =>
  new Linter().verify(
    code,
    [{ files: ['**/*.{ts,tsx}'], languageOptions: { parser } }, browserTests(['packages/ui'])],
    file,
  ).length;

describe('the imports of a test that browsers replay', () => {
  it.each([
    ["import { renderToString } from 'react-dom/server';", 1],
    ["import { readFileSync } from 'node:fs';", 1],
    ["import { readFile } from 'fs/promises';", 1],
    ["import type { Stats } from 'node:fs';", 0],
    ["import { renderToString } from 'react-dom/server.browser';", 0],
    ["const { renderToString } = await import('react-dom/server');", 0],
    ["import { render } from '@testing-library/react';", 0],
  ])('%s: %i refused', (code, count) => {
    expect(reported(code)).toBe(count);
  });

  it.each([
    [`${TESTS}/harness.tsx`, 1],
    [`${TESTS}/held.ts`, 1],
    [`${TESTS}/names.test.ts`, 0],
    ['packages/ui/src/button.tsx', 0],
  ])('%s: %i refused', (file, count) => {
    expect(reported("import { readFileSync } from 'node:fs';", file)).toBe(count);
  });
});
