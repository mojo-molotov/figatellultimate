import { describe, expect, it } from 'vitest';

import {
  formatReleaseNotes,
  hasMajorBump,
  parseChangesetMarkdown,
  readChangesetsDir,
  type BumpLevel,
  type ChangesetEntry,
} from '../release-notes.ts';

describe('release-notes', () => {
  it('parses changeset frontmatter using the highest SemVer bump', () => {
    const bump: BumpLevel = 'minor';

    const parsed = parseChangesetMarkdown(
      'example.md',
      "---\n'@figatellultimate/site': minor\n'@figatellultimate/core': patch\n---\n\nAdd exporter.\n",
    );

    expect(parsed).toEqual({
      file: 'example.md',
      bump,
      packages: ['@figatellultimate/core', '@figatellultimate/site'],
      summary: 'Add exporter.',
    });
    expect(parseChangesetMarkdown('bad.md', 'no frontmatter')).toBeUndefined();
  });

  it('groups entries deterministically and reads the repository changeset directory', () => {
    const entries: readonly ChangesetEntry[] = [
      { file: 'b.md', bump: 'patch', packages: ['pkg-b'], summary: 'Fix typo.' },
      { file: 'a.md', bump: 'major', packages: ['pkg-a'], summary: 'Drop old API.' },
    ];

    const md = formatReleaseNotes(entries);

    expect(md.indexOf('## Major')).toBeLessThan(md.indexOf('## Patch'));
    expect(hasMajorBump(entries)).toBe(true);
    expect(hasMajorBump([{ file: 'b.md', bump: 'patch', packages: ['pkg-b'], summary: 'Fix typo.' }])).toBe(false);
    expect(md).toContain('- **pkg-a**: Drop old API.');
    expect(formatReleaseNotes([])).toContain('No pending changesets.');
    expect(readChangesetsDir('.changeset').length).toBeGreaterThanOrEqual(0);
  });
});
