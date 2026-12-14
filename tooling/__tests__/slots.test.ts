/**
 * The styling contract between the code and the stylesheets (`../slots.ts`): the repository holds it, and each kind of
 * break is reported, where it is, by a disposable tree that has it and nothing else.
 */
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it } from 'vitest';

import { formatStylingSurface, slotContractFindings, stylingSurface } from '../slots.ts';

const ROOT = join(import.meta.dirname, '..', '..');

/** A component setting its slots in every way the code can, and stylesheets reading them all. */
const HOLDING = {
  'packages/kit/src/parts.tsx': `
    import { createElement } from 'react';

    const CARD = 'card';
    export const Card = ({ wide }: { wide: boolean }) => <div data-slot={wide ? 'card-wide' : CARD} />;
    export const Backdrop = () => createElement('div', { 'data-slot': 'backdrop' });
    export const renderLink = (render: (slot: 'more' | 'title') => unknown) => render('more');
    export const Link = () => renderLink((slot) => <a data-slot={slot} />);
    export const figure = { type: 'element', properties: { dataSlot: 'figure' } };
    export const caption = { type: 'element', properties: { dataSlot: 'figure-caption' } };
    export function horizon(node: HTMLElement): void {
      node.dataset['slot'] = 'horizon';
      node.setAttribute('data-slot', 'mdx-h2');
      node.style.setProperty('--fig-height', '1px');
    }
    export const Zoom = () => <img style={{ '--fig-ratio': 1 }} />;
    export const LAYOUT = '--fig-layout';
    export const script = "document.querySelectorAll('[data-slot=\\"card\\"]')";
  `,
  'packages/kit/src/styles.css': `
    :root { --fig-gap: 1rem; --fig-layout: wide; --fig-ink: #111; }
    :root[data-theme='dark'] { --fig-ink: #eee; }
    :root:not([data-theme='dark']) { --fig-ink: #222; }
    @media print { :root { --fig-paper: white; } }
    @media (prefers-color-scheme: dark) { :root { --fig-glow: #fff; } }
    [data-slot='card'], [data-slot='card-wide']:is(:hover) { margin: var(--fig-gap); }
    [data-slot='backdrop'] > [data-slot='more'], [data-slot='title'] { height: var(--fig-height); }
    [data-slot='figure'] { aspect-ratio: var(--fig-ratio); color: var(--fig-ink); background: var(--fig-paper); }
    [data-slot='figure-caption'] { color: var(--fig-glow); }
    :root [data-slot='horizon'] { & [data-slot^='mdx-'] { color: red; } }
  `,
} as const;

describe('the styling contract between the code and the stylesheets', () => {
  const disposable = new FileSystem(join(ROOT, 'tooling', '.tmp', randomUUID()));

  afterEach(async () => {
    await disposable.cleanup();
  });

  it('holds in the repository: every slot targeted is set, typed by its names, every token declared and read', () => {
    expect(slotContractFindings(ROOT)).toEqual([]);
  });

  it.each([
    [
      'a stylesheet targeting a slot no code sets',
      { 'packages/kit/src/more.css': "[data-slot='cards'] { color: red; }" },
      'packages/kit/src/more.css:1: targets the slot `cards`, which no code sets',
    ],
    [
      'a stylesheet targeting a slot prefix no code sets',
      { 'packages/kit/src/more.css': "\n[data-slot^='toc-'] { color: red; }" },
      'packages/kit/src/more.css:2: targets the slot prefix `toc-`, which no code sets',
    ],
    [
      "the code's own selector naming a slot no code sets",
      { 'packages/kit/src/script.ts': `export const s = "[data-slot='gone']";` },
      'packages/kit/src/script.ts:1: targets the slot `gone`, which no code sets',
    ],
    [
      'a slot typed as any string',
      { 'packages/kit/src/free.tsx': 'export const Free = (slot: string) => <b data-slot={slot} />;' },
      'packages/kit/src/free.tsx:1: the slot `slot` is typed `string`',
    ],
    [
      'a token read that nothing declares, behind a fallback',
      { 'packages/kit/src/more.css': '[data-slot="card"] { color: var(--fig-unknown, red); }' },
      'packages/kit/src/more.css: reads the token `--fig-unknown`, which no stylesheet declares and no code sets',
    ],
    [
      'a color set for the light look and not for the dark one',
      { 'packages/kit/src/more.css': ':root { --fig-tint: #ffeeaa; }\n[data-slot="card"] { color: var(--fig-tint); }' },
      'packages/kit/src/more.css:1: colors the token `--fig-tint` for the light look and not for the dark one',
    ],
    [
      'a token declared that nothing reads',
      { 'examples/next/app/globals.css': ':root { --fig-unused: 1px; }' },
      'examples/next/app/globals.css: sets the token `--fig-unused`, which nothing reads',
    ],
  ] as const)('reports %s, and nothing else in a tree holding the contract', async (_, broken, finding) => {
    for (const [path, text] of Object.entries({ ...HOLDING, ...broken })) await disposable.create(path, text);

    const found = slotContractFindings(disposable.basePath);

    expect(found).toHaveLength(1);
    expect(found[0]).toContain(finding);
  });

  it("reads the example's components in a folder named content, and skips the example's MDX content", async () => {
    for (const [path, text] of Object.entries({
      ...HOLDING,
      'examples/next/components/content/orbit.tsx': 'export const Orbit = () => <i data-slot="orbit" />;',
      'examples/next/app/globals.css': "[data-slot='orbit'] { color: red; }",
      'examples/next/content/free.tsx': 'export const Free = (slot: string) => <b data-slot={slot} />;',
    }))
      await disposable.create(path, text);

    expect(slotContractFindings(disposable.basePath)).toEqual([]);
  });

  it("keeps the packages' styling surface in styling-surface.json: a slot or a token gone shows in a review", async () => {
    const surface = stylingSurface(ROOT);

    // Precondition: both sides were read.
    expect(Object.keys(surface.slots).length).toBeGreaterThan(100);
    expect(Object.keys(surface.tokens).length).toBeGreaterThan(20);

    await expect(formatStylingSurface(surface)).toMatchFileSnapshot('../styling-surface.json');
  });

  it("lists each slot and token with the packages setting it, the example's own left out", async () => {
    for (const [path, text] of Object.entries({
      ...HOLDING,
      'packages/kit/package.json': '{ "name": "@scope/kit" }',
      'packages/kit/src/frame.tsx': 'export const Frame = () => <i data-slot="card" />;',
      'packages/kin/package.json': '{ "name": "@scope/kin" }',
      'packages/kin/src/frame.tsx': 'export const Frame = () => <i data-slot="card" />;',
      'examples/next/app/page.tsx': 'export const Page = () => <i data-slot="page-only" />;',
    }))
      await disposable.create(path, text);

    const surface = stylingSurface(disposable.basePath);

    expect(surface.slots['card']).toEqual(['@scope/kin', '@scope/kit']);
    expect(surface.slots['page-only']).toBeUndefined();
    expect(surface.tokens['--fig-ink']).toEqual(['@scope/kit']);
    expect(formatStylingSurface({ slots: { card: ['@scope/kit'] }, tokens: { '--fig-ink': ['@scope/kit'] } })).toBe(
      '{\n  "slots": {\n    "card": ["@scope/kit"]\n  },\n  "tokens": {\n    "--fig-ink": ["@scope/kit"]\n  }\n}\n',
    );
  });
});
