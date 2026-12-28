/**
 * Pure shortcut guard, sprite asset magic-byte and localized copy tests for the home page's desktop showcase switcher
 * and intercom-style FAQ (`examples/next/components/content/home-showcase-state.ts`).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import {
  channelIndexForKeyEvent,
  formatChannelNumber,
  INTERCOM_PRESENTERS,
  isEditableElement,
  SHOWCASE_CHANNEL_COUNT,
  STATIC_BURST_MS,
} from '../../examples/next/components/content/home-showcase-state.ts';

const EXAMPLE_DIR = join(import.meta.dirname, '..', '..', 'examples', 'next');

function arrayEntriesOf(file: string, parentKey: string, propKey: string): readonly Readonly<Record<string, string>>[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const items: Record<string, string>[] = [];

  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === parentKey &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      const prop = node.initializer.properties.find(
        (item): item is ts.PropertyAssignment =>
          ts.isPropertyAssignment(item) && ts.isIdentifier(item.name) && item.name.text === propKey,
      );

      if (prop && ts.isArrayLiteralExpression(prop.initializer)) {
        for (const element of prop.initializer.elements) {
          if (!ts.isObjectLiteralExpression(element)) continue;

          const entry: Record<string, string> = {};

          for (const field of element.properties) {
            if (
              ts.isPropertyAssignment(field) &&
              ts.isIdentifier(field.name) &&
              ts.isStringLiteral(field.initializer)
            ) {
              entry[field.name.text] = field.initializer.text;
            }
          }

          items.push(entry);
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);

  return items;
}

describe('home showcase switcher and intercom FAQ helpers', () => {
  it('maps unmodified 1-9 keys outside editable controls and ignores browser shortcuts and form fields', () => {
    const plain = { ctrlKey: false, metaKey: false, altKey: false, editableTarget: false } as const;

    expect(channelIndexForKeyEvent({ ...plain, key: '1' })).toBe(0);
    expect(channelIndexForKeyEvent({ ...plain, key: '9' })).toBe(8);
    expect(channelIndexForKeyEvent({ ...plain, key: '0' })).toBeNull();
    expect(channelIndexForKeyEvent({ ...plain, key: 'a' })).toBeNull();
    expect(channelIndexForKeyEvent({ ...plain, key: '5' }, 4)).toBeNull();

    // Never hijack browser tab switching or typing in inputs.
    expect(channelIndexForKeyEvent({ ...plain, key: '1', metaKey: true })).toBeNull();
    expect(channelIndexForKeyEvent({ ...plain, key: '2', ctrlKey: true })).toBeNull();
    expect(channelIndexForKeyEvent({ ...plain, key: '3', altKey: true })).toBeNull();
    expect(channelIndexForKeyEvent({ ...plain, key: '4', editableTarget: true })).toBeNull();

    expect(isEditableElement('INPUT', false)).toBe(true);
    expect(isEditableElement('textarea', false)).toBe(true);
    expect(isEditableElement('SELECT', false)).toBe(true);
    expect(isEditableElement('DIV', true)).toBe(true);
    expect(isEditableElement('BUTTON', false)).toBe(false);
    expect(formatChannelNumber(0)).toBe('01');
    expect(formatChannelNumber(8)).toBe('09');
    expect(STATIC_BURST_MS).toBeGreaterThanOrEqual(120);
    expect(STATIC_BURST_MS).toBeLessThanOrEqual(180);
  });

  it('verifies every intercom Corsicamon sprite PNG, presenter-to-speaker alignment and non-empty FR/EN copy', () => {
    expect(INTERCOM_PRESENTERS).toHaveLength(6);

    for (const presenter of INTERCOM_PRESENTERS) {
      const png = readFileSync(
        join(EXAMPLE_DIR, 'public', 'corsicamojis', presenter.who, 'big', `${presenter.mood}.png`),
      );

      expect(png.length, `${presenter.who}/${presenter.mood}`).toBeGreaterThan(10_000);
      expect(png.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))).toBe(true);
    }

    for (const locale of ['fr', 'en'] as const) {
      const file = join(EXAMPLE_DIR, 'messages', `${locale}.ts`);
      const showcaseItems = arrayEntriesOf(file, 'showcase', 'items');
      const intercomEntries = arrayEntriesOf(file, 'intercomFaq', 'entries');

      expect(showcaseItems, locale).toHaveLength(SHOWCASE_CHANNEL_COUNT);

      for (const item of showcaseItems) {
        expect(item['title']?.trim().length, locale).toBeGreaterThan(0);
        expect(item['badge']?.trim().length, locale).toBeGreaterThan(0);
        expect(item['summary']?.trim().length, locale).toBeGreaterThan(0);
        expect(item['detail']?.trim().length, locale).toBeGreaterThan(0);
      }

      expect(intercomEntries, locale).toHaveLength(INTERCOM_PRESENTERS.length);

      for (const [index, entry] of intercomEntries.entries()) {
        const expectedWho = INTERCOM_PRESENTERS[index]?.who;
        const normalizedSpeaker = (entry['speaker'] ?? '').toLowerCase().replace(/\s+/g, '-');

        expect(normalizedSpeaker, `${locale}:${String(index)}`).toBe(expectedWho);
        expect(entry['question']?.trim().length, `${locale}:${String(index)}`).toBeGreaterThan(0);
        expect(entry['answer']?.trim().length, `${locale}:${String(index)}`).toBeGreaterThan(0);
      }
    }
  });
});
