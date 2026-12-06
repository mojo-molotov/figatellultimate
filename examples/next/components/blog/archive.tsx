/**
 * The blog's archive: every post of the page's language, by year, newest first (`archiveOf` of
 * `@figatellultimate/site`), rendered by `Archive` of `@figatellultimate/ui`. Written in a page's MDX (`<Archive />`).
 */
import { blogArchiveOf } from '@figatellultimate/site/blog';
import { Archive as UiArchive } from '@figatellultimate/ui';
import { getLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import { blogIndex } from '#figatellultimate/blog';
import { metadataFields } from '#figatellultimate/urls';

/** Every post of the page's language, by year: a heading a year, then its posts, their dates for the locale. */
export async function Archive(): Promise<ReactNode> {
  const locale = await getLocale();

  return <UiArchive years={await blogArchiveOf(blogIndex, locale, metadataFields.blog)} locale={locale} />;
}
