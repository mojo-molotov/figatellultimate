/** The series' route: each series' page, its parts in reading order, prerendered and described as a series. */
import { toNextPageMetadata } from '@figatellultimate/next16';
import { contentPage } from '@figatellultimate/next16/pages';
import { creativeWorkSeriesOf } from '@figatellultimate/site';

import { pageAt, routeParamsOf } from '#figatellultimate/urls';

import { postsOf } from '../../../../blog/posts-data';
import { SeriesPage, seriesTexts } from '../../../../blog/series-page';
import { PrintMargins } from '../../../../components/print-margins';
import { StructuredDataScript } from '../../../../components/structured-data';
import { site } from '../../../../site';

// Every series' page is prerendered; an unknown one renders the locale's 404 on demand.
export const dynamicParams = true;

const route = contentPage({
  base: 'series',
  routeParamsOf,
  pageAt,
  match: (found) => (found.kind === 'term' && found.taxonomy === 'series' ? found.term : undefined),
  metadata: async (term) => toNextPageMetadata(term, await seriesTexts(term), site),
  render: async (term) => {
    const { title, description } = await seriesTexts(term);
    const parts = await postsOf(term.entries.map((entry) => entry.item));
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
  },
});

export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
