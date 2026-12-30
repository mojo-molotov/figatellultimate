/**
 * Pure state, sprite-asset, bubble SFX magic-byte and localized copy tests for the home page's Corsicamon dialogue
 * strip (`examples/next/components/content/home-dialogue-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import {
  actOf,
  BUBBLE_SFX_SRC,
  DIALOGUE_IDS,
  DIALOGUE_PANELS,
  initialDialogueState,
  selectOrAdvanceDialogue,
  splitDialogueWords,
  swayOf,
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
    fiadone: 4,
    prisuttu: 4,
    'donkey-sausage': 4,
  };

  it('starts with no character open, then opens and advances each character independently', () => {
    const start = initialDialogueState();

    expect(start.activeId).toBeNull();
    expect(DIALOGUE_IDS).toHaveLength(8);

    let state = selectOrAdvanceDialogue(start, 'figatellu', counts);

    expect(state.activeId).toBe('figatellu');
    expect(state.lineIndex.figatellu).toBe(0);

    state = selectOrAdvanceDialogue(state, 'figatellu', counts);
    expect(state.lineIndex.figatellu).toBe(1);

    state = selectOrAdvanceDialogue(state, 'castagna', counts);
    expect(state.activeId).toBe('castagna');
    expect(state.lineIndex).toMatchObject({ castagna: 0, figatellu: 1 });

    for (const line of [1, 2, 3, 0]) {
      state = selectOrAdvanceDialogue(state, 'figatellu', counts);
      expect(state.lineIndex.figatellu).toBe(line);
    }
  });

  it('plays anger, surprise, doubt and joy each its own way', () => {
    expect(['furious', 'surprised', 'suspicious', 'grinning'].map(actOf)).toEqual(['shake', 'jump', 'lean', 'bounce']);
    expect(['angry', 'mocking', 'thinking', 'smiling'].map(swayOf)).toEqual(['tremble', 'rock', 'brood', 'calm']);
  });

  it('leaves the shouting to Figatellu alone', () => {
    for (const locale of ['fr', 'en']) {
      const shouting = moodsReferencedIn(join(EXAMPLE_DIR, 'messages', `${locale}.ts`)).filter(
        ({ mood }) => actOf(mood) === 'shake',
      );

      expect(shouting, locale).toEqual([{ id: 'figatellu', mood: 'furious' }]);
    }
  });

  it('splits a line into its words, a no-break space kept inside one', () => {
    expect(splitDialogueWords('  Salut   le maquis  ')).toEqual(['Salut', 'le', 'maquis']);
    expect(splitDialogueWords('Un lien cassé\u00a0? Grillé\u202f!')).toEqual([
      'Un',
      'lien',
      'cassé\u00a0?',
      'Grillé\u202f!',
    ]);
  });

  it('verifies bubble.ogg magic bytes and every referenced Corsicamon big/mini sprite PNG in FR and EN', () => {
    const sfx = readFileSync(join(EXAMPLE_DIR, 'public', BUBBLE_SFX_SRC));

    expect(sfx.length).toBeGreaterThan(2000);
    expect(sfx.subarray(0, 4).toString('ascii')).toBe('OggS');

    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

    for (const locale of ['fr', 'en'] as const) {
      const refs = moodsReferencedIn(join(EXAMPLE_DIR, 'messages', `${locale}.ts`));

      expect(refs.length, locale).toBeGreaterThanOrEqual(DIALOGUE_IDS.length * 3);

      for (const { id, mood } of refs) {
        const panel = DIALOGUE_PANELS.find((entry) => entry.id === id);

        expect(panel, `${locale}:${id}`).toBeDefined();

        if (panel === undefined) continue;

        const { sprite } = panel;

        // Each picture was cut its own way: one whose face was not measured would be framed off center.
        expect(panel.faces, `${locale}:${id}`).toHaveProperty([mood]);

        for (const size of ['big', 'mini'] as const) {
          const png = readFileSync(join(EXAMPLE_DIR, 'public', 'corsicamojis', sprite, size, `${mood}.png`));

          if (size === 'big') {
            expect(png.readUInt32BE(16) / png.readUInt32BE(20)).toBeGreaterThanOrEqual(panel.portraitRatio);
          }

          expect(png.length, `${locale}:${id}:${size}:${mood}`).toBeGreaterThan(size === 'big' ? 5000 : 300);
          expect(png.subarray(0, 4).equals(pngMagic), `${locale}:${id}:${size}:${mood}`).toBe(true);
        }
      }
    }
  });
});
