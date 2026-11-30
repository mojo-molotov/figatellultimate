/**
 * Each post's oEmbed response, in its locale, prerendered: `/oembed/blog/<…>` and `/en/oembed/blog/<…>`, found by the
 * `<link rel="alternate" type="application/json+oembed">` of the post's page. What Discord shows of a shared post
 * beside its Open Graph preview: its authors, named in its language and linked to the first one's page.
 */
import { oEmbedOf } from '@figatellultimate/site';
import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { authorsTermUrl } from '#figatellultimate/terms';
import { findByUrl, mountedUrls, segmentsOf, urlOf } from '#figatellultimate/urls';

import { routing } from '../../../../i18n/routing';
import { site } from '../../../../site';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams(): { locale: string; url: string[] }[] {
  return mountedUrls
    .filter((item) => item.kind === 'entry' && item.collection === 'blog')
    .map((item) => ({ locale: item.locale, url: segmentsOf(item.url, item.locale) }));
}

export async function GET(
  _: Request,
  context: { readonly params: Promise<{ readonly locale: string; readonly url: string[] }> },
): Promise<Response> {
  const { locale, url } = await context.params;

  if (!hasLocale(routing.locales, locale)) return new Response(null, { status: 404 });

  const found = await findByUrl(urlOf(locale, url));

  if (found?.kind !== 'entry' || found.collection !== 'blog') return new Response(null, { status: 404 });

  const { entry } = found;
  const t = await getTranslations({ locale });
  const authors = entry.terms.authors.map((key) => ({
    name: t(`taxonomies.authors.${key}.name`),
    url: authorsTermUrl(key, entry.locale),
  }));

  return Response.json(oEmbedOf({ title: entry.data.title, locale: entry.locale, authors }, site));
}
