import { Linter } from 'eslint';
import { parser } from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import { browserTests } from '../browser-tests.ts';

const reported = (code: string): number =>
  new Linter().verify(code, [{ files: ['**/*.ts'], languageOptions: { parser } }, browserTests(['**/*.ts'])], 'a.ts')
    .length;

describe('the imports of a test that browsers replay', () => {
  it.each([
    ["import { renderToString } from 'react-dom/server';", 1],
    ["import { readFileSync } from 'node:fs';", 1],
    ["import { renderToString } from 'react-dom/server.browser';", 0],
    ["const { renderToString } = await import('react-dom/server');", 0],
    ["import { render } from '@testing-library/react';", 0],
  ])('%s: %i refused', (code, count) => {
    expect(reported(code)).toBe(count);
  });
});
