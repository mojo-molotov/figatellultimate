/**
 * What the site exposes to LLMs: delegates exposure checks, single-page Markdown loading and locale collection to
 * `createLlms` (`@figatellultimate/site`) paired with `llmsMarkdownOf` (`@figatellultimate/content-collections/llms`).
 */
import { llmsMarkdownOf } from '@figatellultimate/content-collections/llms';
import { createLlms } from '@figatellultimate/site';

import { findByUrl, metadataFields, mountedUrls } from '#figatellultimate/urls';

export const { isExposed, exposedMarkdownOf, exposedPagesOf } = createLlms({
  urls: mountedUrls,
  find: findByUrl,
  fields: metadataFields,
  toMarkdown: llmsMarkdownOf,
});
