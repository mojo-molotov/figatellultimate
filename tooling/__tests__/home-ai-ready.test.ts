/**
 * Pure state helpers and localized copy invariants for the home page's AI-ready rotating verb headline
 * (`examples/next/components/content/home-ai-ready-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import {
  AI_READY_INTERVAL_MS,
  nextVerbIndex,
  shouldRotateVerbs,
  verbSlotState,
} from '../../examples/next/components/content/home-ai-ready-state.ts';

const MESSAGES_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next', 'messages');

function stringArrayProp(file: string, parentKey: string, propKey: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  let values: string[] = [];

  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === parentKey &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const prop of node.initializer.properties) {
        if (
          ts.isPropertyAssignment(prop) &&
          ts.isIdentifier(prop.name) &&
          prop.name.text === propKey &&
          ts.isArrayLiteralExpression(prop.initializer)
        ) {
          values = prop.initializer.elements.filter(ts.isStringLiteral).map((el) => el.text);
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return values;
}

describe('home AI-ready rotating verb helpers', () => {
  it('cycles verbs cleanly and wraps back to the first entry', () => {
    expect(AI_READY_INTERVAL_MS).toBeGreaterThanOrEqual(2400);
    expect(AI_READY_INTERVAL_MS).toBeLessThanOrEqual(3000);
    expect(nextVerbIndex(0, 3)).toBe(1);
    expect(nextVerbIndex(1, 3)).toBe(2);
    expect(nextVerbIndex(2, 3)).toBe(0);
    expect(nextVerbIndex(-1, 3)).toBe(0);
    expect(nextVerbIndex(0, 1)).toBe(0);
    expect(nextVerbIndex(0, 0)).toBe(0);
  });

  it('rotates only on desktop when motion is allowed, in view, visible and with multiple verbs', () => {
    const active = { desktop: true, reducedMotion: false, inView: true, visible: true, count: 3 } as const;

    expect(shouldRotateVerbs(active)).toBe(true);
    expect(shouldRotateVerbs({ ...active, desktop: false })).toBe(false);
    expect(shouldRotateVerbs({ ...active, reducedMotion: true })).toBe(false);
    expect(shouldRotateVerbs({ ...active, inView: false })).toBe(false);
    expect(shouldRotateVerbs({ ...active, visible: false })).toBe(false);
    expect(shouldRotateVerbs({ ...active, count: 1 })).toBe(false);
  });

  it('marks active, exiting and idle verbs unambiguously', () => {
    expect(verbSlotState(0, 0, null)).toBe('active');
    expect(verbSlotState(1, 0, null)).toBe('idle');
    expect(verbSlotState(1, 1, 0)).toBe('active');
    expect(verbSlotState(0, 1, 0)).toBe('exiting');
    expect(verbSlotState(2, 1, 0)).toBe('idle');
  });

  it('provides matching French and English verbs, suffix and highlights', () => {
    const enFile = join(MESSAGES_DIR, 'en.ts');
    const frFile = join(MESSAGES_DIR, 'fr.ts');
    const enSource = readFileSync(enFile, 'utf8');
    const frSource = readFileSync(frFile, 'utf8');

    expect(stringArrayProp(enFile, 'aiReady', 'verbs')).toEqual(['Swarm', 'Megacook', 'Zerg']);
    expect(enSource).toContain("suffix: 'it as xQc'");
    expect(stringArrayProp(frFile, 'aiReady', 'verbs')).toEqual(['Swarm-moi', 'Megacook-moi', 'Zerg it-moi']);
    expect(frSource).toContain("suffix: 'ça comme xQc'");

    const enPoints = stringArrayProp(enFile, 'aiReady', 'points');
    const frPoints = stringArrayProp(frFile, 'aiReady', 'points');

    expect(enPoints.length).toBeGreaterThanOrEqual(3);
    expect(frPoints.length).toBe(enPoints.length);
  });
});
