/**
 * Deterministic changeset reader and Markdown release-notes builder: parses `.changeset/*.md` entries and groups
 * summaries by highest SemVer bump (`major`, `minor`, `patch`) without external dependencies.
 *
 *     .changeset/*.md ──> parseChangesetMarkdown ──> ChangesetEntry
 *                     └─> formatReleaseNotes     ──> grouped Markdown release notes
 *
 * Invariants, checked by `tooling/__tests__/release-notes.test.ts`:
 *     - Entries with identical content produce byte-identical Markdown sorted by summary.
 *     - Empty or frontmatter-less markdown returns `undefined` instead of throwing.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** SemVer bump level declared inside a changeset frontmatter block. */
export type BumpLevel = 'major' | 'minor' | 'patch';

/** Parsed changeset entry. */
export interface ChangesetEntry {
  readonly file: string;
  readonly bump: BumpLevel;
  readonly packages: readonly string[];
  readonly summary: string;
}

const BUMP_RANK: Readonly<Record<BumpLevel, number>> = { patch: 1, minor: 2, major: 3 };

/** Parses one changeset markdown file into a `ChangesetEntry`, or `undefined` if it has no frontmatter. */
export function parseChangesetMarkdown(file: string, content: string): ChangesetEntry | undefined {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(content.trim());

  if (match === null) return undefined;

  const frontmatter = match[1] ?? '';
  const summary = (match[2] ?? '').trim();
  const packages: string[] = [];
  let highest: BumpLevel = 'patch';

  for (const line of frontmatter.split(/\r?\n/)) {
    const entry = /^['"]?([^'":]+)['"]?\s*:\s*(major|minor|patch)\s*$/.exec(line.trim());

    if (entry === null) continue;

    const pkg = entry[1]?.trim() ?? '';
    const bump = entry[2];

    if (pkg !== '') packages.push(pkg);

    if (bump === 'major' || bump === 'minor' || bump === 'patch') {
      if (BUMP_RANK[bump] > BUMP_RANK[highest]) highest = bump;
    }
  }

  if (packages.length === 0 || summary === '') return undefined;

  packages.sort();

  return Object.freeze({ file, bump: highest, packages: Object.freeze(packages), summary });
}

/** Reads every pending `.changeset/*.md` file (excluding `README.md`) sorted by filename. */
export function readChangesetsDir(dir = '.changeset'): readonly ChangesetEntry[] {
  const root = resolve(dir);

  const files = readdirSync(root)
    .filter((name) => name.endsWith('.md') && name !== 'README.md')
    .sort();

  const entries: ChangesetEntry[] = [];

  for (const file of files) {
    const parsed = parseChangesetMarkdown(file, readFileSync(join(root, file), 'utf8'));

    if (parsed !== undefined) entries.push(parsed);
  }

  return Object.freeze(entries);
}

/** Formats parsed changeset entries as grouped Markdown release notes. */
export function formatReleaseNotes(entries: readonly ChangesetEntry[]): string {
  const lines: string[] = ['# Release notes preview', ''];

  if (entries.length === 0) {
    lines.push('No pending changesets.', '');

    return lines.join('\n');
  }

  const levels: readonly BumpLevel[] = ['major', 'minor', 'patch'];

  for (const level of levels) {
    const group = entries.filter((entry) => entry.bump === level).sort((a, b) => a.summary.localeCompare(b.summary));

    if (group.length === 0) continue;

    lines.push(`## ${level.charAt(0).toUpperCase()}${level.slice(1)}`, '');

    for (const entry of group) {
      lines.push(`- **${entry.packages.join(', ')}**: ${entry.summary}`);
    }

    lines.push('');
  }

  return lines.join('\n');
}

/** Checks whether any pending changeset declares a breaking `major` bump. */
export function hasMajorBump(entries: readonly ChangesetEntry[]): boolean {
  return entries.some((entry) => entry.bump === 'major');
}

function main(): void {
  const { values } = parseArgs({
    options: {
      dir: { type: 'string', default: '.changeset' },
      format: { type: 'string', default: 'markdown' },
    },
  });

  const entries = readChangesetsDir(values.dir);

  const rendered =
    values.format === 'json'
      ? `${JSON.stringify({ entries, hasMajor: hasMajorBump(entries) }, null, 2)}\n`
      : formatReleaseNotes(entries);

  process.stdout.write(rendered);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
