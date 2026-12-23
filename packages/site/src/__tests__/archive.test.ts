import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { archiveOf, groupArchiveItems, splitArchiveBatches } from '../index.js';

interface Post {
  readonly title: string;
  readonly date?: string;
}

describe('archiveOf', () => {
  it('groups by year, the years and their entries newest first, a new year’s eve kept in its year', () => {
    const posts: Post[] = [
      { title: 'March', date: '2026-03-02' },
      { title: 'Eve', date: '2025-12-31 23:30' },
      { title: 'November', date: '2026-11-04' },
      { title: 'Spring', date: '2025-04-01' },
    ];

    expect(archiveOf(posts, (post) => post.date)).toEqual([
      { year: 2026, entries: [posts[2], posts[0]] },
      { year: 2025, entries: [posts[1], posts[3]] },
    ]);
  });

  it('places every dated entry once, in its year; undated ones left out; equal dates in their given order', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            title: fc.string(),
            date: fc.option(
              fc
                .date({ min: new Date('2000-01-01'), max: new Date('2030-12-31'), noInvalidDate: true })
                .map((day) => day.toISOString().slice(0, 10)),
              { nil: undefined },
            ),
          }),
        ),
        (posts) => {
          const archive = archiveOf(posts, (post) => post.date);

          const placed = archive.flatMap(({ year, entries }) =>
            entries.map((entry) => ({ entry, year, date: entry.date ?? '' })),
          );

          expect([...placed.map(({ entry }) => entry)].sort((a, b) => posts.indexOf(a) - posts.indexOf(b))).toEqual(
            posts.filter((post) => post.date !== undefined),
          );

          for (const { year, date } of placed) expect(date.startsWith(String(year))).toBe(true);

          for (const [index, { date, entry }] of placed.entries()) {
            const next = placed[index + 1];

            if (next === undefined) continue;

            expect(date >= next.date).toBe(true);

            if (date === next.date) expect(posts.indexOf(entry)).toBeLessThan(posts.indexOf(next.entry));
          }
        },
      ),
    );
  });

  it('is frozen', () => {
    const archive = archiveOf([{ title: 'One', date: '2026-01-01' }], (post) => post.date);

    expect(Object.isFrozen(archive)).toBe(true);
    expect(Object.isFrozen(archive[0])).toBe(true);
    expect(Object.isFrozen(archive[0]?.entries)).toBe(true);
  });

  it('splits into fixed-size batches and regroups consecutive years without duplicating headings', () => {
    const years = archiveOf(
      [
        { url: '/a', title: 'A', date: '2026-11-04' },
        { url: '/b', title: 'B', date: '2026-06-10' },
        { url: '/c', title: 'C', date: '2026-01-02' },
        { url: '/d', title: 'D', date: '2025-12-15' },
      ],
      (entry) => entry.date,
    );

    const batches = splitArchiveBatches(years, 2, 'en');

    expect(batches).toHaveLength(2);
    expect(batches[0]?.map((item) => item.url)).toEqual(['/a', '/b']);
    expect(batches[1]?.map((item) => item.url)).toEqual(['/c', '/d']);
    expect(batches[0]?.[0]?.formattedDate).toBe('November 4');
    // Merging batches 0 and 1 keeps 2026 as one group instead of splitting it across two 2026 headings.
    expect(
      groupArchiveItems([...(batches[0] ?? []), ...(batches[1] ?? [])]).map((g) => [g.year, g.entries.length]),
    ).toEqual([
      [2026, 3],
      [2025, 1],
    ]);
    expect(splitArchiveBatches(years, 1, 'en')).toHaveLength(4);
    expect(() => splitArchiveBatches(years, 0, 'en')).toThrow(RangeError);
  });
});
