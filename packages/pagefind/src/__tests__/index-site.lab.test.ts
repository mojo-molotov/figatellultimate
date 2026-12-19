import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { afterAll, describe, expect, it } from 'vitest';

import { indexSite, type SearchPage } from '../index.js';

const folder = new FileSystem(join(import.meta.dirname, '..', '..', '.tmp', randomUUID()));

afterAll(() => folder.cleanup());

const page = (url: string, locale: string, text: string): SearchPage => ({
  url,
  locale,
  collection: 'pages',
  html: `<html><body><main data-pagefind-body><h1>Guide</h1><p>${text}</p></main></body></html>`,
});

describe('indexSite, under repetition', () => {
  it('every bundle is complete once it returns, the last locale too: Pagefind, closed once done, never cuts a write short @allure.label.severity:critical @allure.label.tag:build', async () => {
    // Pagefind once answered before its last files reached the disk, and closing it then left them empty, about once in
    // a hundred and fifty indexings of four pages a locale. The race is timing-dependent, so the indexing runs two
    // hundred times, which catches it in about three runs out of four.
    const pages = [0, 1, 2, 3].flatMap((n) => [
      page(`/docs/${String(n)}`, 'fr', `Les chevaux galopent dans la prairie ${String(n)}.`),
      page(`/en/docs/${String(n)}`, 'en', `The horses run across the meadow ${String(n)}.`),
    ]);

    for (let run = 0; run < 200; run++) {
      const result = await indexSite({ outputDirectory: join(folder.basePath, 'race', String(run)), pages });

      expect(result.problems).toEqual([]);

      for (const locale of ['en', 'fr']) {
        const entry: unknown = JSON.parse(await folder.contents(`race/${String(run)}/${locale}/pagefind-entry.json`));

        expect(entry).toHaveProperty(['languages', locale]);
      }
    }
  });
});
