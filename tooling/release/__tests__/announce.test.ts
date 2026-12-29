import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { FileSystem } from '@japa/file-system';
import { expect, it, onTestFinished } from 'vitest';

import { announcementOf, releaseTrailers } from '../announce.mts';

const released = (name: string, version: string, ...sections: readonly string[]) => ({
  name: `@figatellultimate/${name}`,
  version,
  changelog: `# ${name}\n\n## ${version}\n\n${sections.join('\n\n')}\n\n## 0.0.9\n\n### Patch Changes\n\n- 1234567: An old change.\n`,
});

const list = (level: string, ...changes: readonly string[]): string =>
  `### ${level} Changes\n\n${changes.map((change) => `- abcdef1: ${change}`).join('\n')}`;

it('announces a release once: its breaking changes first, a shared change told once, nothing of dependencies', () => {
  const shared = 'Reads the redirects.\n\n  A second paragraph, for the changelog.';

  const { title, body } = announcementOf(
    [
      released(
        'core',
        '1.0.0',
        list('Minor', shared),
        '### Patch Changes\n\n- Updated dependencies [abcdef1]\n  - x@1.0.0',
      ),
      released('cli', '1.0.0', list('Major', 'Removes `old()`.'), list('Minor', shared)),
    ],
    true,
  );

  expect(title).toBe('figatellultimate 1.0.0');
  expect(body.split('\n').filter((line) => line.startsWith('- '))).toEqual([
    '- **Breaking:** Removes `old()`.',
    '- Reads the redirects.',
  ]);
  expect(body).toContain('2 packages are out on npm.');
  expect(body).not.toMatch(/second paragraph|old change|Updated dependencies/);
});

it('stays short, yet never leaves out a breaking change', () => {
  const many = (word: string): string[] => Array.from({ length: 7 }, (_, index) => `${word} ${String(index)}.`);

  const { title, body } = announcementOf(
    [
      released('core', '2.0.0', list('Major', ...many('Removal')), list('Patch', ...many('Fix'))),
      ...['cli', 'ui', 'toc', 'site'].map((name) => released(name, '1.0.1')),
    ],
    false,
  );

  expect(title).toBe('New versions: core 2.0.0, cli 1.0.1, ui 1.0.1 and 2 more');
  expect(body.match(/^- \*\*Breaking:/gm)).toHaveLength(7);
  expect(body.match(/^- Fix/gm)).toHaveLength(5);
  expect(body).toContain('And 2 more in the [releases]');
});

it('leaves out no minor change before 1.0.0, where one can break', () => {
  const changes = Array.from({ length: 7 }, (_, index) => `Change ${String(index)}.`);
  const { body } = announcementOf([released('ui', '0.2.0', list('Minor', ...changes), list('Patch', 'A fix.'))], false);

  expect(body.match(/^- \*\*Check before updating:\*\* Change/gm)).toHaveLength(7);
  expect(body).toContain('- A fix.');

  // Shared with a package past 1.0.0, told first and after enough changes to be left out.
  const shared = announcementOf(
    [
      released('core', '1.1.0', list('Minor', ...changes, 'Shared.')),
      released('ui', '0.3.0', list('Minor', 'Shared.')),
    ],
    false,
  );

  expect(shared.body).toContain('- **Check before updating:** Shared.');
  expect(shared.body.match(/Shared\./g)).toHaveLength(1);
});

it('names the packages when some are left out: their number can come back for others', () => {
  const titles = ['cli', 'core'].map((name) => announcementOf([released(name, '0.1.1')], false).title);

  expect(titles).toEqual(['New version: cli 0.1.1', 'New version: core 0.1.1']);
});

it('stops a change before a list or a block of code, which one line would garble', () => {
  const { body } = announcementOf(
    [released('cli', '0.1.1', list('Patch', 'Adds two options:\n  - `a`: one', 'Reads it.\n  ```ts\n  a();\n  ```'))],
    false,
  );

  expect(body.split('\n').filter((line) => line.startsWith('- '))).toEqual(['- Adds two options.', '- Reads it.']);
});

it.each([
  ['', ''],
  ['Reviewed-by: @Ada', 'Thanks to @Ada.'],
  ['Suggested-by: @Ada\nReported-by: @Ben\nReviewed-by: @ada', 'Thanks to @Ada, @Ben.'],
  ['Reviewed-by: @Mojo-Molotov\nReported-by: @helper[bot]\nOther: @user', ''],
  ['Reported-by: @invalid/team\nSuggested-by: @user extra text', ''],
])('credits only distinct external contributors from %j', (trailers, thanks) => {
  const packages = [released('core', '1.0.0')];
  const plain = announcementOf(packages, true);

  expect(plain.body).not.toContain('Thanks to');
  expect(announcementOf(packages, true, trailers)).toEqual({
    title: plain.title,
    body: [plain.body, thanks].filter(Boolean).join('\n\n'),
  });
});

it('collects trailers after the previous package tag, including the current release commit', async () => {
  const project = new FileSystem(join(tmpdir(), randomUUID()));

  onTestFinished(() => project.cleanup());
  await project.create('readme', '');

  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: project.basePath });

  git('init', '-q');
  git('commit', '--allow-empty', '-qm', 'First\n\nReported-by: @Past');
  expect(releaseTrailers(project.basePath)).toBe('Reported-by: @Past');
  git('tag', '@figatellultimate/core@1.0.0');
  git('commit', '--allow-empty', '-qm', 'Fix\n\nRefs #123\nReviewed-by: @Ada');
  git('tag', 'unrelated');
  git('commit', '--allow-empty', '-qm', 'Release\n\nSuggested-by: @Ben\nCloses #124');
  git('tag', 'create-figatellultimate@2.0.0');

  expect(releaseTrailers(project.basePath).split(/\r?\n/).filter(Boolean)).toEqual(
    expect.arrayContaining(['Suggested-by: @Ben', 'Reviewed-by: @Ada']),
  );
  expect(announcementOf([released('core', '2.0.0')], true, releaseTrailers(project.basePath)).body).toContain(
    'Thanks to @Ben, @Ada.',
  );
  expect(releaseTrailers(project.basePath)).not.toContain('@Past');
});

it.each([' ', '\n\n  '])('thanks a reviewer once across a changeset and trailer with separator %j', (separator) => {
  const change = `Fixes pagination.${separator}Thanks to @Ada for the review.`;

  const { body } = announcementOf(
    [released('core', '1.0.0', list('Patch', change))],
    true,
    'Reviewed-by: @ada\nReported-by: @Ben',
  );

  expect(body).toContain('Fixes pagination.');
  expect(body.match(/@ada/gi)).toHaveLength(1);
  expect(body).toContain('@Ben');
});
