/** What SafeDep is asked about a pull request's new packages, and what stops it (`../new-packages.ts`). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { judge, packagesOf, TEST_PACKAGE, verdictsOf, type Ask, type Package, type Verdict } from '../new-packages.ts';

const ROOT = join(import.meta.dirname, '..', '..');

const added: readonly Package[] = [
  { name: 'left', version: '1.0.0' },
  { name: '@scope/right', version: '2.0.0-rc.1' },
];

/** SafeDep with these verdicts, and what it was asked, in order. */
function safedep(verdicts: Readonly<Record<string, Verdict>>, test: Verdict = 'MALICIOUS') {
  const asked: string[] = [];
  const answers = new Map(Object.entries({ ...verdicts, 'safedep-test-pkg@0.1.3': test }));

  const ask: Ask = (packages) => {
    asked.push(...packages.map(({ name }) => name));

    return answers;
  };

  return { ask, asked };
}

describe('packagesOf', () => {
  it('reads the packages of both documents, and nothing of the other sections', () => {
    const lockfile = [
      'importers:',
      '  .:',
      'packages:',
      '',
      '  pnpm@12.18.0:',
      '    resolution: {integrity: sha512-a}',
      'snapshots:',
      '  pnpm@12.18.0: {}',
      '---',
      'packages:',
      '',
      "  '@scope/right@2.0.0-rc.1':",
      '    peerDependencies:',
      '      left: 1.0.0',
      '  fork@https://codeload.github.com/a/b/tar.gz/abc:',
      '    resolution: {tarball: a}',
      'snapshots:',
      "  '@scope/right@2.0.0-rc.1(left@1.0.0)': {}",
    ].join('\n');

    expect(packagesOf(lockfile)).toEqual([
      { name: 'pnpm', version: '12.18.0' },
      { name: '@scope/right', version: '2.0.0-rc.1' },
      { name: 'fork', version: 'https://codeload.github.com/a/b/tar.gz/abc' },
    ]);
    expect(packagesOf(lockfile.replaceAll('\n', '\r\n'))).toHaveLength(3);
  });

  it('reads past comments at the package header and between entries', () => {
    const source = 'packages: # from pnpm\n  left@1.0.0: {}\n# next entry\n  "@scope/right@2.0.0-rc.1": {}\n';

    expect(packagesOf(source)).toEqual(added);
    expect(packagesOf(source.replace(' # from pnpm', ''))).toEqual(added);
    expect(() => packagesOf('packages: [')).toThrow('cannot read');
    expect(() => packagesOf('packages: []')).toThrow('cannot read');
  });

  it('stops at a package it cannot read, rather than leave it out @allure.label.tag:security', () => {
    expect(() => packagesOf('packages:\n\n  ? left@1.0.0\n  : {}\n')).toThrow('cannot read');
  });

  it('reads this repository’s lockfile whole', () => {
    const lockfile = readFileSync(join(ROOT, 'pnpm-lock.yaml'), 'utf8');

    expect(packagesOf(lockfile).length).toBeGreaterThan(1000);
    expect(packagesOf(lockfile).map(({ name }) => name)).toEqual(expect.arrayContaining(['valibot', 'pnpm']));
  });
});

describe('verdictsOf', () => {
  it('reads each verdict, and leaves out a package without one', () => {
    const report = {
      meta: { tool_name: 'vet' },
      packages: [
        { package: { ecosystem: 'Npm', name: 'left', version: '1.0.0' }, malware_info: [{ type: 'SAFE' }] },
        { package: { ecosystem: 'Npm', name: 'bad', version: '1.0.1' }, malware_info: [{ type: 'MALICIOUS' }] },
        { package: { ecosystem: 'Npm', name: 'new', version: '3.0.0' } },
      ],
    };

    expect([...verdictsOf(JSON.stringify(report))]).toEqual([
      ['left@1.0.0', 'SAFE'],
      ['bad@1.0.1', 'MALICIOUS'],
    ]);
    expect([...verdictsOf('{}')]).toEqual([]);
  });
});

describe('judge @allure.label.tag:security', () => {
  it('asks nothing without a new package', () => {
    const { ask, asked } = safedep({});

    expect(judge([], ask).passes).toBe(true);
    expect(asked).toEqual([]);
  });

  it('passes known packages, once the test package, asked last, is recognized', () => {
    const { ask, asked } = safedep({ 'left@1.0.0': 'SAFE', '@scope/right@2.0.0-rc.1': 'SAFE' });

    expect(judge(added, ask)).toEqual({
      passes: true,
      lines: [
        '2 new package(s), 2 known as safe by SafeDep.',
        'SafeDep control safedep-test-pkg@0.1.3 returned MALICIOUS.',
      ],
    });
    expect(asked).toEqual(['left', '@scope/right', TEST_PACKAGE.name]);
  });

  it('refuses a malicious package', () => {
    const { passes, lines } = judge(added, safedep({ 'left@1.0.0': 'MALICIOUS' }).ask);

    expect(passes).toBe(false);
    expect(lines.join('\n')).toContain('::error::Malicious for SafeDep: left@1.0.0.');
  });

  it.each([undefined, 'SAFE'] as const)('refuses a service that says %s of its own test package', (test) => {
    const ask: Ask = (packages) =>
      new Map(packages.flatMap(({ name, version }) => (test ? [[`${name}@${version}`, test] as const] : [])));

    const { passes, lines } = judge(added, ask);

    expect(passes).toBe(false);
    expect(lines.at(-1)).toContain('this scan proves nothing');
  });

  it('names what is only suspicious, unknown, or from elsewhere than the registry', () => {
    const { passes, lines } = judge(
      [...added, { name: 'fork', version: 'https://example.com/a.tgz' }],
      safedep({ 'left@1.0.0': 'SUSPICIOUS' }, 'SUSPICIOUS').ask,
    );

    expect(passes).toBe(true);
    expect(lines).toEqual([
      '3 new package(s), 0 known as safe by SafeDep.',
      expect.stringMatching(/^::warning::Suspicious.*left@1\.0\.0$/),
      '::warning::SafeDep has no verdict on: @scope/right@2.0.0-rc.1',
      expect.stringMatching(/^::warning::From elsewhere.*fork$/),
      'SafeDep control safedep-test-pkg@0.1.3 returned SUSPICIOUS.',
    ]);
  });
});

it('CI compares with the base of the pull request, once the firewall let the packages in @allure.label.tag:security', () => {
  const ci = readFileSync(join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf8');
  const scan = /\n {2}scan:\n([\s\S]*?)\n {2}\w+:\n/.exec(ci)?.[1] ?? '';

  expect(scan).toContain('fetch-depth: 2');
  expect(scan).toContain("if: github.event_name == 'pull_request'\n        run: node tooling/new-packages.ts HEAD^1");
  expect(scan).toContain('sfw pnpm install --frozen-lockfile');
  expect(scan.indexOf('sfw pnpm install')).toBeLessThan(scan.indexOf('tooling/new-packages.ts'));
  expect(readFileSync(join(ROOT, 'tooling/scanners/vet/Dockerfile'), 'utf8')).toMatch(
    /^FROM ghcr\.io\/safedep\/vet:v[\d.]+@sha256:[0-9a-f]{64}$/m,
  );
});
