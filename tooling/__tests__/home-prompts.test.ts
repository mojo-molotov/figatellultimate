/**
 * Command, folder names and texts of the home page's prompts
 * (`examples/next/components/content/home-prompts-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { describe, expect, it } from 'vitest';

import {
  renderPrompt,
  renderPromptParts,
  slugifySiteName,
} from '../../examples/next/components/content/home-prompts-state.ts';
import { promptOf, remarkPrompts } from '../../examples/next/lib/prompts.ts';
import { llmsMarkdownOf } from '../../packages/content-collections/src/llms.ts';
import { parseCreateArgs } from '../../packages/create-figatellultimate/src/args.ts';

const EXAMPLE = join(import.meta.dirname, '..', '..', 'examples', 'next');

interface Prompts {
  readonly siteNamePlaceholder: string;
  readonly items: readonly { readonly label: string; readonly hint: string; readonly text: string }[];
}

const hasPrompts = (value: unknown): value is { readonly journey: { readonly prompts: Prompts } } =>
  typeof value === 'object' &&
  value !== null &&
  'journey' in value &&
  typeof value.journey === 'object' &&
  value.journey !== null &&
  'prompts' in value.journey;

/** A locale's texts, by address: an import would bind the tooling to the example's generated files. */
async function promptsOf(locale: 'en' | 'fr'): Promise<Prompts> {
  const file = join(EXAMPLE, 'messages', `${locale}.ts`);
  const messages: unknown = await import(pathToFileURL(file).href);

  if (!hasPrompts(messages)) throw new Error(`${locale}.ts holds no prompt for the home page.`);

  return messages.journey.prompts;
}

const { fr, en } = { fr: await promptsOf('fr'), en: await promptsOf('en') };
const unnamed = fr.siteNamePlaceholder;

describe('the home page’s prompts', () => {
  it('refuses a block that names no prompt, and says which exist', () => {
    expect(() => promptOf('migrate.fr')).toThrow(/"migrate\.fr".*migration\.fr, migration\.en/);
  });

  it.each([
    ['Élan Çà et là', 'elan-ca-et-la'],
    ['Cœur Æther Straße Łódź Ørsted', 'coeur-aether-strasse-lodz-orsted'],
    ['a/b\\c:d*e?f"g<h>i|j', 'a-b-c-d-e-f-g-h-i-j'],
    ['..', 'votre-site'],
    ['.env.', 'env'],
    ['$(whoami) `id` && ls', 'whoami-id-ls'],
    ['日本語 🎿', 'votre-site'],
    ['CON', 'con-site'],
    ['nul', 'nul-site'],
    ['Com1', 'com1-site'],
    ['Console', 'console'],
  ])('names the folder of %s so that every system accepts it', (typed, folder) => {
    expect(slugifySiteName(typed, unnamed)).toBe(folder);
  });

  it('cuts a long name without leaving a hyphen at its end', () => {
    expect(slugifySiteName(`${'a'.repeat(31)} b`, unnamed)).toBe('a'.repeat(31));
  });

  describe.each([
    ['fr', fr, 'votre-site'],
    ['en', en, 'your-website'],
  ] as const)('in %s', (locale, { items, siteNamePlaceholder: fallbackName }, folder) => {
    it('gives a command the scaffolder accepts and that asks nothing', () => {
      const [npm, options] = renderPrompt('{command}', { name: '', fallbackName, locale }).split(' -- ');

      expect(npm).toBe(`npm create -y figatellultimate@latest ${folder}`);
      expect(parseCreateArgs([folder, ...(options ?? '').split(' ')])).toMatchObject({
        kind: 'create',
        args: { locales: [locale], yes: true },
      });
    });

    it('puts the typed name everywhere, on one line and read as text', () => {
      expect(items).toHaveLength(4);

      for (const { text, label } of items) {
        const filled = renderPrompt(text, { name: 'A {command}\n$& B', fallbackName, locale });
        const parts = renderPromptParts(text, { name: 'A {command}\n$& B', fallbackName, locale });
        const highlighted = parts.filter(({ highlight }) => highlight).map(({ text: value }) => value);

        expect(filled, label).not.toMatch(/\{(?:folder|name)\}/);
        expect(filled, label).toContain('@latest a-command-b -- ');
        expect(filled.includes('A {command} $& B'), label).toBe(text.includes('{name}'));
        expect(parts.map(({ text: value }) => value).join(''), label).toBe(filled);
        expect(highlighted, label).toContain('a-command-b');
        expect(highlighted.includes('A {command} $& B'), label).toBe(text.includes('{name}'));
      }
    });

    it('gives the migration prompt from its only copy, on the home page and in the documentation', () => {
      const folder = locale === 'fr' ? '' : 'en/';
      const page = readFileSync(join(EXAMPLE, 'content', 'pages', folder, 'docs', 'migration.mdx'), 'utf8');
      const shown = promptOf(`migration.${locale}`);
      const words = (text: string): string => text.replaceAll(/\s+/g, ' ');

      expect(page).toContain(`\`\`\`prompt\nmigration.${locale}\n\`\`\``);
      expect(words(shown)).toBe(words(renderPrompt(items[2]?.text ?? '', { name: '', fallbackName, locale })));
      expect(llmsMarkdownOf(page, { remarkPlugins: [remarkPrompts] })).toContain(`\`\`\`text\n${shown}\n\`\`\``);
      // Cut by the wrapping, the command would no longer run as it is copied.
      expect(shown.split('\n')).toContain(renderPrompt('{command}', { name: '', fallbackName, locale }));
      expect(shown.split('\n').filter((line) => line.length > 74)).toEqual([]);
    });

    it('gives every prompt for an assistant the same title', () => {
      expect(new Set(items.slice(0, -1).map(({ hint }) => hint)).size).toBe(1);
    });
  });
});
