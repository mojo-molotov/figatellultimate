import { describe, expect, it } from 'vitest';

import {
  extractCitationKeys,
  findMissingCitations,
  formatBibliographyMarkdown,
  type CitationEntry,
} from '../citations.ts';

describe('citations', () => {
  const catalog: readonly CitationEntry[] = [
    { id: 'smith2025', author: 'Smith, J.', title: 'Static Sites', year: 2025, url: 'https://example.com/smith' },
    { id: 'dupont2026', author: 'Dupont, A.', title: 'Typographie web', year: 2026 },
  ];

  it('extracts unique citation keys in order of first appearance', () => {
    const md = 'See [@dupont2026], then [@smith2025], and again [@dupont2026].';

    expect(extractCitationKeys(md)).toEqual(['dupont2026', 'smith2025']);
  });

  it('reports unresolved citations and renders deterministic bibliography Markdown', () => {
    const md = 'Claim [@smith2025], [@missing-b], [@dupont2026], [@missing-a].';

    expect(findMissingCitations(md, catalog)).toEqual(['missing-a', 'missing-b']);

    const bib = formatBibliographyMarkdown(md, catalog);

    expect(bib).toContain('1. Smith, J. (2025). [*Static Sites*](https://example.com/smith).');
    expect(bib).toContain('2. Dupont, A. (2026). *Typographie web*.');
    expect(formatBibliographyMarkdown('No citations here.', catalog)).toBe('');
  });
});
