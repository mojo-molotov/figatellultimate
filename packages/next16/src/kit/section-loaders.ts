'use client';

/**
 * Static section batch loader (`loadSectionBatch`): fetches and validates JSON batches produced by
 * `sectionBatchesRoute` (`@figatellultimate/next16`) / `sectionBatchItemsOf` (`@figatellultimate/site`) with
 * zero-dependency structural guards, caching once per URL via `createIndexLoader`.
 */
import { createTypeError } from '@figatellultimate/core';
import { createIndexLoader } from '@figatellultimate/facets/react';
import type { ArchiveBatchItem, SectionBatchItem } from '@figatellultimate/site';

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function fail(expected: string): never {
  throw createTypeError(
    'invalid-listing-payload',
    `Invalid section batch payload: expected ${expected}. Rebuild the section batches with figatellultimate build.`,
  );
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

function parseArchiveItem(value: unknown): ArchiveBatchItem {
  if (!isRecord(value)) fail('archive batch item');

  const year = value['year'];

  if (typeof year !== 'number' || !Number.isInteger(year)) fail('archive.year');

  return {
    year,
    url: asString(value['url'], 'archive.url'),
    title: asString(value['title'], 'archive.title'),
    date: asString(value['date'], 'archive.date'),
    formattedDate: asString(value['formattedDate'], 'archive.formattedDate'),
  };
}

function parseArchiveBatch(json: unknown): readonly ArchiveBatchItem[] {
  if (!Array.isArray(json)) fail('archive batch array');

  return json.map(parseArchiveItem);
}

/**
 * Fetches and validates a static archive JSON batch once per URL (`createIndexLoader`), rejecting on HTTP or shape
 * errors so archive scroll/pagination can surface its retry banner while keeping prerendered entries intact.
 *
 * @param url - Public URL of the archive batch JSON (e.g. `'/archive-batches/1'`).
 * @returns Validated archive batch items.
 *
 * @example
 * useResponsiveBatches({ batchUrls, load: loadArchiveBatch });
 */
export const loadArchiveBatch: (url: string) => Promise<readonly ArchiveBatchItem[]> =
  createIndexLoader(parseArchiveBatch);
