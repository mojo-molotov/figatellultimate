/**
 * Pure configuration, randomization, starter-snippet generation and mascot asset tests for the home page's live
 * site-config playground (`examples/next/components/content/home-playground-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import {
  localizedPlaygroundPresets,
  PLAYGROUND_LOCALES,
  PLAYGROUND_MASCOTS,
  PLAYGROUND_PALETTES,
  PLAYGROUND_PRESETS,
  PLAYGROUND_SHAPES,
  playgroundMascotFrame,
  playgroundMeters,
  randomizePlaygroundConfig,
  renderPlaygroundStarter,
  slugifySiteName,
} from '../../examples/next/components/content/home-playground-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

function playgroundKeysOf(file: string): readonly string[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const keys: string[] = [];

  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'playground' &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const prop of node.initializer.properties) {
        if (ts.isPropertyAssignment(prop) && ts.isIdentifier(prop.name)) keys.push(prop.name.text);
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return keys.sort();
}

describe('home live site-config playground helpers', () => {
  it('sanitizes arbitrary site names into safe kebab-case slugs without trailing hyphens', () => {
    expect(slugifySiteName('L’Empire d’Igor!')).toBe('l-empire-d-igor');
    expect(slugifySiteName('  Café & Docs 2026  ')).toBe('cafe-docs-2026');
    expect(slugifySiteName('!!!')).toBe('my-site');
    expect(slugifySiteName(`${'a'.repeat(31)} b`)).toBe('a'.repeat(31));
  });

  it('generates valid defineConfig starter snippets reflecting selections and escaping special characters', () => {
    const snippet = renderPlaygroundStarter({
      siteName: 'Igor "Quotes" \\ Site\u2028ran = true;\u2029//',
      palette: 'scandola',
      shape: 'both',
      locales: 'both',
      mascot: 'castagna',
    });

    expect(snippet).toContain('pnpm create figatellultimate igor-quotes-site-ran-true');
    expect(snippet).toContain('palette: scandola');
    expect(snippet).toContain('\\u2028');
    expect(snippet).toContain('\\u2029');
    expect(snippet).not.toContain('\u2028');
    expect(snippet).not.toContain('\u2029');
    expect(snippet).toContain("import { join } from 'node:path';");
    expect(snippet).toContain(
      "import { createContentCollectionsSource } from '@figatellultimate/content-collections';",
    );
    expect(snippet).toContain(
      "import { defineConfig, defineLocales, pagesCollection, blogPreset } from '@figatellultimate/core';",
    );
    expect(snippet).toContain('splitRoutes: true,');
    expect(snippet).toContain(
      "locales: defineLocales({ list: { fr: { label: 'Français' }, en: { label: 'English' } }, default: \"fr\" }),",
    );
    expect(snippet).toContain('pages: pagesCollection(),');
    expect(snippet).toContain('...blogPreset().collections,');

    // Execute every generated config body in a VM sandbox to verify required defineConfig fields and no comment breakout.
    for (const shape of PLAYGROUND_SHAPES) {
      for (const locales of PLAYGROUND_LOCALES) {
        const out = renderPlaygroundStarter({
          siteName: 'x\u2028ran = true;//\u2029',
          palette: 'maquis',
          shape,
          locales,
          mascot: 'none',
        });

        const configBody = out
          .split('\n')
          .slice(2)
          .filter((line) => !line.startsWith('import '))
          .join('\n')
          .replace('export default ', 'result = ')
          .replaceAll('import.meta.dirname', '"/tmp/site"');

        let capturedConfig: Record<string, unknown> | null = null;

        const sandbox: Record<string, unknown> = {
          ran: false,
          result: null,
          join,
          defineConfig: (cfg: Record<string, unknown>) => {
            capturedConfig = cfg;

            return cfg;
          },
          defineLocales: (opts: Record<string, unknown>) => opts,
          pagesCollection: () => ({ kind: 'pages' }),
          blogPreset: () => ({ collections: { blog: { kind: 'blog' } } }),
          createContentCollectionsSource: (opts: Record<string, unknown>) => ({
            ...opts,
            directories: () => [],
            documents: () => [],
          }),
        };

        vm.runInNewContext(configBody, sandbox);
        expect(sandbox['ran'], `${shape}/${locales}`).toBe(false);
        expect(capturedConfig, `${shape}/${locales}`).not.toBeNull();
        expect(capturedConfig?.['splitRoutes'], `${shape}/${locales}`).toBe(true);
        expect(capturedConfig?.['locales'], `${shape}/${locales}`).toBeDefined();
        expect(capturedConfig?.['source'], `${shape}/${locales}`).toBeDefined();
      }
    }
  });

  it('localizes presets and randomizes to a valid distinct combination with bounded meters', () => {
    const frPresets = localizedPlaygroundPresets('fr', ['Carnets du Maquis', 'Guide Calanque', 'Atelier Scandola']);

    expect(frPresets[0]?.config.siteName).toBe('Carnets du Maquis');
    expect(frPresets[0]?.config.locales).toBe('fr');

    const enPresets = localizedPlaygroundPresets('en', ['Maquis Notes', 'Calanque Docs', 'Scandola Studio']);

    expect(enPresets[0]?.config.siteName).toBe('Maquis Notes');
    expect(enPresets[0]?.config.locales).toBe('en');

    const initial = PLAYGROUND_PRESETS[0]?.config;

    expect(initial).toBeDefined();

    if (initial === undefined) return;

    const names = ['Maquis Notes', 'Calanque Docs', 'Scandola Studio'] as const;
    const next = randomizePlaygroundConfig(initial, names, () => 0.4);

    expect(PLAYGROUND_PALETTES).toContain(next.palette);
    expect(PLAYGROUND_SHAPES).toContain(next.shape);
    expect(PLAYGROUND_LOCALES).toContain(next.locales);
    expect(PLAYGROUND_MASCOTS).toContain(next.mascot);
    expect(next.siteName).not.toBe(initial.siteName);
    expect(next.palette).not.toBe(initial.palette);

    const meters = playgroundMeters(next);

    for (const value of [meters.speed, meters.personality, meters.peace]) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
  });

  it('verifies every selectable mascot sprite PNG and structural FR/EN playground key parity', () => {
    expect(playgroundMascotFrame('none')).toBeNull();

    for (const mascot of PLAYGROUND_MASCOTS) {
      if (mascot === 'none') continue;

      expect(playgroundMascotFrame(mascot)).not.toBeNull();
      const png = readFileSync(join(EXAMPLE_DIR, 'public', 'corsicamojis', mascot, 'big', 'smiling.png'));

      expect(png.length).toBeGreaterThan(10_000);
      expect(png.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(true);
    }

    const frKeys = playgroundKeysOf(join(EXAMPLE_DIR, 'messages', 'fr.ts'));
    const enKeys = playgroundKeysOf(join(EXAMPLE_DIR, 'messages', 'en.ts'));

    expect(frKeys.length).toBeGreaterThan(15);
    expect(enKeys).toEqual(frKeys);
  });
});
