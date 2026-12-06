/** The MDX `img`: the design system's image zoom (client), its labels translated here, on the server. */
import { PROSE_IMAGE_SIZES } from '@figatellultimate/themes';
import { ImageZoom } from '@figatellultimate/ui';
import { getTranslations } from 'next-intl/server';
import type { ComponentProps, ReactNode } from 'react';

/** MDX's `img`: enlarged in a modal on desktops, its labels from the messages. */
export async function Zoom(props: ComponentProps<'img'>): Promise<ReactNode> {
  const t = await getTranslations('ui.image');

  return (
    <ImageZoom
      sizes={PROSE_IMAGE_SIZES}
      {...props}
      labels={{ openLabel: t('open', { alt: props.alt ?? '' }), close: t('close') }}
    />
  );
}
