/** The authors' route: each author's page and its further pages, prerendered. */
import { toNextPageMetadata } from '@figatellultimate/next16';
import { contentPage } from '@figatellultimate/next16/pages';
import { getTranslations } from 'next-intl/server';

import { taxonomies } from '#figatellultimate/taxonomies';
import { pageAt, routeParamsOf } from '#figatellultimate/urls';

import { AuthorPage, authorName } from '../../../../components/blog/pages';
import { site } from '../../../../site';

// Every author's page is prerendered; an unknown one renders the locale's 404 on demand.
export const dynamicParams = true;

const route = contentPage({
  base: 'authors',
  routeParamsOf,
  pageAt,
  match: (found) => (found.kind === 'term' && found.taxonomy === 'authors' ? found.term : undefined),
  metadata: async (term) => {
    const t = await getTranslations({ locale: term.locale });

    return toNextPageMetadata(
      term,
      { title: await authorName(term), image: taxonomies.authors.data[term.term].avatar, translate: t },
      site,
    );
  },
  render: (term) => <AuthorPage page={term} />,
});

export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
