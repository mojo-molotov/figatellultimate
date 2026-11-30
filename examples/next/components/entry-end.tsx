/**
 * The end of an entry's page, after its body: its share button and its link to edit it on GitHub. Out of the indexed
 * body: the search indexes what the entry says.
 */
import { ShareButton } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { Locale } from '#figatellultimate/locales';

import { editUrlOf, site } from '../site';

/**
 * An entry's share button and its link to edit its source.
 *
 * @param props - The entry's collection, its source path (generated), its URL, its title and its locale.
 * @returns The row: the share sheet, or a copy of the page's absolute URL; the edit link, opening GitHub's editor.
 */
export async function EntryEnd(props: {
  readonly collection: string;
  readonly sourcePath: string;
  readonly url: string;
  readonly title: string;
  readonly locale: Locale;
}): Promise<ReactNode> {
  const t = await getTranslations({ locale: props.locale });
  const edit = editUrlOf(props.collection, props.sourcePath);

  return (
    <div data-slot="entry-end" data-pagefind-ignore="all">
      <ShareButton
        url={`${site.origin}${props.url}`}
        title={props.title}
        labels={{ share: t('ui.share.share'), copy: t('ui.share.copy'), copied: t('ui.share.copied') }}
      />
      {edit === undefined ? null : (
        <a data-slot="entry-edit" href={edit} rel="noopener">
          {t('ui.edit')}
        </a>
      )}
    </div>
  );
}
