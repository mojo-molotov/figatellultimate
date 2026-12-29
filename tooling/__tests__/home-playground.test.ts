/**
 * Command, prompts and preview pages of the home page's site configurator
 * (`examples/next/components/content/home-playground-state.ts`).
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { describe, expect, it } from 'vitest';

import { parseCreateArgs } from '../../packages/create-figatellultimate/src/args.ts';
import {
  initialPlaygroundConfig,
  PLAYGROUND_LAYOUTS,
  PLAYGROUND_FEATURES,
  PLAYGROUND_PALETTES,
  previewPage,
  randomizePlaygroundConfig,
  renderCreateCommand,
  renderPlaygroundPrompt,
  slugifySiteName,
  SPIN_STEPS,
  spinDelay,
  spinFrame,
  toggle,
} from '../../examples/next/components/content/home-playground-state.ts';

interface Playground {
  readonly sampleNames: readonly [string, ...string[]];
  readonly prompts: readonly { readonly label: string; readonly text: string }[];
}

const hasPlayground = (value: unknown): value is { readonly journey: { readonly playground: Playground } } =>
  typeof value === 'object' &&
  value !== null &&
  'journey' in value &&
  typeof value.journey === 'object' &&
  value.journey !== null &&
  'playground' in value.journey;

/** A locale's texts, by address: an import would bind the tooling to the example's generated files. */
async function playgroundOf(locale: 'en' | 'fr'): Promise<Playground> {
  const file = join(import.meta.dirname, '..', '..', 'examples', 'next', 'messages', `${locale}.ts`);
  const messages: unknown = await import(pathToFileURL(file).href);

  if (!hasPlayground(messages)) throw new Error(`${locale}.ts holds no text for the configurator.`);

  return messages.journey.playground;
}

const { fr, en } = { fr: await playgroundOf('fr'), en: await playgroundOf('en') };
const base = initialPlaygroundConfig('fr', 'Carnets de Corte');

describe('the home page’s site configurator', () => {
  it('turns any typed name into a safe folder name', () => {
    expect(slugifySiteName('L’Empire d’Igor!')).toBe('l-empire-d-igor');
    expect(slugifySiteName('  Café & Docs 2026  ')).toBe('cafe-docs-2026');
    expect(slugifySiteName('"; rm -rf ~ #')).toBe('rm-rf');
    expect(slugifySiteName('!!!')).toBe('my-site');
    expect(slugifySiteName(`${'a'.repeat(31)} b`)).toBe('a'.repeat(31));
  });

  it('writes a command the scaffolder accepts and that leaves it no question', () => {
    for (const sections of [[], ['blog'], ['landing'], ['blog', 'landing']] as const) {
      for (const locales of [['fr'], ['en'], ['en', 'fr']] as const) {
        for (const layout of PLAYGROUND_LAYOUTS) {
          for (const palette of PLAYGROUND_PALETTES) {
            const command = renderCreateCommand({ ...base, sections, locales, layout, palette });
            const [npm, options] = command.split(' -- ');

            expect(npm).toBe('npm create -y figatellultimate@latest carnets-de-corte');
            expect(parseCreateArgs(['carnets-de-corte', ...(options ?? '').split(' ')])).toMatchObject({
              kind: 'create',
              args: {
                sections,
                locales,
                theme: layout,
                palette,
                yes: true,
              },
            });
          }
        }
      }
    }
  });

  it('removes each feature left out, and those only', () => {
    for (const feature of PLAYGROUND_FEATURES) {
      const command = renderCreateCommand({ ...base, features: toggle(base.features, feature) });

      expect(parseCreateArgs(command.split(' -- ')[1]?.split(' ') ?? [])).toMatchObject({ args: { [feature]: false } });
      expect(command.match(/--no-/g)).toHaveLength(1);
    }

    expect(renderCreateCommand(base)).not.toContain('--no-');
  });

  it.each([
    ['fr', fr.prompts],
    ['en', en.prompts],
  ] as const)('fills every %s prompt, the typed name on one line and read as text', (_, prompts) => {
    const config = { ...base, siteName: 'A {command}\n$& B' };

    expect(prompts).toHaveLength(5);

    for (const { text, label } of prompts) {
      const filled = renderPlaygroundPrompt(text, config, 'x');

      expect(filled, label).not.toMatch(/\{(?:folder|name)\}/);
      expect(filled.includes(renderCreateCommand(config)), label).toBe(text.includes('{command}'));
      expect(filled.includes('A {command} $& B'), label).toBe(text.includes('{name}'));
    }
  });

  it('leaves a page of the preview whose section is removed', () => {
    expect(toggle(['landing'], 'blog')).toEqual(['landing', 'blog']);
    expect(toggle(['blog', 'landing'], 'blog')).toEqual(['landing']);
    expect(previewPage('post', ['blog'])).toBe('post');
    expect(previewPage('post', ['landing'])).toBe('home');
    expect(previewPage('docs', [])).toBe('docs');
  });

  it('draws another name and another palette each time', () => {
    for (const draw of [0, 0.4, 0.99]) {
      const next = randomizePlaygroundConfig(base, fr.sampleNames, () => draw);

      expect(next.siteName).not.toBe(base.siteName);
      expect(next.palette).not.toBe(base.palette);
    }
  });
  it('spins through other choices, slows down and stops on the draw', () => {
    const names = fr.sampleNames;
    const drawn = randomizePlaygroundConfig(base, names, () => 0.5);

    expect(spinFrame(drawn, 1, names, () => 0)).not.toEqual(drawn);
    expect(spinFrame(drawn, 9, names, () => 0)).toMatchObject({ siteName: drawn.siteName, sections: drawn.sections });
    expect(spinFrame(drawn, SPIN_STEPS - 1, names, () => 0).palette).not.toBe(drawn.palette);
    expect(spinFrame(drawn, SPIN_STEPS, names, () => 0)).toEqual(drawn);

    const delays = Array.from({ length: SPIN_STEPS - 1 }, (_, index) => spinDelay(index + 1));

    expect(delays.every((delay, index) => index === 0 || delay > (delays[index - 1] ?? 0))).toBe(true);
    expect(delays.reduce((sum, delay) => sum + delay, 0)).toBeLessThan(2500);
  });
});
