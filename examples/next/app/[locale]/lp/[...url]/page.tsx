/** The landing pages' route: each landing page, prerendered with its metadata. */
import { contentPage } from '@figatellultimate/next16/pages';

import { pageAt, routeParamsOf } from '#figatellultimate/urls';

import { EntryPage, entryMetadata } from '../../../../components/content/entry-page';

// Every landing page is prerendered; an unknown one renders the locale's 404 on demand.
export const dynamicParams = true;

const route = contentPage({
  base: 'lp',
  routeParamsOf,
  pageAt,
  match: (found) => (found.kind === 'entry' ? found : undefined),
  metadata: (found) => entryMetadata(found),
  render: (found) => <EntryPage found={found} />,
});

export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
