import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { readFilesystemLastModified, readGitLastModified, readGitLastModifiedMap } from '../last-modified.js';

describe('readGitLastModified', () => {
  it('returns the commit ISO date for full clones and skips shallow clones or errors', () => {
    expect(
      readGitLastModified('README.md', {
        cwd: '/repo',
        run: (args) => (args[0] === 'rev-parse' ? 'false\n' : '2026-12-20T10:00:00+01:00\n'),
      }),
    ).toBe('2026-12-20T10:00:00+01:00');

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

describe('readGitLastModifiedMap', () => {
  it('keeps the newest commit date per file in a single log pass and handles shallow clones', () => {
    const batch = readGitLastModifiedMap('/repo', {
      run: (args) => {
        if (args[1] === '--is-shallow-repository') return 'false\n';

        if (args[1] === '--show-toplevel') return '/repo\n';

        return '\u001e2026-12-20T10:00:00Z\ncontent/a.mdx\ncontent/b.mdx\n\u001e2026-11-01T08:00:00Z\ncontent/a.mdx\ncontent/c.mdx\n';
      },
    });

    expect(batch.shallow).toBe(false);
    expect(batch.root).toBe('/repo');
    expect(batch.dates.get('content/a.mdx')).toBe('2026-12-20T10:00:00Z');
    expect(batch.dates.get('content/b.mdx')).toBe('2026-12-20T10:00:00Z');
    expect(batch.dates.get('content/c.mdx')).toBe('2026-11-01T08:00:00Z');

    expect(batch.truncated.size).toBe(0);

    // A shallow history starts at a commit shown without parents: what it lists has no known date; what changed
    // after it keeps its own.
    const shallow = readGitLastModifiedMap('/repo', {
      run: (args) => {
        if (args[1] === '--is-shallow-repository') return 'true\n';

        if (args[1] === '--show-toplevel') return '/repo\n';

        return '\u001e2026-12-21T09:00:00Z\u001fabc123\ncontent/a.mdx\n\u001e2026-12-20T08:00:00Z\u001f\ncontent/a.mdx\ncontent/b.mdx\n';
      },
    });

    expect(shallow.shallow).toBe(true);
    expect(shallow.root).toBe('/repo');
    expect([...shallow.dates]).toEqual([['content/a.mdx', '2026-12-21T09:00:00Z']]);
    expect([...shallow.truncated]).toEqual(['content/b.mdx']);

    // On a full clone, a commit without parents is the repository's first: its files are dated by it.
    const first = readGitLastModifiedMap('/repo', {
      run: (args) => {
        if (args[1] === '--is-shallow-repository') return 'false\n';

        if (args[1] === '--show-toplevel') return '/repo\n';

        return '\u001e2026-12-20T08:00:00Z\u001f\ncontent/b.mdx\n';
      },
    });

    expect([...first.dates]).toEqual([['content/b.mdx', '2026-12-20T08:00:00Z']]);
    expect(first.truncated.size).toBe(0);

    const none = readGitLastModifiedMap('/nowhere', {
      run: () => {
        throw new Error('not a git repository');
      },
    });

    expect(none).toEqual({ root: undefined, shallow: false, dates: new Map(), truncated: new Set() });
  });
});

describe('readFilesystemLastModified', () => {
  it('returns an ISO-8601 mtime string for existing files and undefined for missing files', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fig-lastmod-'));

    try {
      const file = join(dir, 'sample.mdx');

      writeFileSync(file, 'hello');
      const mtime = readFilesystemLastModified(file);

      expect(mtime).toBeDefined();
      expect(Number.isNaN(Date.parse(mtime ?? ''))).toBe(false);
      expect(readFilesystemLastModified(join(dir, 'missing.mdx'))).toBeUndefined();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
