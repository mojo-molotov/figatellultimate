/**
 * Missing-translation report CLI (`pnpm translations:report`): compares flattened message catalogs across locales
 * using `findMissingTranslations`, supporting warning mode (exit 0) or `--strict` CI gating (exit 1).
 *
 *     locale catalogs ──> flattenMessageKeys ──> findMissingTranslations ──> Markdown | JSON report
 *
 * Key design decisions:
 *     - Reuses `findMissingTranslations` from `tooling/missing-translations.ts` so CLI, CI and future Studio views
 *       share one implementation.
 *     - Default mode prints a warning report with exit code `0`; `--strict` exits `1` when any translation is missing.
 *     - JSON catalogs only: the messages of a figatellultimate site are modules, compared by `figatellultimate check`.
 *
 * Invariants, checked by `translations-report.test.ts`:
 *     - Nested objects flatten deterministically into dot-separated leaf keys.
 *     - Identical locale catalogs yield zero missing-translation findings.
 *     - Fewer than two catalogs are an error, never a report that all is well.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  findMissingTranslations,
  type LocalizedEntryRef,
  type MissingTranslationFinding,
} from './missing-translations.ts';

/** Flattens a nested JSON-like message object into sorted dot-separated leaf keys. */
export function flattenMessageKeys(record: Readonly<Record<string, unknown>>, prefix = ''): readonly string[] {
  const keys: string[] = [];

  for (const [name, value] of Object.entries(record)) {
    const key = prefix === '' ? name : `${prefix}.${name}`;

    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- narrowed non-null plain object check
      keys.push(...flattenMessageKeys(value as Readonly<Record<string, unknown>>, key));
    } else {
      keys.push(key);
    }
  }

  return keys.sort();
}

/** Compares multiple locale message catalogs and returns missing-translation findings. */
export function auditMessageCatalogs(
  catalogs: Readonly<Record<string, Readonly<Record<string, unknown>>>>,
): readonly MissingTranslationFinding[] {
  const locales = Object.keys(catalogs).sort();
  const entries: LocalizedEntryRef[] = [];

  for (const locale of locales) {
    const catalog = catalogs[locale] ?? {};

    for (const key of flattenMessageKeys(catalog)) {
      entries.push({ key, locale });
    }
  }

  return findMissingTranslations(entries, locales);
}

/** Formats missing-translation findings as concise Markdown. */
export function formatTranslationsMarkdown(findings: readonly MissingTranslationFinding[]): string {
  const lines: string[] = ['# Missing translations report', ''];

  if (findings.length === 0) {
    lines.push('All message keys are present in every declared locale.', '');

    return lines.join('\n');
  }

  for (const finding of findings) {
    lines.push(`- \`${finding.key}\`: missing ${finding.missingLocales.join(', ')}`);
  }

  lines.push('');

  return lines.join('\n');
}

function loadJsonCatalogs(dir: string): Record<string, Readonly<Record<string, unknown>>> {
  const catalogs: Record<string, Readonly<Record<string, unknown>>> = {};

  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.json')) continue;

    const locale = basename(name, '.json');
    const parsed: unknown = JSON.parse(readFileSync(join(dir, name), 'utf8'));

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new TypeError(`Expected ${join(dir, name)} to contain a JSON object catalog.`);
    }

    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- validated JSON object boundary
    catalogs[locale] = parsed as Readonly<Record<string, unknown>>;
  }

  return catalogs;
}

function main(): void {
  const { values } = parseArgs({
    options: {
      dir: { type: 'string' },
      format: { type: 'string', default: 'markdown' },
      strict: { type: 'boolean', default: false },
    },
  });

  if (values.dir === undefined || values.dir.trim() === '') {
    process.stderr.write('Usage: pnpm translations:report --dir <catalogs-dir> [--format markdown|json] [--strict]\n');
    process.exitCode = 1;

    return;
  }

  if (values.format !== 'markdown' && values.format !== 'json') {
    process.stderr.write(`Unknown format "${values.format}": markdown or json.\n`);
    process.exitCode = 1;

    return;
  }

  const catalogs = loadJsonCatalogs(values.dir);
  const found = Object.keys(catalogs).length;

  if (found < 2) {
    process.stderr.write(
      `${String(found)} JSON catalog in ${values.dir}: nothing to compare. ` +
        'Messages written as modules (fr.ts) are compared by `figatellultimate check`.\n',
    );
    process.exitCode = 1;

    return;
  }

  const findings = auditMessageCatalogs(catalogs);

  const rendered =
    values.format === 'json' ? `${JSON.stringify(findings, null, 2)}\n` : formatTranslationsMarkdown(findings);

  process.stdout.write(rendered);

  if (values.strict && findings.length > 0) {
    process.exitCode = 1;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
