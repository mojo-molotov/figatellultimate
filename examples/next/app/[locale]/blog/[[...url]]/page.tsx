/** The blog's route: its posts and its folder pages (the blog, a category, a subcategory), prerendered. */
import { toNextPageMetadata } from '@figatellultimate/next16';
import { contentPage } from '@figatellultimate/next16/pages';
import { oembedUrlOf } from '@figatellultimate/next16/routes';
import { NextPostSeries, NextPostSeriesPager } from '@figatellultimate/next16-kit/blog';
import { getTranslations } from 'next-intl/server';

import { pageAt, routeParamsOf, segmentsOf, urlOf } from '#figatellultimate/urls';

import { BlogFolderPage, folderTitle } from '../../../../components/blog/pages';
import { PostFooter, PostMeta } from '../../../../components/blog/post';
import { EntryPage, entryMetadata } from '../../../../components/content/entry-page';
import { authorsOf } from '../../../../lib/blog/authors';
import { seriesOfPost } from '../../../../lib/blog/series';
import { site } from '../../../../site';

// Every post and folder page is prerendered; an unknown URL under `/blog` renders the locale's 404 on demand.
export const dynamicParams = true;

const route = contentPage({
  base: 'blog',
  routeParamsOf,
  pageAt,
  match: (found) => (found.kind !== 'term' && found.collection === 'blog' ? found : undefined),
  metadata: async (found) => {
    if (found.kind === 'entry') {
      const { entry } = found;
      const t = await getTranslations({ locale: entry.locale });
      const authors = await authorsOf(entry.terms.authors, entry.locale);

      return entryMetadata(found, { authors, authorLabel: t('ui.meta.writtenBy') });
    }

    const t = await getTranslations({ locale: found.folder.locale });

    return toNextPageMetadata(found.folder, { title: await folderTitle(found.folder), translate: t }, site);
  },
  render: async (found) => {
    if (found.kind === 'folder') return <BlogFolderPage folder={found.folder} />;

    const { entry } = found;
    const [t, authors, series] = await Promise.all([
      getTranslations({ locale: entry.locale }),
      authorsOf(entry.terms.authors, entry.locale),
      seriesOfPost(entry),
    ]);

    return (
      <EntryPage
        found={found}
        article
        authors={authors}
        meta={<PostMeta post={entry} />}
        oembed={oembedUrlOf(site, urlOf, segmentsOf, entry)}
        {...(series === undefined
          ? {}
          : {
              series: { name: series.title, url: series.url, position: series.navigation.position },
              intro: (
                <NextPostSeries
                  series={series}
                  defaultOpen={entry.data.seriesOpened}
                  labels={{
                    nav: t('ui.series.nav', { title: series.title }),
                    progress: t('ui.series.progress', {
                      position: series.navigation.position,
                      total: series.navigation.total,
                    }),
                    overview: t('ui.series.overview'),
                  }}
                />
              ),
            })}
        footer={
          <>
            {series === undefined ? null : (
              <NextPostSeriesPager
                series={series}
                labels={{ nav: t('ui.series.pager'), previous: t('ui.pager.previous'), next: t('ui.pager.next') }}
              />
            )}
            <PostFooter post={entry} />
          </>
        }
      />
    );
  },
});

export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
