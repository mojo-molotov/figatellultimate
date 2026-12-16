import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

import { describe, expect, it } from 'vitest';

import { codeqlRules } from '../codeql.ts';

/** Where the workflow puts CodeQL's results, one SARIF file per language. */
const folder = process.env['CODEQL_RESULTS'] ?? 'codeql-results';

const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith('.sarif'));
const rules = codeqlRules(files.map((path): unknown => JSON.parse(readFileSync(join(folder, path), 'utf8'))));

describe('CodeQL', () => {
  it('ran its rules on the code and on the workflows', () => {
    expect(rules.filter(({ id }) => id.startsWith('js/')).length).toBeGreaterThan(50);
    expect(rules.filter(({ id }) => id.startsWith('actions/')).length).toBeGreaterThan(5);
  });

  it.each(rules)('$id: $description @allure.label.severity:critical', ({ alerts }) => {
    expect(alerts, "alerts, detailed in the repository's Security tab").toBe(0);
  });
});
