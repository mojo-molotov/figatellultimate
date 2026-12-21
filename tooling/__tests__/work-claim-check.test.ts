import { describe, expect, it } from 'vitest';

import {
  detectWorkCollisions,
  type WorkClaim,
  type WorkCollision,
  type WorkCollisionReport,
} from '../work-claim-check.ts';

describe('work-claim-check', () => {
  it('passes when no active claim overlaps issues or file paths', () => {
    const active: readonly WorkClaim[] = [
      { id: 'pr-10', owner: 'alice', issues: [42], files: ['packages/core/src/index.ts'] },
    ];

    const report: WorkCollisionReport = detectWorkCollisions({ issues: [99], files: ['tooling/example.ts'] }, active);

    expect(report.ok).toBe(true);
    expect(report.collisions).toEqual([]);
  });

  it('detects shared issues and normalized overlapping file paths', () => {
    const active: readonly WorkClaim[] = [
      { id: 'pr-20', owner: 'bob', issues: [15], files: ['./CLAUDE.md', 'docs/a.md'] },
      { id: 'pr-12', owner: 'agent-2', issues: [7], files: ['tooling\\foo.ts'] },
    ];

    const report: WorkCollisionReport = detectWorkCollisions(
      { issues: [15], files: ['CLAUDE.md', 'tooling/foo.ts'] },
      active,
    );

    const first: WorkCollision | undefined = report.collisions[0];
    const second: WorkCollision | undefined = report.collisions[1];

    expect(report.ok).toBe(false);
    expect(first?.claimId).toBe('pr-12');
    expect(first?.sharedFiles).toEqual(['tooling/foo.ts']);
    expect(second?.claimId).toBe('pr-20');
    expect(second?.sharedIssues).toEqual([15]);
    expect(second?.sharedFiles).toEqual(['CLAUDE.md']);
  });
});
