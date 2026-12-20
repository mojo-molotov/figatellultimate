import { describe, expect, it } from 'vitest';

import { deriveProjectFields, diffProjectFields } from '../project-fields.ts';
import type { DerivedProjectFields, FieldSourceIssue, ProjectFieldChange } from '../project-fields.ts';

describe('deriveProjectFields and diffProjectFields', () => {
  it('derives area, effort, milestone and wave without fabricating missing fields', () => {
    const issue: FieldSourceIssue = {
      number: 42,
      state: 'open',
      labels: ['enhancement', 'area:core', 'effort:S'],
      milestone: 'Site quality and SEO',
    };

    const waves = new Map<number, string>([[42, 'wave-2']]);
    const derived: DerivedProjectFields = deriveProjectFields(issue, waves);

    expect(derived).toEqual({
      area: 'core',
      effort: 'S',
      milestone: 'Site quality and SEO',
      wave: 'wave-2',
    });
    expect(Object.isFrozen(derived)).toBe(true);
    expect(deriveProjectFields({ number: 1, state: 'open', labels: ['bug'] })).toEqual({});
  });

  it('produces minimal idempotent diffs and never touches manual fields like priority', () => {
    const current: Readonly<Record<string, string | undefined>> = {
      area: 'dx',
      effort: 'S',
      priority: 'P1',
      horizon: 'Now',
    };

    const derived: DerivedProjectFields = {
      area: 'core',
      effort: 'S',
      milestone: 'Site quality and SEO',
    };

    const changes: readonly ProjectFieldChange[] = diffProjectFields(current, derived);

    expect(changes).toEqual([
      { field: 'area', from: 'dx', to: 'core' },
      { field: 'milestone', from: undefined, to: 'Site quality and SEO' },
    ]);

    const applied = { ...current, area: 'core', milestone: 'Site quality and SEO' };

    expect(diffProjectFields(applied, derived)).toEqual([]);
  });
});
