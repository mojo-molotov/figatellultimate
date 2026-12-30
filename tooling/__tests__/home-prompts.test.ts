/**
 * Command, folder names and texts of the home page's prompts
 * (`examples/next/components/content/home-prompts-state.ts`).
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { describe, expect, it } from 'vitest';

import {
  renderPrompt,
  renderPromptParts,
  slugifySiteName,
} from '../../examples/next/components/content/home-prompts-state.ts';
import { parseCreateArgs } from '../../packages/create-figatellultimate/src/args.ts';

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
  const file = join(import.meta.dirname, '..', '..', 'examples', 'next', 'messages', `${locale}.ts`);
  const messages: unknown = await import(pathToFileURL(file).href);

  if (!hasPrompts(messages)) throw new Error(`${locale}.ts holds no prompt for the home page.`);

  return messages.journey.prompts;
}

const { fr, en } = { fr: await promptsOf('fr'), en: await promptsOf('en') };
const unnamed = fr.siteNamePlaceholder;

describe('the home page’s prompts', () => {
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
    ['en', en, 'your-site'],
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

    it('uses migration wording on the existing-site prompt', () => {
      const migrationPrompt = items[2]?.text ?? '';

      expect(migrationPrompt).toContain(
        locale === 'fr'
          ? 'Migre mon site actuel pour passer à figatellultimate'
          : 'Migrate my current site to figatellultimate',
      );
    });

    it('gives every prompt for an assistant the same title', () => {
      expect(new Set(items.slice(0, -1).map(({ hint }) => hint)).size).toBe(1);
    });
  });
});
