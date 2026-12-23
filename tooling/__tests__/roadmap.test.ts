import { describe, expect, it } from 'vitest';

import { roadmapCompletion } from '../dashboards/roadmap.ts';
import { formatRoadmap, parseMilestones, progressBar } from '../roadmap.ts';

describe('tooling/roadmap', () => {
  it('renders bounded Unicode progress bars', () => {
    expect(progressBar(0, 0)).toBe('░░░░░░░░░░');
    expect(progressBar(3, 4)).toBe('████████░░');
    expect(progressBar(10, 5)).toBe('██████████');
  });

  it.each([
    [399, 1, 99, '█████████░'],
    [1, 399, 1, '█░░░░░░░░░'],
    [400, 0, 100, '██████████'],
    [0, 400, 0, '░░░░░░░░░░'],
  ])(
    'shows %i closed and %i open as %i %%: 100 only when none is left, 0 only when none is done',
    (closed, open, pct, bar) => {
      const md = formatRoadmap([
        { number: 1, title: 'Alpha', description: 'Core.', openIssues: open, closedIssues: closed, url: '' },
      ]);

      expect(md).toContain(`| Alpha | Core. | \`${bar}\` ${String(closed)} / 400 (${String(pct)}%) |`);
      expect(md).toContain(`\`${bar}\` **${String(closed)} / 400 (${String(pct)}%)**`);
      expect(roadmapCompletion(md)).toBe(pct);
    },
  );

  it('parses GitHub milestone payloads, sorts by number, and handles zero-issue milestones', () => {
    const milestones = parseMilestones([
      {
        number: 2,
        title: 'Beta',
        description: 'Ship\nbeta.',
        open_issues: 0,
        closed_issues: 0,
        html_url: 'https://github.com/org/repo/milestone/2',
      },
      {
        number: 1,
        title: 'Alpha',
        description: 'Core features.',
        open_issues: 2,
        closed_issues: 6,
        html_url: 'https://github.com/org/repo/milestone/1',
      },
    ]);

    expect(milestones.map((m) => m.number)).toEqual([1, 2]);

    const md = formatRoadmap(milestones);

    expect(md).toContain('| Milestone | Summary | Progress | Remaining |');
    expect(md).toContain(
      '| [Alpha](https://github.com/org/repo/milestone/1) | Core features. | `████████░░` 6 / 8 (75%) | 2 open |',
    );
    expect(md).toContain(
      '| [Beta](https://github.com/org/repo/milestone/2) | Ship beta. | `░░░░░░░░░░` 0 / 0 (0%) | 0 open |',
    );
    expect(md).toContain('| **Total** | Overall roadmap progress. | `████████░░` **6 / 8 (75%)** | **2 open** |');
  });
});
