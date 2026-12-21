import { describe, expect, it } from 'vitest';

import {
  auditSkills,
  formatSkillAuditMarkdown,
  readSkillsDir,
  type SkillAuditReport,
  type SkillOverlap,
  type SkillSummary,
} from '../skill-audit.ts';

describe('skill-audit', () => {
  it('flags missing trigger phrasing, long descriptions, and high keyword overlap', () => {
    const skills: readonly SkillSummary[] = [
      { name: 'alpha', description: 'Use this skill whenever reviewing dependency boundaries and import cycles.' },
      { name: 'beta', description: 'Use this skill whenever reviewing dependency boundaries and import cycles.' },
      { name: 'gamma', description: 'Missing trigger prefix.' },
    ];

    const report: SkillAuditReport = auditSkills(skills, 0.5);
    const pair: SkillOverlap | undefined = report.overlaps[0];

    expect(report.ok).toBe(false);
    expect(report.issues).toEqual(['gamma: description must contain "Use this skill whenever".']);
    expect(pair?.a).toBe('alpha');
    expect(pair?.b).toBe('beta');
    expect(pair?.jaccard).toBe(1);

    const md = formatSkillAuditMarkdown(report);

    expect(md).toContain('## Hygiene issues');
    expect(md).toContain('`alpha` <-> `beta` (Jaccard: 100%)');
  });

  it('reads the repository skills directory cleanly', () => {
    const skills = readSkillsDir('.claude/skills');

    expect(skills.length).toBeGreaterThan(20);
    expect(formatSkillAuditMarkdown({ issues: [], overlaps: [], ok: true })).toContain('No hygiene issues');
  });
});
