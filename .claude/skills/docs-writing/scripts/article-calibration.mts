/**
 * Pure article calibration validator and Markdown brief formatter: checks that an article plan records target
 * language, tone, reading level and preferred terminology consistently before drafting starts.
 *
 *     ArticleCalibration ──> validateArticleCalibration ──> frozen CalibrationValidation
 *                        └─> formatCalibrationBrief     ──> Markdown brief
 *
 * Invariants, checked by `tooling/__tests__/article-calibration.test.ts`:
 *     - Blank language/tone/readingLevel or conflicting preferred/banned terms are reported without throwing.
 *     - Returned validation results are frozen and inputs are never mutated.
 */

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/** Target editorial calibration recorded on an article plan. */
export interface ArticleCalibration {
  readonly language: string;
  readonly tone: string;
  readonly readingLevel: string;
  readonly preferredTerms: Readonly<Record<string, readonly string[]>>;
}

/** Frozen validation report returned by `validateArticleCalibration`. */
export interface CalibrationValidation {
  readonly issues: readonly string[];
  readonly ok: boolean;
}

/** Validates completeness and non-contradiction of an `ArticleCalibration` spec. */
export function validateArticleCalibration(calibration: ArticleCalibration): CalibrationValidation {
  const issues: string[] = [];

  if (calibration.language.trim() === '') issues.push('Field "language" must not be empty.');

  if (calibration.tone.trim() === '') issues.push('Field "tone" must not be empty.');

  if (calibration.readingLevel.trim() === '') issues.push('Field "readingLevel" must not be empty.');

  for (const [preferred, avoid] of Object.entries(calibration.preferredTerms)) {
    const normalizedPreferred = preferred.trim().toLowerCase();

    if (normalizedPreferred === '') {
      issues.push('Preferred terminology key must not be empty.');
      continue;
    }

    for (const term of avoid) {
      if (term.trim().toLowerCase() === normalizedPreferred) {
        issues.push(`Preferred term "${preferred}" must not also be listed as avoided.`);
      }
    }
  }

  return Object.freeze({
    issues: Object.freeze(issues),
    ok: issues.length === 0,
  });
}

/** Formats an `ArticleCalibration` spec as a concise Markdown editorial brief. */
export function formatCalibrationBrief(calibration: ArticleCalibration): string {
  const lines: string[] = [
    '# Article calibration',
    '',
    `- **Language:** ${calibration.language}`,
    `- **Tone:** ${calibration.tone}`,
    `- **Reading level:** ${calibration.readingLevel}`,
  ];

  const entries = Object.entries(calibration.preferredTerms);

  if (entries.length > 0) {
    lines.push('', '## Terminology', '');

    for (const [preferred, avoid] of entries) {
      lines.push(
        avoid.length > 0 ? `- Prefer **${preferred}** (avoid: ${avoid.join(', ')})` : `- Prefer **${preferred}**`,
      );
    }
  }

  lines.push('');

  return lines.join('\n');
}

/** Finding emitted when drafted prose contains a term listed as avoided in the calibration spec. */
export interface AvoidedTermFinding {
  readonly line: number;
  readonly avoided: string;
  readonly preferred: string;
}

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Scans article prose for avoided terminology and returns sorted line-level replacement hints. */
export function findAvoidedTerms(text: string, calibration: ArticleCalibration): readonly AvoidedTermFinding[] {
  const findings: AvoidedTermFinding[] = [];
  const lines = text.split(/\r?\n/);

  const rules = Object.entries(calibration.preferredTerms).flatMap(([preferred, avoid]) =>
    avoid
      .map((term) => term.trim())
      .filter((term) => term !== '')
      .map((term) => ({ preferred, avoided: term, pattern: new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i') })),
  );

  for (const [index, line] of lines.entries()) {
    for (const rule of rules) {
      if (rule.pattern.test(line)) {
        findings.push(Object.freeze({ line: index + 1, avoided: rule.avoided, preferred: rule.preferred }));
      }
    }
  }

  return Object.freeze(findings);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Parses and validates a JSON `ArticleCalibration` spec without type assertions. */
export function parseArticleCalibration(raw: unknown): ArticleCalibration {
  if (!isRecord(raw)) throw new TypeError('Expected article calibration spec to be a JSON object.');

  const language = raw['language'];
  const tone = raw['tone'];
  const readingLevel = raw['readingLevel'];
  const termsRaw = raw['preferredTerms'] ?? {};

  if (typeof language !== 'string' || typeof tone !== 'string' || typeof readingLevel !== 'string') {
    throw new TypeError('Expected string "language", "tone", and "readingLevel" fields.');
  }

  if (!isRecord(termsRaw)) {
    throw new TypeError('Expected "preferredTerms" to be a JSON object.');
  }

  const preferredTerms: Record<string, readonly string[]> = {};

  for (const [key, value] of Object.entries(termsRaw)) {
    if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
      throw new TypeError(`Expected preferredTerms["${key}"] to be an array of strings.`);
    }

    preferredTerms[key] = Object.freeze(value.filter((item): item is string => typeof item === 'string'));
  }

  return Object.freeze({ language, tone, readingLevel, preferredTerms: Object.freeze(preferredTerms) });
}

function main(): void {
  const { values } = parseArgs({
    options: {
      spec: { type: 'string' },
      draft: { type: 'string' },
    },
  });

  if (values.spec === undefined || values.spec.trim() === '') {
    process.stderr.write(
      'Usage: node .claude/skills/docs-writing/scripts/article-calibration.mts --spec <calibration.json> [--draft <file>]\n',
    );
    process.exitCode = 1;

    return;
  }

  const calibration = parseArticleCalibration(JSON.parse(readFileSync(values.spec, 'utf8')));
  const validation = validateArticleCalibration(calibration);
  const avoided = values.draft === undefined ? [] : findAvoidedTerms(readFileSync(values.draft, 'utf8'), calibration);

  if (validation.ok && avoided.length === 0) {
    process.stdout.write(`${formatCalibrationBrief(calibration)}\n`);

    return;
  }

  for (const issue of validation.issues) {
    process.stdout.write(`- ${issue}\n`);
  }

  for (const finding of avoided) {
    process.stdout.write(`- line ${String(finding.line)}: avoid "${finding.avoided}", prefer "${finding.preferred}"\n`);
  }

  process.exitCode = 1;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
