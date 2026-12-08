/**
 * A content date: how a frontmatter date is read, the same everywhere (the build's checks, the site's metadata, an
 * app's sort), so that a date is either a real moment or none.
 *
 * Key design decisions:
 *     - Two shapes: a day (`2026-11-04`) or a date and time (`2019-08-14 21:00`, ISO with or without seconds and a
 *       time zone). A date and time without a time zone is read as UTC, so that the output never depends on the
 *       machine.
 *     - The calendar checked on the date as written: `2026-02-31`, which `Date` would roll over to the 3rd of March,
 *       is no date. Rejected: `Date.parse` alone, which takes it, and reads a date without a time zone as local time.
 *
 * Invariants, checked by `dates.test.ts`:
 *     - Every day of the calendar reads back as written, with or without a time and a zone.
 *     - A day past its month's end, a month past 12 or an hour past 23 is no date.
 */

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|[+-]\d{2}:?\d{2})?$/i;

/**
 * A frontmatter date as a `Date`.
 *
 * @param value - `2026-11-04`, or a date and time (`2019-08-14 21:00`, ISO with or without a time zone).
 * @returns The date, a date and time without a time zone read as UTC; `undefined` when it is not a real date.
 *
 * @example
 * parseContentDate('2019-08-14 21:00')?.toISOString(); // '2019-08-14T21:00:00.000Z'
 * parseContentDate('2026-02-31'); // undefined
 */
export function parseContentDate(value: string): Date | undefined {
  const match = DATE_ONLY.exec(value) ?? DATE_TIME.exec(value);

  if (match === null) return undefined;

  const [, year = '', month = '', day = '', hour = '00', minute = '00', second = '00', fraction, zone = 'Z'] = match;

  if (Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) return undefined;

  // The day as written, on the calendar: a day past its month's end rolls over, and is caught here.
  const calendar = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

  if (
    calendar.getUTCFullYear() !== Number(year) ||
    calendar.getUTCMonth() !== Number(month) - 1 ||
    calendar.getUTCDate() !== Number(day)
  )
    return undefined;

  const fractional = fraction === undefined ? '' : `.${fraction}`;
  const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}${fractional}${zone}`);

  return Number.isNaN(date.getTime()) ? undefined : date;
}
