/**
 * The layouts' previews in the appearance picker: each layout's shapes, drawn small in `currentColor` (the picker
 * colors them: muted, the accent once chosen), so that a reader sees what a layout gives before picking it.
 *
 *     maquis    a bar, a centered column of text        scandola  a bar, a heading, a full-width grid of cards
 */
import type { ReactNode } from 'react';

import type { SiteTheme } from '../lib/site-themes';

/** The bar every layout opens with. */
const bar = <rect x="8" y="8" width="144" height="10" rx="2" fill="currentColor" opacity="0.55" />;

/** Each layout's preview, a 160 × 100 drawing. */
export const LAYOUT_PREVIEWS: Readonly<Record<SiteTheme, ReactNode>> = {
  maquis: (
    <svg viewBox="0 0 160 100" fill="none">
      {bar}
      <rect x="46" y="28" width="52" height="6" rx="2" fill="currentColor" />
      {[42, 52, 62, 72, 82].map((y, index) => (
        <rect key={y} x="46" y={y} width={index === 4 ? 40 : 68} height="4" rx="2" fill="currentColor" opacity="0.4" />
      ))}
    </svg>
  ),
  scandola: (
    <svg viewBox="0 0 160 100" fill="none">
      {bar}
      <rect x="8" y="26" width="70" height="8" rx="2" fill="currentColor" />
      {[8, 58, 108].map((x) =>
        [42, 70].map((y) => (
          <rect
            key={`${String(x)} ${String(y)}`}
            x={x}
            y={y}
            width="44"
            height="22"
            rx="3"
            fill="currentColor"
            opacity="0.4"
          />
        )),
      )}
    </svg>
  ),
};
