/**
 * Pure state, sprite-asset, bubble SFX magic-byte and localized copy tests for the home page's Corsicamon dialogue
 * strip (`examples/next/components/content/home-dialogue-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import {
  BUBBLE_SFX_SRC,
  DIALOGUE_IDS,
  DIALOGUE_PANELS,
  dialogueProgress,
  formatVisitorGreeting,
  initialDialogueState,
  selectOrAdvanceDialogue,
  splitDialogueWords,
  type DialogueId,
} from '../../examples/next/components/content/home-dialogue-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

function moodsReferencedIn(file: string): { readonly id: string; readonly mood: string }[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const found: { id: string; mood: string }[] = [];

  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'dialogue' &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      const castProp = node.initializer.properties.find(
        (prop): prop is ts.PropertyAssignment =>
          ts.isPropertyAssignment(prop) && ts.isIdentifier(prop.name) && prop.name.text === 'cast',
      );

      if (castProp && ts.isObjectLiteralExpression(castProp.initializer)) {
        for (const charProp of castProp.initializer.properties) {
          if (!ts.isPropertyAssignment(charProp) || !ts.isObjectLiteralExpression(charProp.initializer)) continue;

          const id = ts.isIdentifier(charProp.name)
            ? charProp.name.text
            : ts.isStringLiteral(charProp.name)
              ? charProp.name.text
              : '';

          const linesProp = charProp.initializer.properties.find(
            (prop): prop is ts.PropertyAssignment =>
              ts.isPropertyAssignment(prop) && ts.isIdentifier(prop.name) && prop.name.text === 'lines',
          );

          if (!linesProp || !ts.isArrayLiteralExpression(linesProp.initializer)) continue;

          for (const entry of linesProp.initializer.elements) {
            if (!ts.isObjectLiteralExpression(entry)) continue;

            const moodProp = entry.properties.find(
              (prop): prop is ts.PropertyAssignment =>
                ts.isPropertyAssignment(prop) && ts.isIdentifier(prop.name) && prop.name.text === 'mood',
            );

            if (moodProp && ts.isStringLiteral(moodProp.initializer)) {
              found.push({ id, mood: moodProp.initializer.text });
            }
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return found;
}

describe('home Corsicamon dialogue strip helpers', () => {
  const counts: Record<DialogueId, number> = {
    figatellu: 4,
    castagna: 4,
    'casu-martzu': 4,
    pietra: 4,
    coppa: 4,
    visitor: 3,
  };

  it('cycles lines on repeated clicks and tracks per-character and total discovered lines', () => {
    let state = initialDialogueState();

    expect(dialogueProgress(state, counts)).toEqual({
      charSeen: 1,
      charTotal: 4,
      totalSeen: 1,
      totalLines: 23,
    });

    state = selectOrAdvanceDialogue(state, 'figatellu', counts);
    expect(state.lineIndex.figatellu).toBe(1);
    expect(dialogueProgress(state, counts).charSeen).toBe(2);

    state = selectOrAdvanceDialogue(state, 'castagna', counts);
    expect(state.activeId).toBe('castagna');
    expect(state.lineIndex.castagna).toBe(0);
    expect(dialogueProgress(state, counts)).toEqual({
      charSeen: 1,
      charTotal: 4,
      totalSeen: 3,
      totalLines: 23,
    });

    // Wrapping back to line 0 does not double-count discovered lines.
    state = selectOrAdvanceDialogue(state, 'figatellu', counts);
    state = selectOrAdvanceDialogue(state, 'figatellu', counts);
    state = selectOrAdvanceDialogue(state, 'figatellu', counts);
    state = selectOrAdvanceDialogue(state, 'figatellu', counts);
    expect(state.lineIndex.figatellu).toBe(0);
    expect(dialogueProgress(state, counts).charSeen).toBe(4);
  });

  it('splits words cleanly and formats deterministic visitor greetings without interpreting $ replacement tokens', () => {
    expect(splitDialogueWords('  Salut   le maquis  ')).toEqual(['Salut', 'le', 'maquis']);

    const templates = ['Bienvenue {name} !', 'Salut {name} !'] as const;

    expect(formatVisitorGreeting('   ', templates, 'Dis ton prénom.')).toBe('Dis ton prénom.');
    const first = formatVisitorGreeting('Igor', templates, 'Dis ton prénom.');

    expect(first).toContain('Igor');
    expect(formatVisitorGreeting('  Igor  ', templates, 'Dis ton prénom.')).toBe(first);
    expect(formatVisitorGreeting('$&', ['Salut {name} !'], 'Vide')).toBe('Salut $& !');
    expect(formatVisitorGreeting('$$', ['Salut {name} !'], 'Vide')).toBe('Salut $$ !');
    expect(formatVisitorGreeting('A'.repeat(40), ['Salut {name} !'], 'Vide')).toBe(`Salut ${'A'.repeat(32)} !`);
  });

  it('verifies bubble.ogg magic bytes and every referenced Corsicamon big/mini sprite PNG in FR and EN', () => {
    const sfx = readFileSync(join(EXAMPLE_DIR, 'public', BUBBLE_SFX_SRC));

    expect(sfx.length).toBeGreaterThan(2000);
    expect(sfx.subarray(0, 4).toString('ascii')).toBe('OggS');

    const spriteById = new Map<string, string>(DIALOGUE_PANELS.map((panel) => [panel.id, panel.sprite]));
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

    for (const locale of ['fr', 'en'] as const) {
      const refs = moodsReferencedIn(join(EXAMPLE_DIR, 'messages', `${locale}.ts`));

      expect(refs.length, locale).toBeGreaterThanOrEqual(DIALOGUE_IDS.length * 3);

      for (const { id, mood } of refs) {
        const sprite = spriteById.get(id);

        expect(sprite, `${locale}:${id}`).toBeDefined();

        if (sprite === undefined) continue;

        for (const size of ['big', 'mini'] as const) {
          const png = readFileSync(join(EXAMPLE_DIR, 'public', 'corsicamojis', sprite, size, `${mood}.png`));

          expect(png.length, `${locale}:${id}:${size}:${mood}`).toBeGreaterThan(size === 'big' ? 5000 : 300);
          expect(png.subarray(0, 4).equals(pngMagic), `${locale}:${id}:${size}:${mood}`).toBe(true);
        }
      }
    }
  });
});
