/**
 * Pure skill overlap and hygiene auditor: inspects skill frontmatter names and descriptions to flag missing trigger
 * phrasing, overly long descriptions, and pairs with high keyword Jaccard overlap.
 *
 *     SkillSummary[] ──> auditSkills ──> frozen SkillAuditReport (issues, overlaps)
 *                                    └─> formatSkillAuditMarkdown
 *
 * Invariants, checked by `tooling/__tests__/skill-audit.test.ts`:
 *     - Identical descriptions produce Jaccard overlap `1` and appear in `overlaps`.
 *     - Returned report and arrays are frozen and inputs are never mutated.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Minimal skill metadata inspected by `auditSkills`. */
export interface SkillSummary {
  readonly name: string;
  readonly description: string;
}

/** Pair of skills with high description keyword overlap. */
export interface SkillOverlap {
  readonly a: string;
  readonly b: string;
  readonly jaccard: number;
}

/** Frozen report returned by `auditSkills`. */
export interface SkillAuditReport {
  readonly issues: readonly string[];
  readonly overlaps: readonly SkillOverlap[];
  readonly ok: boolean;
}

const STOP_WORDS = new Set([
  'use',
  'this',
  'skill',
  'whenever',
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'into',
  'when',
  'your',
  'about',
  'before',
  'after',
]);

function keywordsOf(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));

  return new Set(words);
}

function jaccardOf(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;

  let shared = 0;

  for (const token of a) {
    if (b.has(token)) shared += 1;
  }

  return shared / (a.size + b.size - shared);
}

/** Audits skill summaries for frontmatter hygiene and description keyword overlap. */
export function auditSkills(skills: readonly SkillSummary[], overlapThreshold = 0.5): SkillAuditReport {
  const issues: string[] = [];
  const overlaps: SkillOverlap[] = [];
  const keywordSets = skills.map((skill) => ({ name: skill.name, words: keywordsOf(skill.description) }));

  for (const skill of skills) {
    if (!skill.description.includes('Use this skill whenever')) {
      issues.push(`${skill.name}: description must contain "Use this skill whenever".`);
    }

    if (skill.description.length > 1024) {
      issues.push(`${skill.name}: description exceeds 1024 characters.`);
    }
  }

  for (let i = 0; i < keywordSets.length; i += 1) {
    const left = keywordSets[i];

    if (left === undefined) continue;

    for (let j = i + 1; j < keywordSets.length; j += 1) {
      const right = keywordSets[j];

      if (right === undefined) continue;

      const jaccard = jaccardOf(left.words, right.words);

      if (jaccard >= overlapThreshold) {
        overlaps.push(Object.freeze({ a: left.name, b: right.name, jaccard }));
      }
    }
  }

  overlaps.sort((x, y) => y.jaccard - x.jaccard || x.a.localeCompare(y.a) || x.b.localeCompare(y.b));

  return Object.freeze({
    issues: Object.freeze(issues),
    overlaps: Object.freeze(overlaps),
    ok: issues.length === 0 && overlaps.length === 0,
  });
}

/** Reads `name` and `description` frontmatter from every `SKILL.md` under `skillsDir`. */
export function readSkillsDir(skillsDir = '.claude/skills'): readonly SkillSummary[] {
  const root = resolve(skillsDir);

  const dirs = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const out: SkillSummary[] = [];

  for (const dir of dirs) {
    let raw: string;

    try {
      raw = readFileSync(join(root, dir.name, 'SKILL.md'), 'utf8');
    } catch {
      continue;
    }

    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1] ?? '';
    const name = /^name:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim() ?? dir.name;
    const description = /^description:\s*(.+)$/m.exec(frontmatter)?.[1]?.trim() ?? '';

    out.push(Object.freeze({ name, description }));
  }

  return Object.freeze(out);
}

/** Formats a `SkillAuditReport` as concise Markdown. */
export function formatSkillAuditMarkdown(report: SkillAuditReport): string {
  const lines: string[] = ['# Skill audit', ''];

  if (report.ok) {
    lines.push('No hygiene issues or high-overlap skill pairs detected.', '');

    return lines.join('\n');
  }

  if (report.issues.length > 0) {
    lines.push('## Hygiene issues', '');
    lines.push(report.issues.map((issue) => `- ${issue}`).join('\n'), '');
  }

  if (report.overlaps.length > 0) {
    lines.push('## Potential overlaps', '');

    for (const pair of report.overlaps) {
      lines.push(`- \`${pair.a}\` <-> \`${pair.b}\` (Jaccard: ${(pair.jaccard * 100).toFixed(0)}%)`);
    }

    lines.push('');
  }

  return lines.join('\n');
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = auditSkills(readSkillsDir());

  process.stdout.write(formatSkillAuditMarkdown(report));
}
