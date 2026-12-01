/**
 * What the site exposes to LLMs: delegates exposure checks, single-page Markdown loading and locale collection to
 * `@figatellultimate/site`, paired with `llmsMarkdownOf` of `@figatellultimate/content-collections/llms`.
 */
import { llmsMarkdownOf } from '@figatellultimate/content-collections/llms';
import {
  exposedMarkdownOf as loadExposedMarkdown,
  exposedPagesOf as collectExposedPages,
  isLlmsExposed,
  type ExposedPage,
} from '@figatellultimate/site';

import { findByUrl, metadataFields, mountedUrls } from '#figatellultimate/urls';

export type { ExposedPage };

/** Whether a URL is exposed to LLMs. */
export const isExposed = (url: string): boolean => isLlmsExposed(mountedUrls, url);

/** A page's Markdown for LLMs, when it is exposed. */
export function exposedMarkdownOf(url: string): Promise<string | undefined> {
  return loadExposedMarkdown({
    urls: mountedUrls,
    url,
    find: findByUrl,
    toMarkdown: llmsMarkdownOf,
  });
}

/** A locale's exposed pages, in their reading order (the collection's `order` field), then by title. */
export function exposedPagesOf(locale: string): Promise<readonly ExposedPage[]> {
  return collectExposedPages({
    urls: mountedUrls,
    locale,
    find: findByUrl,
    fields: metadataFields,
    toMarkdown: llmsMarkdownOf,
  });
}
