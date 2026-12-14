import { Linter } from 'eslint';
import { parser } from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import { environment } from '../environment.ts';

const reported = (code: string): number =>
  new Linter().verify(code, [{ files: ['**/*.ts'], languageOptions: { parser } }, environment(['**/*.ts'])], 'a.ts')
    .length;

describe('no environment detection', () => {
  it.each([
    "if (typeof window !== 'undefined') start();",
    "const root = typeof document === 'undefined' ? null : document.body;",
    "const node = typeof process === 'object';",
    "const media = typeof window.matchMedia === 'function';",
    "const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);",
    "const browser = 'window' in globalThis;",
    'const server = window === undefined;',
    'const page = globalThis.document;',
    'const path = window?.location;',
  ])('reports %s', (code) => {
    expect(reported(code)).toBe(1);
  });

  it.each([
    "const idle = typeof requestIdleCallback === 'function';",
    "const shares = typeof navigator.share === 'function';",
    "const text = typeof value === 'string';",
    "const fonts = 'fonts' in document;",
    'const wide = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);',
    'type Page = typeof document;',
  ])('accepts %s', (code) => {
    expect(reported(code)).toBe(0);
  });
});
