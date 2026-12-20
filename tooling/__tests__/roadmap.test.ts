import { describe, expect, it } from 'vitest';

import { formatRoadmap, parseMilestones } from '../roadmap.ts';

describe('tooling/roadmap', () => {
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

    expect(md).toContain(
      '| [Alpha](https://github.com/org/repo/milestone/1) | 6 / 8 (75%) | 2 open | Core features. |',
    );
    expect(md).toContain('| [Beta](https://github.com/org/repo/milestone/2) | 0 / 0 (0%) | 0 open | Ship beta. |');
  });
});
