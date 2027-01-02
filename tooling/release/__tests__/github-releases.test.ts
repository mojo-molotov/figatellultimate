import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { describe, expect, it, onTestFinished } from 'vitest';

import {
  changelogEntryOf,
  indexSboms,
  parsePublishedPackages,
  publishGitHubReleases,
  type GhResult,
  type GhRunner,
} from '../github-releases.mts';

interface RecordedCall {
  readonly args: readonly string[];
  readonly input: string | undefined;
}

async function createFixture(): Promise<{ readonly packagesDir: string; readonly sbomDir: string }> {
  const root = new FileSystem(join(tmpdir(), randomUUID()));

  onTestFinished(() => root.cleanup());

  await root.create('packages/core/package.json', JSON.stringify({ name: '@figatellultimate/core', version: '0.2.0' }));
  await root.create(
    'packages/core/CHANGELOG.md',
    [
      '# @figatellultimate/core',
      '',
      '## 0.2.0',
      '',
      '### Minor Changes',
      '',
      '- Adds immutable release support.',
      '',
      '```md',
      '## Not a version heading',
      '```',
      '',
      'Still part of 0.2.0.',
      '',
      '## 0.1.0',
      '',
      '### Minor Changes',
      '',
      '- First release.',
      '',
    ].join('\n'),
  );
  await root.create(
    'sbom/figatellultimate__core.cdx.json',
    JSON.stringify({
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      version: 1,
      metadata: { component: { name: '@figatellultimate/core', version: '0.2.0' } },
      components: [],
    }),
  );

  await root.create(
    'packages/cli/package.json',
    JSON.stringify({ name: '@figatellultimate/cli', version: '0.2.0-next.1' }),
  );
  await root.create(
    'packages/cli/CHANGELOG.md',
    '# @figatellultimate/cli\r\n\r\n## 0.2.0-next.1\r\n\r\n### Patch Changes\r\n\r\n- Prerelease fix.\r\n',
  );
  await root.create(
    'sbom/figatellultimate__cli.cdx.json',
    JSON.stringify({
      bomFormat: 'CycloneDX',
      specVersion: '1.5',
      version: 1,
      metadata: { component: { name: '@figatellultimate/cli', version: '0.2.0-next.1' } },
      components: [],
    }),
  );

  return {
    packagesDir: join(root.basePath, 'packages'),
    sbomDir: join(root.basePath, 'sbom'),
  };
}

describe('parsePublishedPackages', () => {
  it('parses valid published-packages JSON and rejects malformed payloads', () => {
    expect(parsePublishedPackages('[{"name":"@figatellultimate/core","version":"0.2.0"}]')).toEqual([
      { name: '@figatellultimate/core', version: '0.2.0' },
    ]);

    expect(() => parsePublishedPackages('{bad json')).toThrow(SyntaxError);
    expect(() => parsePublishedPackages('{}')).toThrow(TypeError);
    expect(() => parsePublishedPackages('[{"name":"","version":"1.0.0"}]')).toThrow(TypeError);
    expect(() => parsePublishedPackages('[{"name":"pkg","version":""}]')).toThrow(TypeError);
  });
});

describe('changelogEntryOf', () => {
  it('extracts exact version sections across LF/CRLF and ignores headings inside fenced code blocks', () => {
    const changelog = [
      '# pkg',
      '',
      '## 1.0.0-next.1',
      '',
      '- Prerelease.',
      '',
      '## 1.0.0',
      '',
      '### Major Changes',
      '',
      '- Ships stable API.',
      '',
      '~~~md',
      '## 0.9.0',
      '~~~',
      '',
      'Trailing note.',
      '',
      '## 0.9.0',
      '',
      '- Old release.',
    ].join('\r\n');

    expect(changelogEntryOf(changelog, '1.0.0')).toBe(
      ['### Major Changes', '', '- Ships stable API.', '', '~~~md', '## 0.9.0', '~~~', '', 'Trailing note.'].join('\n'),
    );
    expect(changelogEntryOf(changelog, '1.0.0-next.1')).toBe('- Prerelease.');
    expect(changelogEntryOf(changelog, '2.0.0')).toBeUndefined();
  });
});

describe('indexSboms', () => {
  it('rejects duplicate or invalid CycloneDX SBOMs', async () => {
    const root = new FileSystem(join(tmpdir(), randomUUID()));

    onTestFinished(() => root.cleanup());

    await root.create(
      'dup/a.cdx.json',
      JSON.stringify({ bomFormat: 'CycloneDX', metadata: { component: { name: 'pkg', version: '1.0.0' } } }),
    );
    await root.create(
      'dup/b.cdx.json',
      JSON.stringify({ bomFormat: 'CycloneDX', metadata: { component: { name: 'pkg', version: '1.0.0' } } }),
    );
    await root.create('bad/invalid.cdx.json', JSON.stringify({ bomFormat: 'SPDX' }));

    expect(() => indexSboms(join(root.basePath, 'dup'))).toThrow(/Duplicate CycloneDX SBOM/);
    expect(() => indexSboms(join(root.basePath, 'bad'))).toThrow(/Invalid CycloneDX SBOM/);
  });
});

