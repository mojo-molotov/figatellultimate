import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { parseContentDate } from '../dates.js';

const pad = (value: number, length = 2): string => String(value).padStart(length, '0');

describe('parseContentDate', () => {
  it('reads back every day of the calendar as written, alone or with a time and a zone', () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date('1900-01-01T00:00:00Z'), max: new Date('2199-12-31T23:59:00Z'), noInvalidDate: true }),
        fc.constantFrom('', ' ', 'T'),
        fc.constantFrom('', 'Z', '+02:00'),
        (moment, separator, zone) => {
          const day = `${pad(moment.getUTCFullYear(), 4)}-${pad(moment.getUTCMonth() + 1)}-${pad(moment.getUTCDate())}`;
          const time = `${pad(moment.getUTCHours())}:${pad(moment.getUTCMinutes())}`;
          const written = separator === '' ? day : `${day}${separator}${time}${zone}`;
          const read = parseContentDate(written);
          const offset = zone === '+02:00' ? 2 * 3_600_000 : 0;
          const expected = separator === '' ? Date.parse(`${day}T00:00Z`) : Date.parse(`${day}T${time}Z`) - offset;

          expect(read?.getTime()).toBe(expected);
        },
      ),
    );
  });

  it.each([
    '2026-02-31',
    '2026-02-29 10:00',
    '2025-04-31T00:00Z',
    '2026-13-01',
    '2026-00-10',
    '2026-01-01T24:00',
    '2026-01-01T24:30',
    '2026-01-01 10:60',
    '2026-01-01T10:59:60',
    '26-01-01',
    '2026/01/01',
    'yesterday',
    '',
  ])('reads %j as no date', (written) => {
    expect(parseContentDate(written)).toBeUndefined();
  });

  it('reads a leap day as the day it is', () => {
    expect(parseContentDate('2024-02-29')?.toISOString()).toBe('2024-02-29T00:00:00.000Z');
  });

  it('reads the last second of a day', () => {
    expect(parseContentDate('2026-01-01 23:59:59')?.toISOString()).toBe('2026-01-01T23:59:59.000Z');
  });
});
