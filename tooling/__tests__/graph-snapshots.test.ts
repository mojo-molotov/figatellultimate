import { execFileSync } from 'node:child_process';
import { mkdirSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect, it } from 'vitest';

it('publishes the latest graph and retains distinct runs in publication order', () => {
  const root = mkdtempSync(join(tmpdir(), 'graphs-'));
  const dir = join(root, 'site', 'arch-graphs');
  const files = join(dir, 'files');
  const source = join(root, 'input');
  const md = join(root, 'report.md');

  try {
    mkdirSync(source);
    writeFileSync(md, '# Graphs');

    const publish = (run: string, sha: string): void => {
      writeFileSync(join(source, 'graphs.json'), JSON.stringify({ sha }));
      execFileSync(
        process.execPath,
        [
          'tooling/reports-index.ts',
          'page',
          '--family',
          'arch-graphs',
          '--markdown',
          md,
          '--dir',
          dir,
          '--assets',
          source,
          '--keep',
          '1',
        ],
        {
          env: {
            ...process.env,
            GITHUB_RUN_NUMBER: run,
            GITHUB_RUN_ID: run,
            GITHUB_REPOSITORY: 'owner/repo',
            GITHUB_SHA: sha,
            GRAPH_SNAPSHOT_LIMIT: '2',
          },
        },
      );
    };

    publish('9', 'first');
    publish('10', 'second');
    publish('9', 'replacement');
    publish('11', 'latest');
    expect(existsSync(join(dir, 'index.html'))).toBe(true);
    expect(readFileSync(join(files, 'graphs.json'), 'utf8')).toBe('{"sha":"latest"}');
    expect(readFileSync(join(files, 'graph-9.json'), 'utf8')).toBe('{"sha":"replacement"}');
    expect(existsSync(join(files, 'graph-10.json'))).toBe(false);
    const date: unknown = expect.any(String);
    const url: unknown = expect.stringContaining('/runs/11');

    expect(JSON.parse(readFileSync(join(files, 'graph-history.json'), 'utf8'))).toEqual([
      expect.objectContaining({
        number: '11',
        sha: 'latest',
        published: date,
        url: url,
      }),
      expect.objectContaining({ number: '9', sha: 'replacement' }),
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
