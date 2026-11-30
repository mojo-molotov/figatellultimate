/** The MDX `aside`: a callout (`rehypeCallouts`), the design system's `Callout`, its kinds' titles from the messages. */
import type { CalloutKind } from '@figatellultimate/content-collections/config';
import { Callout } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ComponentProps, ReactNode } from 'react';

/** What `rehypeCallouts` writes on a callout's `aside`. */
type CalloutAside = ComponentProps<'aside'> & {
  readonly 'data-callout'?: string;
  readonly 'data-callout-fold'?: string;
  readonly 'data-callout-title'?: string;
};

/** MDX's `aside`: a callout of its kind, folded as written; any other `aside` as is. */
export async function Aside({
  'data-callout': kind,
  'data-callout-fold': fold,
  'data-callout-title': title,
  children,
  ...props
}: CalloutAside): Promise<ReactNode> {
  if (kind === undefined) return <aside {...props}>{children}</aside>;

  const t = await getTranslations('ui.callout');
  const labels = {
    note: t('note'),
    tip: t('tip'),
    important: t('important'),
    warning: t('warning'),
    caution: t('caution'),
  } as const satisfies Record<CalloutKind, string>;

  return (
    <Callout
      kind={kind}
      labels={labels}
      {...(title === undefined ? {} : { title })}
      {...(fold === 'open' || fold === 'closed' ? { fold } : {})}
    >
      {children}
    </Callout>
  );
}
