/** The MDX `aside`: delegates callout dispatch to `CalloutAside` of `@figatellultimate/ui`, with translated labels. */
import type { CalloutKind } from '@figatellultimate/content-collections/config';
import { CalloutAside, type CalloutAsideProps } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

/** MDX's `aside`: a callout of its kind, folded as written; any other `aside` as is. */
export async function Aside(props: Omit<CalloutAsideProps, 'labels'>): Promise<ReactNode> {
  if (props['data-callout'] === undefined) return <aside {...props} />;

  const t = await getTranslations('ui.callout');
  const labels = {
    note: t('note'),
    tip: t('tip'),
    important: t('important'),
    warning: t('warning'),
    caution: t('caution'),
  } as const satisfies Record<CalloutKind, string>;

  return <CalloutAside {...props} labels={labels} />;
}
