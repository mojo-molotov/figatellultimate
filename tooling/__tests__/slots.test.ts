/**
 * The styling contract between the code and the stylesheets (`../slots.ts`): the repository holds it, and each kind of
 * break is reported, where it is, by a disposable tree that has it and nothing else.
 */
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterEach, describe, expect, it } from 'vitest';

import { slotContractFindings } from '../slots.ts';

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
    :root { --fig-gap: 1rem; --fig-layout: wide; }
    [data-slot='card'], [data-slot='card-wide']:is(:hover) { margin: var(--fig-gap); }
    [data-slot='backdrop'] > [data-slot='more'], [data-slot='title'] { height: var(--fig-height); }
    [data-slot='figure'] { aspect-ratio: var(--fig-ratio); }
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
      { 'packages/kit/src/more.css': '[data-slot="card"] { color: var(--fig-colour, red); }' },
      'packages/kit/src/more.css: reads the token `--fig-colour`, which no stylesheet declares and no code sets',
    ],
    [
      'a token declared that nothing reads',
      { 'examples/next/app/globals.css': ':root { --fig-unused: 1px; }' },
      'examples/next/app/globals.css: sets the token `--fig-unused`, which nothing reads',
    ],
  ])('reports %s, and nothing else in a tree holding the contract', async (_, broken, finding) => {
    for (const [path, text] of Object.entries({ ...HOLDING, ...broken })) await disposable.create(path, text);

    const found = slotContractFindings(disposable.basePath);

    expect(found).toHaveLength(1);
    expect(found[0]).toContain(finding);
  });
});
