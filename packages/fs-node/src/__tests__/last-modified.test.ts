import { execFileSync } from 'node:child_process';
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

    // A file git does not know, and an answer that is no date.
    for (const answer of ['', '\n', 'warning: something\n'])
      expect(
        readGitLastModified('new.md', { cwd: '/repo', run: (args) => (args[0] === 'rev-parse' ? 'false\n' : answer) }),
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

        if (args[1] === '--show-prefix') return 'site/\n';

        return '\u001eh2\u001f2026-12-20T10:00:00Z\u001fh1\0\ncontent/a.mdx\0content/b.mdx\0\u001eh1\u001f2026-11-01T08:00:00Z\u001f\0\ncontent/a.mdx\0content/c.mdx\0';
      },
    });

    expect(batch.shallow).toBe(false);
    expect(batch.root).toBe('/repo');
    expect(batch.prefix).toBe('site/');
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

      const shallowFrom = (file: string) =>
        readGitLastModifiedMap('/repo', {
          run: (args) => {
            if (args[1] === '--is-shallow-repository') return 'true\n';

            if (args[1] === '--show-toplevel') return '/repo\n';

            if (args[1] === '--git-path') return `${join(dir, file)}\n`;

            // Without `--root`, a machine's `log.showRoot=false` would list no file for the boundary.
            if (!args.includes('--root')) return '';

            return [
              '\u001eb0undary\u001f2026-12-21T10:00:00Z\u001f\0\ncontent/a.mdx\0content/b.mdx\0content/e.mdx\0',
              '\u001ec0mmit\u001f2026-12-21T11:00:00Z\u001fp4rent\0\ncontent/a.mdx\0',
              '\u001eo1der\u001f2026-12-20T08:00:00Z\u001fp4rent\0\ncontent/e.mdx\0',
              '\u001er00t\u001f2026-12-01T00:00:00Z\u001f\0\ncontent/d.mdx\0',
            ].join('');
          },
        });

      const shallow = shallowFrom('shallow');

      expect(shallow.shallow).toBe(true);
      expect(shallow.root).toBe('/repo');
      expect(Object.fromEntries(shallow.dates)).toEqual({
        'content/a.mdx': '2026-12-21T11:00:00Z',
        'content/d.mdx': '2026-12-01T00:00:00Z',
      });
      expect([...shallow.truncated]).toEqual(['content/b.mdx', 'content/e.mdx']);

      // Without that file, any commit without parents may be a boundary: a real root's files have no date either.
      const guessed = shallowFrom('missing');

      expect([...guessed.dates.keys()]).toEqual(['content/a.mdx']);
      expect([...guessed.truncated]).toEqual(['content/b.mdx', 'content/e.mdx', 'content/d.mdx']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }

    // On a full clone, a commit without parents is the repository's first: its files are dated by it.
    const first = readGitLastModifiedMap('/repo', {
      run: (args) => {
        if (args[1] === '--is-shallow-repository') return 'false\n';

        if (args[1] === '--show-toplevel') return '/repo\n';

        return '\u001eh1\u001f2026-12-20T08:00:00Z\u001f\0\ncontent/b.mdx\0';
      },
    });

    expect([...first.dates]).toEqual([['content/b.mdx', '2026-12-20T08:00:00Z']]);
    expect(first.truncated.size).toBe(0);

    const none = readGitLastModifiedMap('/nowhere', {
      run: () => {
        throw new Error('not a git repository');
      },
    });

    expect(none).toEqual({ root: undefined, prefix: '', shallow: false, dates: new Map(), truncated: new Set() });
  });

  it('dates every file of a real history: a log past the 1 MiB Node keeps by default, a path git would quote', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fig-long-history-'));
    const quoted = 'clients/Café "Été"/site/content/launch.mdx';
    const paths = Array.from({ length: 6000 }, (_, i) => `${'long-folder-name/'.repeat(11)}${String(i)}.mdx`);

    paths.push(quoted);

    try {
      expect(paths.join('\n').length).toBeGreaterThan(1024 * 1024);
      execFileSync('git', ['init', '--quiet'], { cwd: dir });
      // Imported as one stream: no file written, one process. Git for Windows refuses a path its disk cannot hold, even
      // here where none is written.
      execFileSync('git', ['-c', 'core.protectNTFS=false', 'fast-import', '--quiet'], {
        cwd: dir,
        input: [
          'blob\nmark :1\ndata 1\na\n',
          'commit refs/heads/imported\ncommitter A <a@example.com> 1766311200 +0000\ndata 1\na\n',
          ...paths.map((path) => `M 100644 :1 ${path}\n`),
          '\n',
        ].join(''),
      });
      execFileSync('git', ['symbolic-ref', 'HEAD', 'refs/heads/imported'], { cwd: dir });

      const batch = readGitLastModifiedMap(dir);

      expect(batch.dates.size).toBe(paths.length);

      for (const path of [paths[0] ?? '', quoted]) {
        expect(Date.parse(batch.dates.get(path) ?? ''), path).toBe(1766311200 * 1000);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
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
