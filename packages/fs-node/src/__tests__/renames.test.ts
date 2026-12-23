import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { readGitLastModified, readGitLastModifiedMap } from '../last-modified.js';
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
  git('commit', '-q', '--allow-empty', '-m', 'change');
};

const rename = (from: string, to: string): void => {
  renameSync(join(site, 'content', from), join(site, 'content', to));
};

const article = (name: string): string => `The article "${name}", told at length.\n`.repeat(5);

const write = (name: string, text: string): void => {
  writeFileSync(join(site, 'content', name), text);
};

const remove = (...names: string[]): void => {
  for (const name of names) rmSync(join(site, 'content', name), { force: true });
};

const nameOf = (path: string): string => basename(path, '.mdx');

const read = () => readGitRenames(site, 'redirects.json', ['content']);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'fig-renames-'));
  // The site is a folder of the repository, as in a monorepo.
  site = join(root, 'apps', 'site');
  mkdirSync(join(site, 'content'), { recursive: true });

  for (const name of ['past', 'twice', 'été à Bastia', 'staged']) write(`${name}.mdx`, article(name));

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

  // `log.showSignature` prints the signature's check among the answers, where a date or a commit is read.
  it('reads signed commits the same on a machine that shows their signatures', () => {
    const gpg = join(root, '.git', 'gpg.sh');

    writeFileSync(
      gpg,
      [
        '#!/bin/sh',
        'for arg in "$@"; do',
        '  if [ "$arg" = --verify ]; then echo "gpg: Signature made today" >&2; echo "[GNUPG:] GOODSIG 1 A"; exit 0; fi',
        'done',
        'cat > /dev/null',
        'echo "[GNUPG:] SIG_CREATED " >&2',
        'printf -- "-----BEGIN PGP SIGNATURE-----\\n\\nabc\\n-----END PGP SIGNATURE-----\\n"',
        '',
      ].join('\n'),
    );
    chmodSync(gpg, 0o755);
    git('config', 'gpg.program', gpg.replaceAll('\\', '/'));
    git('config', 'user.signingkey', 'A');
    git('config', 'log.showSignature', 'true');

    const sign = (): void => {
      git('add', '-A');
      git('commit', '-q', '-S', '-m', 'signed');
    };

    writeFileSync(join(site, 'redirects.json'), '[]\n');
    sign();
    rename('past.mdx', 'before.mdx');
    sign();
    rename('twice.mdx', 'second.mdx');
    sign();

    // Precondition: git does print the signature here, on its first line.
    expect(execFileSync('git', ['log', '-1', '--format=%cI'], { cwd: root, encoding: 'utf8' })).toMatch(/^gpg: /);
    expect(read()).toHaveLength(2);
    expect(readGitLastModified('content/second.mdx', { cwd: site })).toMatch(/^\d{4}-/);

    const { dates } = readGitLastModifiedMap(site);

    expect(dates.get('apps/site/content/second.mdx')).toMatch(/^\d{4}-/);
    expect([...dates.keys()].filter((path) => !path.startsWith('apps/'))).toEqual([]);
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

  // What two branches did to one article, already renamed once, and what the merge kept. Git lists both branches' commits
  // one after the other, in either order.
  it.each<{
    readonly on: string;
    readonly main: () => void;
    readonly side: () => void;
    readonly resolved?: () => void;
    readonly after?: () => void;
    readonly expected: Readonly<Record<string, string>>;
  }>([
    {
      on: 'deleted and rewritten, kept',
      main: () => {
        remove('gone.mdx');
      },
      side: () => {
        write('gone.mdx', 'Rewritten on the other side.\n');
      },
      expected: { past: 'gone' },
    },
    {
      on: 'deleted and rewritten, kept, then renamed',
      main: () => {
        remove('gone.mdx');
      },
      side: () => {
        write('gone.mdx', 'Rewritten on the other side.\n');
      },
      after: () => {
        rename('gone.mdx', 'final.mdx');
      },
      expected: { past: 'final', gone: 'final' },
    },
    {
      on: 'deleted and renamed, kept',
      main: () => {
        remove('gone.mdx');
      },
      side: () => {
        rename('gone.mdx', 'final.mdx');
      },
      expected: { past: 'final', gone: 'final' },
    },
    {
      // Renamed away, not deleted: the same words under the old name are another file, which takes no old name. Whether
      // `gone` still needs a redirect, now that a file holds it, is the caller's to say.
      on: 'deleted and renamed, kept, its old name taken by a copy',
      main: () => {
        remove('gone.mdx');
      },
      side: () => {
        rename('gone.mdx', 'final.mdx');
      },
      after: () => {
        write('gone.mdx', article('past'));
      },
      expected: { past: 'final', gone: 'final' },
    },
    {
      on: 'deleted and renamed, left out',
      main: () => {
        remove('gone.mdx');
      },
      side: () => {
        rename('gone.mdx', 'final.mdx');
      },
      resolved: () => {
        remove('final.mdx');
      },
      expected: {},
    },
    {
      on: 'deleted twice, then restored',
      main: () => {
        remove('gone.mdx');
      },
      side: () => {
        remove('gone.mdx');
      },
      after: () => {
        write('gone.mdx', article('past'));
      },
      expected: { past: 'gone' },
    },
    {
      on: 'renamed twice, the name of the main branch kept',
      main: () => {
        rename('gone.mdx', 'main.mdx');
      },
      side: () => {
        rename('gone.mdx', 'side.mdx');
      },
      resolved: () => {
        remove('gone.mdx', 'side.mdx');
      },
      expected: { past: 'main', gone: 'main' },
    },
    {
      on: 'renamed twice, the name of the other branch kept',
      main: () => {
        rename('gone.mdx', 'main.mdx');
      },
      side: () => {
        rename('gone.mdx', 'side.mdx');
      },
      resolved: () => {
        remove('gone.mdx', 'main.mdx');
      },
      expected: { past: 'side', gone: 'side' },
    },
    {
      on: 'renamed to the name the other branch gives to another file, one of them kept',
      main: () => {
        rename('gone.mdx', 'final.mdx');
      },
      side: () => {
        rename('twice.mdx', 'final.mdx');
      },
      resolved: () => {
        write('final.mdx', article('past'));
      },
      expected: { past: 'final', gone: 'final', twice: 'final' },
    },
    {
      on: 'renamed twice, neither name kept',
      main: () => {
        rename('gone.mdx', 'main.mdx');
      },
      side: () => {
        rename('gone.mdx', 'side.mdx');
      },
      resolved: () => {
        remove('main.mdx', 'side.mdx');
        write('gone.mdx', article('past'));
      },
      expected: { past: 'gone' },
    },
  ])('follows a file $on', ({ main, side, resolved, after, expected }) => {
    write('../redirects.json', '[]\n');
    commit();
    rename('past.mdx', 'gone.mdx');
    commit();
    git('branch', 'side');
    main();
    // A change of its own on each side, so that the two commits differ and a merge is needed.
    write('main-only.mdx', 'Written on the main branch.\n');
    commit();
    git('switch', '-q', 'side');
    side();
    write('side-only.mdx', 'Written on the other branch, longer.\n');
    commit();
    git('switch', '-q', '-');

    try {
      git('merge', '-q', '--no-edit', 'side');
    } catch {
      // A conflict: what it left on disk is the resolution, `resolved` aside.
    }

    resolved?.();
    commit();

    if (after !== undefined) {
      after();
      commit();
    }

    expect(Object.fromEntries(read().map(({ from, to }) => [nameOf(from), nameOf(to)]))).toEqual(expected);
  });

  it('takes a file written where another was deleted for a new one, before git knows it', () => {
    write('../redirects.json', '[]\n');
    commit();
    rename('past.mdx', 'gone.mdx');
    commit();
    remove('gone.mdx');
    commit();
    write('gone.mdx', 'Another article at the same address, never added.\n');

    expect(read()).toEqual([]);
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
