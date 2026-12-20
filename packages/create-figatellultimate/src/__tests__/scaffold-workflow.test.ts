/**
 * The weekly Scaffolding workflow (`.github/workflows/scaffold.yml`) keeps its promise: its combinations of answers,
 * read as `npm create figatellultimate` reads them, cover every feature of the catalog, every theme, palette and
 * notation, a locale without interface texts of its own, and each supported package manager at least once (pairwise rather than every
 * product).
 * A brick added to the catalog without a combination that builds it fails here, not in a user's project.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { catalog, PALETTES, readSelection, THEMES } from '@figatellultimate/scaffold';
import { describe, expect, it } from 'vitest';

import { parseCreateArgs } from '../args.js';
import { PACKAGE_MANAGERS } from '../install.js';
import { gather } from '../questions.js';

const WORKFLOW = join(import.meta.dirname, '..', '..', '..', '..', '.github', 'workflows', 'scaffold.yml');

/** The locales the scaffolder has interface texts for (`catalog/texts.ts`); any other borrows English's. */
const OWN_TEXTS = ['fr', 'en'];

interface Combination {
  readonly name: string;
  readonly create: string;
  readonly add: string;
  /** The package manager it installs with; npm by default. */
  readonly manager: string;
}

/** The matrix's `include` entries, each value on one line (YAML's folded `>-` joined with spaces). */
function combinations(yaml: string): Combination[] {
  const lines = yaml.slice(yaml.indexOf('include:'), yaml.indexOf('\n    env:')).split('\n');
  const entries: Record<string, string>[] = [];
  let entry: Record<string, string> = {};
  let key = '';

  for (const line of lines) {
    const field = /^\s+(?:- )?(name|create|add|manager):\s*(.*)$/.exec(line);

    if (field !== null) {
      const [, name = '', value = ''] = field;

      if (line.trimStart().startsWith('- ')) {
        entry = {};
        entries.push(entry);
      }

      key = name;
      entry[key] = value === '>-' ? '' : value;
    } else if (line.trim() !== '' && !line.trimStart().startsWith('#')) {
      entry[key] = `${entry[key] ?? ''} ${line.trim()}`.trim();
    }
  }

  return entries.map((entry) => ({
    name: entry['name'] ?? '',
    create: entry['create'] ?? '',
    add: entry['add'] ?? '',
    manager: entry['manager'] ?? 'npm',
  }));
}

/** What a combination builds: the selection `npm create` makes of its flags, then what `add` adds to it. */
async function built({ create, add }: Combination) {
  const parsed = parseCreateArgs(['site', ...create.split(/\s+/), '--yes']);

  if (parsed.kind !== 'create') throw new Error(`The flags "${create}" are not an answer: ${parsed.kind}.`);

  const gathered = await gather(parsed.args, undefined, '/');

  if (gathered.kind !== 'answers') throw new Error(`The flags "${create}" gather no answers: ${gathered.kind}.`);

  const selection = readSelection(catalog, gathered.input);

  if (!selection.ok) throw new Error(`The flags "${create}" make no selection: ${JSON.stringify(selection.errors)}.`);

  const [first = '', ...rest] = add.split(/\s+/);
  const added = first === 'locale' ? { features: [], locales: rest } : { features: [first, ...rest], locales: [] };

  return {
    features: [...selection.value.features, ...added.features],
    locales: [...selection.value.locales, ...added.locales],
    theme: selection.value.theme,
    palette: selection.value.palette,
    notation: selection.value.notation,
  };
}

describe('the Scaffolding workflow', () => {
  const workflow = readFileSync(WORKFLOW, 'utf8');
  const matrix = combinations(workflow);

  it('reads its combinations, each with its answers and what it adds', () => {
    // Precondition: the matrix was found, so the coverage below cannot pass on nothing.
    expect(matrix.length).toBeGreaterThan(1);
    expect(matrix.every(({ name, create, add }) => name !== '' && create !== '' && add !== '')).toBe(true);
  });

  it('installs with every package manager accepted by the CLI @allure.label.severity:blocker', () => {
    expect([...new Set(matrix.map(({ manager }) => manager))].sort()).toEqual([...PACKAGE_MANAGERS].sort());
  });

  it('points each installer at the local registry', () => {
    const registries = (variable: string): string[] =>
      [...workflow.matchAll(new RegExp(`^ +${variable}: (.+)$`, 'gm'))].map(([, url]) => url ?? '');

    expect(registries('npm_config_registry').length).toBeGreaterThan(0);

    for (const variable of ['pnpm_config_registry', 'YARN_NPM_REGISTRY_SERVER', 'BUN_CONFIG_REGISTRY']) {
      expect(registries(variable)).toEqual(registries('npm_config_registry'));
    }
  });

  it('builds every feature, theme, palette and notation, and a locale without texts of its own @allure.label.severity:blocker', async () => {
    const all = await Promise.all(matrix.map(built));

    const covered = (pick: (one: Awaited<ReturnType<typeof built>>) => readonly string[]): string[] =>
      [...new Set(all.flatMap(pick))].sort();

    expect({
      features: covered((one) => one.features.filter((id) => catalog.list.some((feature) => feature.id === id))),
      themes: covered((one) => [one.theme]),
      palettes: covered((one) => [one.palette]),
      notations: covered((one) => [one.notation]),
    }).toEqual({
      features: catalog.list
        .map((feature) => feature.id)
        .filter((id) => id !== 'base')
        .sort(),
      themes: [...THEMES].sort(),
      palettes: [...PALETTES].sort(),
      notations: ['explicit', 'implicit'],
    });
    expect(covered((one) => one.locales).some((locale) => !OWN_TEXTS.includes(locale.split('-')[0] ?? ''))).toBe(true);
  });
});
