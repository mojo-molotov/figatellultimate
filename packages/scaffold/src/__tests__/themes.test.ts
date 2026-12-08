import { SITE_PALETTES, SITE_THEMES, THEME_OWN_PALETTE } from '@figatellultimate/themes';
import { describe, expect, it } from 'vitest';

import { OWN_PALETTE, PALETTES, THEMES } from '../plan/selection.js';

describe('the themes offered', () => {
  it('are the ones @figatellultimate/themes ships, default first, each with its own palette', () => {
    expect({ themes: THEMES, palettes: PALETTES, own: OWN_PALETTE }).toEqual({
      themes: SITE_THEMES,
      palettes: SITE_PALETTES,
      own: THEME_OWN_PALETTE,
    });
  });
});
