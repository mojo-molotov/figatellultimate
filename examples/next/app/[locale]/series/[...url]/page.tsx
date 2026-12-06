/** The series' route: each series' page, its parts in reading order, prerendered. */
import { toNextPageMetadata } from '@figatellultimate/next16';
import { contentPage } from '@figatellultimate/next16/pages';

import { pageAt, routeParamsOf } from '#figatellultimate/urls';

import { SeriesPage, seriesTexts } from '../../../../components/blog/pages';
import { site } from '../../../../site';

// Every series' page is prerendered; an unknown one renders the locale's 404 on demand.
export const dynamicParams = true;

const route = contentPage({
  base: 'series',
  routeParamsOf,
  pageAt,
  match: (found) => (found.kind === 'term' && found.taxonomy === 'series' ? found.term : undefined),
  metadata: async (term) => toNextPageMetadata(term, await seriesTexts(term), site),
  render: (term) => <SeriesPage page={term} />,
});

export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
