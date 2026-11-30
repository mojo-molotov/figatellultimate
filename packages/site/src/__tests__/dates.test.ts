import { describe, expect, it } from 'vitest';

import { formatDate } from '../index.js';

describe('formatDate', () => {
  it('formats a day as a long date for the locale, never shifted by a day', () => {
    expect(formatDate('2026-12-31', 'fr')).toBe('31 décembre 2026');
    expect(formatDate('2026-12-31', 'en')).toBe('December 31, 2026');
  });

  it('reads a date and time without a time zone as UTC, as every helper does', () => {
    // Late on the 31st, UTC: still the 31st, whatever the machine's time zone.
    expect(formatDate('2026-12-31 23:30', 'en')).toBe('December 31, 2026');
    expect(formatDate('2027-01-01T00:30:00+02:00', 'en')).toBe('December 31, 2026');
  });

  it('follows the options it is given', () => {
    expect(formatDate('2026-11-12', 'fr', { day: 'numeric', month: 'long' })).toBe('12 novembre');
  });

  it.each([['not a date'], ['2026-13-45'], [''], [undefined], [20261112]])('gives nothing for %s', (value) => {
    expect(formatDate(value, 'fr')).toBeUndefined();
  });
});