describe('publishGitHubReleases', () => {
  it('creates missing releases with SBOM attached and prerelease flag when applicable', async () => {
    const { packagesDir, sbomDir } = await createFixture();
    const calls: RecordedCall[] = [];

    const runGh: GhRunner = (args, input): GhResult => {
      calls.push({ args, input });

      if (args[1] === 'view') {
        return { status: 1, stdout: '', stderr: 'release not found\n' };
      }

      return { status: 0, stdout: 'https://github.com/mojo-molotov/figatellultimate/releases/tag/ok\n', stderr: '' };
    };

    const outcomes = publishGitHubReleases({
      sbomDir,
      packagesDir,
      publishedPackages: [
        { name: '@figatellultimate/core', version: '0.2.0' },
        { name: '@figatellultimate/cli', version: '0.2.0-next.1' },
      ],
      runGh,
    });

    expect(outcomes).toEqual([
      { tag: '@figatellultimate/core@0.2.0', action: 'created' },
      { tag: '@figatellultimate/cli@0.2.0-next.1', action: 'created' },
    ]);

    expect(calls[1]).toEqual({
      args: [
        'release',
        'create',
        '--verify-tag',
        '--title',
        '@figatellultimate/core@0.2.0',
        '--notes-file',
        '-',
        '--',
        '@figatellultimate/core@0.2.0',
        join(sbomDir, 'figatellultimate__core.cdx.json'),
      ],
      input: [
        '### Minor Changes',
        '',
        '- Adds immutable release support.',
        '',
        '```md',
        '## Not a version heading',
        '```',
        '',
        'Still part of 0.2.0.',
      ].join('\n'),
    });

    expect(calls[3]).toEqual({
      args: [
        'release',
        'create',
        '--verify-tag',
        '--title',
        '@figatellultimate/cli@0.2.0-next.1',
        '--notes-file',
        '-',
        '--prerelease',
        '--',
        '@figatellultimate/cli@0.2.0-next.1',
        join(sbomDir, 'figatellultimate__cli.cdx.json'),
      ],
      input: '### Patch Changes\n\n- Prerelease fix.',
    });
  });

  it('recovers leftover draft releases by uploading the SBOM before publishing', async () => {
    const { packagesDir, sbomDir } = await createFixture();
    const calls: RecordedCall[] = [];

    const runGh: GhRunner = (args, input): GhResult => {
      calls.push({ args, input });

      if (args[1] === 'view') {
        return { status: 0, stdout: JSON.stringify({ isDraft: true, assets: [] }), stderr: '' };
      }

      return { status: 0, stdout: '', stderr: '' };
    };

    const outcomes = publishGitHubReleases({
      sbomDir,
      packagesDir,
      publishedPackages: [{ name: '@figatellultimate/core', version: '0.2.0' }],
      runGh,
    });

    expect(outcomes).toEqual([{ tag: '@figatellultimate/core@0.2.0', action: 'published-draft' }]);
    expect(calls.map((call) => call.args)).toEqual([
      ['release', 'view', '--json', 'isDraft,assets', '--', '@figatellultimate/core@0.2.0'],
      [
        'release',
        'upload',
        '--clobber',
        '--',
        '@figatellultimate/core@0.2.0',
        join(sbomDir, 'figatellultimate__core.cdx.json'),
      ],
      [
        'release',
        'edit',
        '--title',
        '@figatellultimate/core@0.2.0',
        '--notes-file',
        '-',
        '--draft=false',
        '--',
        '@figatellultimate/core@0.2.0',
      ],
    ]);
  });

  it('skips already-published releases with the SBOM attached and fails if the SBOM is missing', async () => {
    const { packagesDir, sbomDir } = await createFixture();
    const calls: RecordedCall[] = [];

    const withSbom: GhRunner = (args, input): GhResult => {
      calls.push({ args, input });

      return {
        status: 0,
        stdout: JSON.stringify({ isDraft: false, assets: [{ name: 'figatellultimate__core.cdx.json' }] }),
        stderr: '',
      };
    };

    expect(
      publishGitHubReleases({
        sbomDir,
        packagesDir,
        publishedPackages: [{ name: '@figatellultimate/core', version: '0.2.0' }],
        runGh: withSbom,
      }),
    ).toEqual([{ tag: '@figatellultimate/core@0.2.0', action: 'skipped-published' }]);
    expect(calls).toHaveLength(1);

    const withoutSbom: GhRunner = (): GhResult => ({
      status: 0,
      stdout: JSON.stringify({ isDraft: false, assets: [] }),
      stderr: '',
    });

    expect(() =>
      publishGitHubReleases({
        sbomDir,
        packagesDir,
        publishedPackages: [{ name: '@figatellultimate/core', version: '0.2.0' }],
        runGh: withoutSbom,
      }),
    ).toThrow(/already published without figatellultimate__core\.cdx\.json/);
  });

  it('surfaces non-404 gh release view errors and fails fast before touching GitHub on missing inputs', async () => {
    const { packagesDir, sbomDir } = await createFixture();
    const calls: RecordedCall[] = [];

    const authFailure: GhRunner = (args, input): GhResult => {
      calls.push({ args, input });

      return { status: 1, stdout: '', stderr: 'HTTP 401: Bad credentials\n' };
    };

    expect(() =>
      publishGitHubReleases({
        sbomDir,
        packagesDir,
        publishedPackages: [{ name: '@figatellultimate/core', version: '0.2.0' }],
        runGh: authFailure,
      }),
    ).toThrow(/HTTP 401: Bad credentials/);
    expect(calls).toHaveLength(1);

    const neverCalled: GhRunner = () => {
      throw new Error('gh should not be invoked when preflight validation fails');
    };

    expect(() =>
      publishGitHubReleases({
        sbomDir,
        packagesDir,
        publishedPackages: [
          { name: '@figatellultimate/core', version: '0.2.0' },
          { name: '@figatellultimate/core', version: '9.9.9' },
        ],
        runGh: neverCalled,
      }),
    ).toThrow(/Could not find changelog entry "## 9\.9\.9"/);
  });
});
