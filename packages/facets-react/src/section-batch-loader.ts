'use client';

/**
 * Static section batch loader (`loadSectionBatch`): fetches and validates JSON batches produced by
 * `sectionBatchesRoute` (`@figatellultimate/next16`) / `sectionBatchItemsOf` (`@figatellultimate/site`) with
 * zero-dependency structural guards, caching once per URL via `createIndexLoader`.
 */
import type { SectionBatchItem } from '@figatellultimate/site';

import { createIndexLoader } from './use-paged-collection.js';

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function fail(expected: string): never {
  throw new TypeError(`Invalid section batch payload: expected ${expected}.`);
}

function asString(value: unknown, label: string): string {
  if (typeof value !== 'string') fail(label);

  return value;
}

function asOptionalString(value: unknown, label: string): string | undefined {
  if (value === undefined) return undefined;

  return asString(value, label);
}

function parseItem(value: unknown): SectionBatchItem {
  if (!isRecord(value)) fail('section batch item');

  const kind = value['kind'];

  if (kind === 'heading') {
    return {
      kind: 'heading',
      key: asString(value['key'], 'heading.key'),
      title: asString(value['title'], 'heading.title'),
    };
  }

  if (kind === 'card') {
    const description = asOptionalString(value['description'], 'card.description');
    const image = asOptionalString(value['image'], 'card.image');

    return {
      kind: 'card',
      key: asString(value['key'], 'card.key'),
      href: asString(value['href'], 'card.href'),
      title: asString(value['title'], 'card.title'),
      ...(description === undefined ? {} : { description }),
      ...(image === undefined ? {} : { image }),
    };
  }

  fail("item.kind ('heading' or 'card')");
}

function parseSectionBatch(json: unknown): readonly SectionBatchItem[] {
  if (!Array.isArray(json)) fail('section batch array');

  return json.map(parseItem);
}

/**
 * Fetches and validates a static section JSON batch once per URL (`createIndexLoader`), rejecting on HTTP or shape
 * errors so `ResponsiveBatchList` can surface its retry banner while keeping prerendered cards intact.
 *
 * @param url - Public URL of the section batch JSON (e.g. `'/section-batches/docs/1'`).
 * @returns Validated section batch items (`heading` or `card`).
 *
 * @example
 * <ResponsiveBatchList load={loadSectionBatch} ... />
 */
export const loadSectionBatch: (url: string) => Promise<readonly SectionBatchItem[]> =
  createIndexLoader(parseSectionBatch);
