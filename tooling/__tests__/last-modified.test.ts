import { describe, expect, it } from 'vitest';

import { readGitLastModified, resolveLastModified } from '../last-modified.ts';
import type {
  GitLastModifiedOptions,
  LastModifiedCandidates,
  LastModifiedSource,
  ResolvedLastModified,
} from '../last-modified.ts';

describe('resolveLastModified', () => {
  it('prefers frontmatter over git and filesystem, and git over filesystem', () => {
    const all: LastModifiedCandidates = {
      frontmatter: '2026-10-01',
      git: '2026-11-15',
      filesystem: '2026-12-20',
    };

    const fromFrontmatter: ResolvedLastModified | undefined = resolveLastModified(all);
    const expectedSource: LastModifiedSource = 'frontmatter';

    expect(fromFrontmatter).toEqual({ date: '2026-10-01', source: expectedSource });
    expect(Object.isFrozen(fromFrontmatter)).toBe(true);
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
  });
});

describe('readGitLastModified', () => {
  it('returns the commit ISO date for full clones and skips shallow clones or errors', () => {
    const fullOptions: GitLastModifiedOptions = {
      cwd: '/repo',
      run: (args) => (args[0] === 'rev-parse' ? 'false\n' : '2026-12-20T10:00:00+01:00\n'),
    };

    expect(readGitLastModified('README.md', fullOptions)).toBe('2026-12-20T10:00:00+01:00');

    expect(
      readGitLastModified('README.md', {
        cwd: '/repo',
        run: (args) => (args[0] === 'rev-parse' ? 'true\n' : '2026-12-20T10:00:00+01:00\n'),
      }),
    ).toBeUndefined();

    expect(
      readGitLastModified('missing.md', {
        cwd: '/repo',
        run: () => {
          throw new Error('git failed');
        },
      }),
    ).toBeUndefined();
  });
});
