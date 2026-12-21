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

        return '\u001eh2\u001f2026-12-20T10:00:00Z\u001fh1\ncontent/a.mdx\ncontent/b.mdx\n\u001eh1\u001f2026-11-01T08:00:00Z\u001f\ncontent/a.mdx\ncontent/c.mdx\n';
      },
    });

    expect(batch.shallow).toBe(false);
    expect(batch.root).toBe('/repo');
    expect(batch.dates.get('content/a.mdx')).toBe('2026-12-20T10:00:00Z');
    expect(batch.dates.get('content/b.mdx')).toBe('2026-12-20T10:00:00Z');
    expect(batch.dates.get('content/c.mdx')).toBe('2026-11-01T08:00:00Z');

    expect(batch.truncated.size).toBe(0);

    // A shallow history starts at the boundary commits git's `shallow` file lists. A file one lists keeps a date only
    // from a later commit, in whatever order the log prints them (a.mdx); b.mdx, touched by no other, and e.mdx, dated
    // only before its boundary (across a merge, the cut side may have changed it since), have none; a real root keeps
    // dating its own (d.mdx).
    const dir = mkdtempSync(join(tmpdir(), 'fig-shallow-'));

    try {
      writeFileSync(join(dir, 'shallow'), 'b0undary\n');

      const shallow = readGitLastModifiedMap('/repo', {
        run: (args) => {
          if (args[1] === '--is-shallow-repository') return 'true\n';

          if (args[1] === '--show-toplevel') return '/repo\n';

          if (args[1] === '--git-path') return `${join(dir, 'shallow')}\n`;

          // Without `--root`, a machine's `log.showRoot=false` would list no file for the boundary.
          if (!args.includes('--root')) return '';

          return [
            '\u001eb0undary\u001f2026-12-21T10:00:00Z\u001f\ncontent/a.mdx\ncontent/b.mdx\ncontent/e.mdx\n',
            '\u001ec0mmit\u001f2026-12-21T11:00:00Z\u001fp4rent\ncontent/a.mdx\n',
            '\u001eo1der\u001f2026-12-20T08:00:00Z\u001fp4rent\ncontent/e.mdx\n',
            '\u001er00t\u001f2026-12-01T00:00:00Z\u001f\ncontent/d.mdx\n',
          ].join('');
        },
      });

      expect(shallow.shallow).toBe(true);
      expect(shallow.root).toBe('/repo');
      expect(Object.fromEntries(shallow.dates)).toEqual({
        'content/a.mdx': '2026-12-21T11:00:00Z',
        'content/d.mdx': '2026-12-01T00:00:00Z',
      });
      expect([...shallow.truncated]).toEqual(['content/b.mdx', 'content/e.mdx']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }

    // On a full clone, a commit without parents is the repository's first: its files are dated by it.
    const first = readGitLastModifiedMap('/repo', {
      run: (args) => {
        if (args[1] === '--is-shallow-repository') return 'false\n';

        if (args[1] === '--show-toplevel') return '/repo\n';

        return '\u001eh1\u001f2026-12-20T08:00:00Z\u001f\ncontent/b.mdx\n';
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
