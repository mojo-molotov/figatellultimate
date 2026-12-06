/** The layouts' previews in the appearance picker: rendered from `@figatellultimate/themes`'s declarative specs. */
import { LAYOUT_PREVIEW_SPECS } from '@figatellultimate/themes';
import { layoutPreviewsOf } from '@figatellultimate/ui';
import type { ReactNode } from 'react';

import type { SiteTheme } from '@figatellultimate/themes';

/** Each layout's preview, a 160 × 100 SVG drawing in `currentColor`. */
export const LAYOUT_PREVIEWS: Readonly<Record<SiteTheme, ReactNode>> = layoutPreviewsOf(LAYOUT_PREVIEW_SPECS);
