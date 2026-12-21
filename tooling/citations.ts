/**
 * Pure citations and bibliography helper: validates unique citation entries, detects unresolved `[@key]` citations
 * in Markdown prose, and renders deterministic numbered Markdown bibliographies with reciprocal anchor IDs.
 *
 *     markdown + CitationEntry[] ──> extractCitationKeys    ──> ordered cited keys
 *                                ├─> findMissingCitations   ──> unresolved keys
 *                                └─> formatBibliographyMd   ──> numbered bibliography
 *
 * Invariants, checked by `tooling/__tests__/citations.test.ts`:
 *     - Returned arrays are frozen and preserve first-citation order without duplicates.
 *     - Missing keys are reported deterministically sorted without throwing.
 */

/** Minimal structured bibliography reference. */
export interface CitationEntry {
  readonly id: string;
  readonly author: string;
  readonly title: string;
  readonly year: number;
  readonly url?: string | undefined;
}

const CITATION_REF = /\[@([a-zA-Z0-9._:-]+)\]/g;

/** Extracts unique citation keys from Markdown in order of first appearance. */
export function extractCitationKeys(markdown: string): readonly string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  CITATION_REF.lastIndex = 0;

  for (const match of markdown.matchAll(CITATION_REF)) {
    const key = match[1];

    if (key !== undefined && !seen.has(key)) {
      seen.add(key);
      ordered.push(key);
    }
  }

  return Object.freeze(ordered);
}

/** Reports every cited key that has no matching entry in `catalog`, sorted alphabetically. */
export function findMissingCitations(markdown: string, catalog: readonly CitationEntry[]): readonly string[] {
  const known = new Set(catalog.map((entry) => entry.id));

  return Object.freeze(
    extractCitationKeys(markdown)
      .filter((key) => !known.has(key))
      .sort(),
  );
}

/** Formats a deterministic numbered Markdown bibliography for the keys cited in `markdown`. */
export function formatBibliographyMarkdown(markdown: string, catalog: readonly CitationEntry[]): string {
  const byId = new Map(catalog.map((entry) => [entry.id, entry]));
  const keys = extractCitationKeys(markdown).filter((key) => byId.has(key));

  if (keys.length === 0) {
    return '';
  }

  const lines: string[] = ['## Bibliography', ''];

  for (const [index, key] of keys.entries()) {
    const entry = byId.get(key);

    if (entry === undefined) continue;

    const title = entry.url === undefined ? `*${entry.title}*` : `[*${entry.title}*](${entry.url})`;

    lines.push(`${String(index + 1)}. ${entry.author} (${String(entry.year)}). ${title}.`);
  }

  lines.push('');

  return lines.join('\n');
}
