/** The series' route: each series' page, its parts in reading order, prerendered and described as a series. */
import { toNextMetadata } from '@figatellultimate/next16';
import { creativeWorkSeriesOf, pageMetadataOf } from '@figatellultimate/site';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { routeParamsOf } from '#figatellultimate/urls';

import { SeriesPage, seriesTexts } from '../../../../blog/series-page';
import { postsOf } from '../../../../blog/posts-data';
import { PrintMargins } from '../../../../components/print-margins';
import { StructuredDataScript } from '../../../../components/structured-data';
import { pageAt } from '../../../../lib/route-page';
import { site } from '../../../../site';

// Every series' page is prerendered; an unknown one renders the locale's 404 on demand.
export const dynamicParams = true;

export function generateStaticParams(): { locale: string; url: string[] }[] {
  return routeParamsOf('series');
}

async function pageOf(props: PageProps<'/[locale]/series/[...url]'>) {
  const found = await pageAt(props.params, 'series');

  return found?.kind === 'term' && found.taxonomy === 'series' ? found : undefined;
}

export async function generateMetadata(props: PageProps<'/[locale]/series/[...url]'>): Promise<Metadata> {
  const found = await pageOf(props);

  if (found === undefined) return {};

  const { title, description } = await seriesTexts(found.term);

  return toNextMetadata(pageMetadataOf({ ...found.term, title, description }, site));
}

export default async function Page(props: PageProps<'/[locale]/series/[...url]'>): Promise<ReactNode> {
  const found = await pageOf(props);

  if (found === undefined) notFound();

  const { term } = found;
  const { title, description } = await seriesTexts(term);
  const parts = await postsOf(term.entries.map((entry) => entry.item));
  // schema.org: the series, its parts in reading order.
  const series = creativeWorkSeriesOf(
    {
      name: title,
      url: term.url,
      description,
      locale: term.locale,
      parts: parts.map((post, index) => ({ name: post.data.title, url: post.url, position: index + 1 })),
    },
    site,
  );

  return (
    <>
      <PrintMargins title={title} url={term.url} />
      <StructuredDataScript data={[series]} />
      <SeriesPage page={term} />
    </>
  );
}
