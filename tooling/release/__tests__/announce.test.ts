import { expect, it } from 'vitest';

import { announcementOf } from '../announce.mts';

const released = (name: string, version: string, ...sections: readonly string[]) => ({
  name: `@figatellultimate/${name}`,
  version,
  changelog: `# ${name}\n\n## ${version}\n\n${sections.join('\n\n')}\n\n## 0.0.9\n\n### Patch Changes\n\n- 1234567: An old change.\n`,
});

const list = (level: string, ...changes: readonly string[]): string =>
  `### ${level} Changes\n\n${changes.map((change) => `- abcdef1: ${change}`).join('\n')}`;

it('announces a release once: its breaking changes first, a shared change told once, nothing of dependencies', () => {
  const shared = 'Reads the redirects.\n\n  A second paragraph, for the changelog.';

  const { title, body } = announcementOf([
    released(
      'core',
      '1.0.0',
      list('Minor', shared),
      '### Patch Changes\n\n- Updated dependencies [abcdef1]\n  - x@1.0.0',
    ),
    released('cli', '1.0.0', list('Major', 'Removes `old()`.'), list('Minor', shared)),
  ]);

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

  const { title, body } = announcementOf([
    released('core', '2.0.0', list('Major', ...many('Removal')), list('Patch', ...many('Fix'))),
    ...['cli', 'ui', 'toc', 'site'].map((name) => released(name, '1.0.1')),
  ]);

  expect(title).toBe('New versions: core 2.0.0, cli 1.0.1, ui 1.0.1 and 2 more');
  expect(body.match(/^- \*\*Breaking:/gm)).toHaveLength(7);
  expect(body.match(/^- Fix/gm)).toHaveLength(5);
  expect(body).toContain('And 2 more in the [releases]');
});
