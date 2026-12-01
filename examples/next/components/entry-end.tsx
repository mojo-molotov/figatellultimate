/**
 * The end of an entry's page, after its body: its share button. Out of the indexed body: the search indexes what the
 * entry says.
 */
import { ShareButton } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import type { Locale } from '#figatellultimate/locales';

import { site } from '../site';

/**
 * An entry's share button.
 *
 * @param props - The entry's URL, its title and its locale.
 * @returns The row: the share sheet on a touch screen, else a copy of the page's absolute URL.
 */
export async function EntryEnd(props: {
  readonly url: string;
  readonly title: string;
  readonly locale: Locale;
}): Promise<ReactNode> {
  const t = await getTranslations({ locale: props.locale });

  return (
    <div data-slot="entry-end" data-pagefind-ignore="all">
      <ShareButton
        url={`${site.origin}${props.url}`}
        title={props.title}
        labels={{ share: t('ui.share.share'), copy: t('ui.share.copy'), copied: t('ui.share.copied') }}
      />
    </div>
  );
}
