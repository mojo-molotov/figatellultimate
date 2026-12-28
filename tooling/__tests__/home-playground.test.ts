/**
 * Pure configuration, randomization, starter-snippet generation and mascot asset tests for the home page's live
 * site-config playground (`examples/next/components/content/home-playground-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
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

describe('home live site-config playground helpers', () => {
  it('sanitizes arbitrary site names into safe kebab-case slugs', () => {
    expect(slugifySiteName('L’Empire d’Igor!')).toBe('l-empire-d-igor');
    expect(slugifySiteName('  Café & Docs 2026  ')).toBe('cafe-docs-2026');
    expect(slugifySiteName('!!!')).toBe('my-site');
  });

  it('generates valid starter snippets reflecting exact selections and escaping special characters', () => {
    const snippet = renderPlaygroundStarter({
      siteName: 'Igor "Quotes" \\ Site',
      palette: 'scandola',
      shape: 'both',
      locales: 'both',
      mascot: 'castagna',
    });

    expect(snippet).toContain('pnpm create figatellultimate igor-quotes-site');
    expect(snippet).toContain('name: "Igor \\"Quotes\\" \\\\ Site"');
    expect(snippet).toContain('palette: "scandola"');
    expect(snippet).toContain("locales: ['fr', 'en']");
    expect(snippet).toContain("collections: ['pages', 'blog']");
  });

  it('randomizes to a valid distinct combination and keeps meters within [0, 100]', () => {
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

  it('verifies every selectable mascot sprite exists with valid PNG magic bytes and FR/EN copy exists', () => {
    expect(playgroundMascotFrame('none')).toBeNull();

    for (const mascot of PLAYGROUND_MASCOTS) {
      if (mascot === 'none') continue;

      expect(playgroundMascotFrame(mascot)).not.toBeNull();
      const png = readFileSync(join(EXAMPLE_DIR, 'public', 'corsicamojis', mascot, 'big', 'smiling.png'));

      expect(png.length).toBeGreaterThan(10_000);
      expect(png.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(true);
    }

    const enSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'en.ts'), 'utf8');
    const frSource = readFileSync(join(EXAMPLE_DIR, 'messages', 'fr.ts'), 'utf8');

    expect(enSource).toContain('playground: {');
    expect(frSource).toContain('playground: {');
  });
});
