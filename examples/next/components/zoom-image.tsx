'use client';

/** The image zoom with its labels as plain strings: a server component cannot hand a function to a client one. */
import { PROSE_IMAGE_SIZES } from '@figatellultimate/themes';
import { ImageZoom } from '@figatellultimate/ui';
import type { ComponentProps, ReactNode } from 'react';

/** An image enlarged in a modal, its labels formatted on the server. */
export function ZoomImage({
  open,
  close,
  ...props
}: ComponentProps<'img'> & { readonly open: string; readonly close: string }): ReactNode {
  return <ImageZoom sizes={PROSE_IMAGE_SIZES} {...props} labels={{ open: () => open, close }} />;
}
