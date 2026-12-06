/** The blog's route: its posts and its folder pages (the blog, a category, a subcategory), prerendered. */
import { toNextPageMetadata } from '@figatellultimate/next16';
import { contentPage } from '@figatellultimate/next16/pages';
import { oembedUrlOf } from '@figatellultimate/next16/routes';
import { Pager, Series } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';

import { pageAt, routeParamsOf, segmentsOf, urlOf } from '#figatellultimate/urls';

import { BlogFolderPage, folderTitle } from '../../../../blog/folder-page';
import { PostFooter } from '../../../../blog/post-footer';
import { PostMeta } from '../../../../blog/post-meta';
import { EntryPage, entryMetadata } from '../../../../components/entry-page';
import { PrintMargins } from '../../../../components/print-margins';
import { breadcrumbDataOf, StructuredDataScript } from '../../../../components/structured-data';
import { authorsOf } from '../../../../lib/authors';
import { seriesOfPost } from '../../../../lib/series';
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
    if (found.kind === 'folder') {
      const { folder } = found;

      return (
        <>
          <PrintMargins title={await folderTitle(folder)} url={folder.url} />
          <StructuredDataScript data={[await breadcrumbDataOf(folder.locale, folder.first)]} />
          <BlogFolderPage folder={folder} />
        </>
      );
    }

    const { entry } = found;
    const t = await getTranslations({ locale: entry.locale });
    const authors = await authorsOf(entry.terms.authors, entry.locale);
    const series = await seriesOfPost(entry);
    const { position, total, previous, next } = series?.navigation ?? { position: 0, total: 0 };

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
              series: { name: series.title, url: series.url, position },
              intro: (
                <Series
                  title={series.title}
                  parts={series.navigation.parts}
                  href={series.url}
                  defaultOpen={entry.data.seriesOpened}
                  labels={{
                    nav: t('ui.series.nav', { title: series.title }),
                    progress: t('ui.series.progress', { position, total }),
                    overview: t('ui.series.overview'),
                  }}
                />
              ),
            })}
        footer={
          <>
            {series === undefined ? null : (
              <Pager
                previous={previous}
                next={next}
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
