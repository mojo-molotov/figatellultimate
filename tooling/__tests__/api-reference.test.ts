import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { extractSymbolsFromSource, extractWorkspaceApiDocs, formatApiReferenceMarkdown } from '../api-reference.ts';

describe('api-reference generator', () => {
  it('extracts sorted exported symbols, JSDoc summaries, and @example blocks', () => {
    const source = [
      '/** Module header that must never leak onto exports. */',
      '',
      'function internalHelper(): void {}',
      '',
      '/**',
      ' * Formats a greeting.',
      ' *',
      ' * @param name - Recipient name.',
      ' * @returns Greeting line.',
      ' * @example',
      " * greet('Ada');",
      ' */',
      'export function greet(name: string): string { return `Hello, ${name}`; }',
      '',
      'export const VERSION = 1;',
      '',
      '/** Greeting options. */',
      'export interface GreetOptions { readonly name: string; }',
    ].join('\n');

    expect(extractSymbolsFromSource(source)).toEqual([
      {
        name: 'greet',
        kind: 'function',
        summary: 'Formats a greeting.',
        example: "greet('Ada');",
      },
      {
        name: 'GreetOptions',
        kind: 'interface',
        summary: 'Greeting options.',
      },
      {
        name: 'VERSION',
        kind: 'const',
        summary: '',
      },
    ]);
  });

  it('extracts and formats real exports from @figatellultimate/core', () => {
    const docs = extractWorkspaceApiDocs(resolve(import.meta.dirname, '../../packages'), '@figatellultimate/core');

    expect(docs).toHaveLength(1);

    const rootEntry = docs[0]?.entries.find((entry) => entry.entry === '.');

    expect(rootEntry).toBeDefined();
    expect(rootEntry?.symbols.some((symbol) => symbol.name === 'defineConfig')).toBe(true);

    const markdown = formatApiReferenceMarkdown(docs);

    expect(markdown).toContain('## `@figatellultimate/core`');
    expect(markdown).toContain('| `defineConfig` | `function` |');
  });
});
