import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

import * as v from 'valibot';
import { describe, expect, it } from 'vitest';

import { codeqlRules } from '../codeql.ts';

/** Where the workflow puts CodeQL's results: one SARIF file per language, and the rule of each open alert. */
const folder = process.env['CODEQL_RESULTS'] ?? 'codeql-results';

const files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith('.sarif'));
const read = (path: string): unknown => JSON.parse(readFileSync(join(folder, path), 'utf8'));
const rules = codeqlRules(files.map(read), v.parse(v.array(v.string()), read('alerts.json')));

describe('CodeQL', () => {
  it('ran its rules on the code and on the workflows @allure.label.tag:codeql', () => {
    expect(rules.filter(({ id }) => id.startsWith('js/')).length).toBeGreaterThan(50);
    expect(rules.filter(({ id }) => id.startsWith('actions/')).length).toBeGreaterThan(5);
  });

  it.each(rules)('$id: $description @allure.label.severity:critical @allure.label.tag:codeql', ({ alerts }) => {
    expect(alerts, "alerts, detailed in the repository's Security tab").toBe(0);
  });
});
