import { describe, expect, it } from 'vitest';

import {
  resolveLastModified,
  type LastModifiedCandidates,
  type LastModifiedSource,
  type ResolvedLastModified,
} from '../last-modified.js';

describe('resolveLastModified', () => {
  it('prefers frontmatter over git and filesystem, and git over filesystem', () => {
    const all: LastModifiedCandidates = {
      frontmatter: '2026-10-01',
      git: '2026-11-15',
      filesystem: '2026-12-20',
    };

    const resolved: ResolvedLastModified | undefined = resolveLastModified(all);
    const expectedSource: LastModifiedSource = 'frontmatter';

    expect(resolved).toEqual({ date: '2026-10-01', source: expectedSource });
    expect(Object.isFrozen(resolved)).toBe(true);
    expect(resolveLastModified({ git: '2026-11-15', filesystem: '2026-12-20' })).toEqual({
      date: '2026-11-15',
      source: 'git',
    });
    expect(resolveLastModified({ filesystem: '2026-12-20' })).toEqual({
      date: '2026-12-20',
      source: 'filesystem',
    });
  });

  it('skips blank or unparseable dates and returns undefined when none are valid', () => {
    expect(
      resolveLastModified({
        frontmatter: '   ',
        git: 'not-a-date',
        filesystem: '2026-12-20T12:00:00Z',
      }),
    ).toEqual({ date: '2026-12-20T12:00:00Z', source: 'filesystem' });

    expect(resolveLastModified({ frontmatter: '', git: 'invalid' })).toBeUndefined();
    expect(resolveLastModified({ git: ' 2026-11-15\n' })?.date).toBe('2026-11-15');
  });
});
