import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { readGitRenames } from '../renames.js';

let root: string;
let site: string;

// Settings of its own, whatever the machine's: no signing, no global identity needed.
const git = (...args: string[]): void => {
  const identity = ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false'];

  execFileSync('git', [...identity, ...args], { cwd: root, stdio: 'ignore' });
};

const commit = (): void => {
  git('add', '-A');
  git('commit', '-q', '-m', 'change');
};

const rename = (from: string, to: string): void => {
  renameSync(join(site, 'content', from), join(site, 'content', to));
};

const read = () => readGitRenames(site, 'redirects.json', ['content']);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'fig-renames-'));
  // The site is a folder of the repository, as in a monorepo.
  site = join(root, 'apps', 'site');
  mkdirSync(join(site, 'content'), { recursive: true });

  for (const name of ['past', 'twice', 'été à Bastia', 'staged'])
    writeFileSync(join(site, 'content', `${name}.mdx`), `The article "${name}", told at length.\n`.repeat(5));

  git('init', '-q');
  commit();
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('readGitRenames', () => {
  it("gives the renames made since the file joined the repository, each with today's path", () => {
    rename('past.mdx', 'before.mdx');
    commit();
    writeFileSync(join(site, 'redirects.json'), '[]\n');
    commit();
    rename('twice.mdx', 'second.mdx');
    commit();
    rename('second.mdx', 'third.mdx');
    rename('été à Bastia.mdx', 'août à Corte.mdx');
    commit();
    rename('staged.mdx', 'not-committed.mdx');
    git('add', '-A');

    expect([...read()].sort((a, b) => (a.from < b.from ? -1 : 1))).toEqual([
      { from: 'content/second.mdx', to: 'content/third.mdx' },
      { from: 'content/staged.mdx', to: 'content/not-committed.mdx' },
      { from: 'content/twice.mdx', to: 'content/third.mdx' },
      { from: 'content/été à Bastia.mdx', to: 'content/août à Corte.mdx' },
    ]);
  });

  it('forgets a file deleted since, whatever takes its path afterwards', () => {
    writeFileSync(join(site, 'redirects.json'), '[]\n');
    commit();
    rename('past.mdx', 'gone.mdx');
    commit();
    rmSync(join(site, 'content', 'gone.mdx'));
    commit();
    // Another article takes the address of the deleted one: the first never lived there.
    rename('staged.mdx', 'gone.mdx');
    commit();

    expect(read()).toEqual([{ from: 'content/staged.mdx', to: 'content/gone.mdx' }]);
  });

  it.each([
    [
      'reverted',
      () => {
        git('revert', '--no-edit', 'HEAD');
      },
    ],
    [
      'undone before its commit',
      () => {
        git('checkout', 'HEAD~1', '--', 'apps/site/content/gone.mdx');
      },
    ],
  ])('keeps the renames of a file whose deletion is %s', (_, bringBack) => {
    writeFileSync(join(site, 'redirects.json'), '[]\n');
    commit();
    rename('past.mdx', 'gone.mdx');
    commit();
    rmSync(join(site, 'content', 'gone.mdx'));
    commit();
    expect(read()).toEqual([]);
    bringBack();

    expect(read()).toEqual([{ from: 'content/past.mdx', to: 'content/gone.mdx' }]);
  });

  it('keeps the renames of a file that a merge kept, deleted on one side and rewritten on the other', () => {
    writeFileSync(join(site, 'redirects.json'), '[]\n');
    commit();
    rename('past.mdx', 'gone.mdx');
    commit();
    git('branch', 'side');
    rmSync(join(site, 'content', 'gone.mdx'));
    commit();
    git('switch', '-q', 'side');
    writeFileSync(join(site, 'content', 'gone.mdx'), 'Rewritten on the other side.\n');
    commit();
    git('switch', '-q', '-');
    // The conflict leaves the rewritten file in place: keeping it is the resolution.
    expect(() => {
      git('merge', '-q', 'side');
    }).toThrow();
    commit();

    expect(read()).toEqual([{ from: 'content/past.mdx', to: 'content/gone.mdx' }]);
  });

  it("counts from the repository's first commit when it adds the file, whatever the machine's `log.showRoot`", () => {
    rmSync(join(root, '.git'), { recursive: true, force: true });
    writeFileSync(join(site, 'redirects.json'), '[]\n');
    git('init', '-q');
    git('config', 'log.showRoot', 'false');
    commit();
    rename('twice.mdx', 'second.mdx');
    commit();

    expect(read()).toEqual([{ from: 'content/twice.mdx', to: 'content/second.mdx' }]);
  });

  it('gives nothing without git', () => {
    rmSync(join(root, '.git'), { recursive: true, force: true });

    expect(read()).toEqual([]);
  });
});
