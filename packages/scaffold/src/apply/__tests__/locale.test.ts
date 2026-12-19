import { describe, expect, it } from 'vitest';

import { catalog } from '../../catalog/registry.js';
import { localeLabel } from '../../catalog/locales.js';
import { resolve } from '../../plan/resolve.js';
import { applyPlan } from '../apply.js';
import { readInstalled } from '../installed.js';
import { addLocale, readLocales } from '../locale.js';

import { memoryFiles } from './memory-files.js';

const VERSIONS = Object.fromEntries(
  catalog.list
    .flatMap((feature) => [...feature.dependencies, ...feature.devDependencies])
    .map((name) => [name, '1.0.0']),
);

/** A project scaffolded in memory, in French then English. */
async function project(): Promise<ReturnType<typeof memoryFiles>> {
  const plan = resolve(catalog, { name: 'site', features: ['blog'], locales: ['fr', 'en'] }, VERSIONS);

  if (!plan.ok) throw new Error('Precondition: the plan resolves.');

  const files = memoryFiles({});
  const applied = await applyPlan(plan.value, files);

  if (!applied.ok) throw new Error('Precondition: the project is scaffolded.');

  return files;
}

describe('localeLabel', () => {
  it('falls back safely when the runtime rejects the locale during capitalization @allure.label.tag:i18n', () => {
    expect(() => localeLabel('en-1')).not.toThrow();
    expect(localeLabel('en-1')).toBe('En-1');
  });
});

describe('addLocale', () => {
  it('lists the locale, with the default locale’s messages and home page to translate @allure.label.tag:i18n', async () => {
    const files = await project();
    const result = await addLocale(files, 'de');

    expect(result.ok ? result.value.created : []).toEqual(['content/pages/de/index.mdx', 'messages/de.ts']);
    expect(await readLocales(files)).toEqual({
      ok: true,
      value: { locales: ['fr', 'en', 'de'], defaultLocale: 'fr', notation: 'implicit' },
      warnings: [],
    });
    expect(files.contents.get('figatellultimate.config.ts')).toContain("de: { label: 'Deutsch' }");
    expect(files.contents.get('messages/de.ts')).toContain("description: 'Les nouvelles du site.'");
    expect(files.contents.get('content/pages/de/index.mdx')).toBe(files.contents.get('content/pages/index.mdx'));
  });

  it.each([
    ['a language with its own interface texts', 'fr', 'en', "skip: 'Skip to content'"],
    ['a language without, in English', 'fr', 'de', "skip: 'Skip to content'"],
    ['the default locale’s language, as the project words it', 'en', 'en-gb', "skip: 'Skip ahead'"],
  ])('writes the interface in %s @allure.label.tag:i18n', async (_, from, locale, skip) => {
    const plan = resolve(catalog, { name: 'site', features: ['blog'], locales: [from] }, VERSIONS);

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);

    const messages = `messages/${from}.ts`;

    files.contents.set(messages, (files.contents.get(messages) ?? '').replace("'Skip to content'", "'Skip ahead'"));
    await addLocale(files, locale);

    const written = files.contents.get(`messages/${locale}.ts`) ?? '';

    expect(written).toContain(skip);
    // The blog's interface texts too.
    expect(written).toContain('See the # posts');
    expect(written).toContain("pages: 'Pages'");
    expect(written).toContain("'title-asc': 'A → Z'");
    expect(written).toContain("label: 'Package manager'");
  });

  it('keeps feature detection available on a project without a manifest trace @allure.label.tag:i18n', async () => {
    const files = await project();

    files.contents.set('package.json', '{ "name": "site" }\n');
    const result = await addLocale(files, 'de');

    expect(result.ok).toBe(true);
    expect(JSON.parse(files.contents.get('package.json') ?? '')).toEqual({ name: 'site' });
    expect(await readInstalled(catalog, files)).toMatchObject({ source: 'detection' });
    expect((await readInstalled(catalog, files)).features).toEqual(expect.arrayContaining(['base', 'pages', 'blog']));
  });

  it('refuses a default locale that is unsafe to use in a path @allure.label.severity:critical @allure.label.tag:security', async () => {
    const files = memoryFiles({
      'figatellultimate.config.ts': `export default defineConfig({
  locales: defineLocales({ list: { '../../outside': { label: 'Outside' } }, default: '../../outside' }),
});
`,
    });

    expect(await addLocale(files, 'de')).toEqual({
      ok: false,
      errors: [{ code: 'unreadable-locales', data: { file: 'figatellultimate.config.ts' }, fragment: '' }],
      warnings: [],
    });
  });

  it.each([
    [
      'a locale the project has',
      'en',
      { code: 'existing-locale', data: { locale: 'en', locales: ['fr', 'en'] }, suggestions: [] },
    ],
    ['a code figatellultimate refuses', 'DE', { code: 'invalid-locale', data: { locale: 'DE' }, suggestions: ['de'] }],
  ])('refuses %s and writes nothing @allure.label.tag:i18n', async (_, locale, diagnostic) => {
    const files = await project();
    const before = files.writes.length;
    const result = await addLocale(files, locale);

    expect(result.ok ? [] : result.errors).toEqual([diagnostic]);
    expect(files.writes.length).toBe(before);
  });

  it('says why when the configuration lists no locales it can read @allure.label.tag:i18n', async () => {
    const files = memoryFiles({ 'figatellultimate.config.ts': 'export default defineConfig({ locales });\n' });

    expect(await addLocale(files, 'de')).toEqual({
      ok: false,
      errors: [{ code: 'unreadable-locales', data: { file: 'figatellultimate.config.ts' }, fragment: '' }],
      warnings: [],
    });
  });

  it('copies the home page from the default locale’s folder in the explicit notation @allure.label.tag:i18n', async () => {
    const plan = resolve(
      catalog,
      { name: 'site', features: ['pages'], locales: ['fr'], notation: 'explicit' },
      VERSIONS,
    );

    if (!plan.ok) throw new Error('Precondition: the plan resolves.');

    const files = memoryFiles({});

    await applyPlan(plan.value, files);
    await addLocale(files, 'de');

    expect(files.contents.get('content/pages/de/index.mdx')).toBe(files.contents.get('content/pages/fr/index.mdx'));
  });

  it('writes nothing on a dry run @allure.label.tag:i18n', async () => {
    const files = await project();
    const before = files.writes.length;
    const result = await addLocale(files, 'de', { dryRun: true });

    expect(result.ok ? result.value.created : []).toEqual(['content/pages/de/index.mdx', 'messages/de.ts']);
    expect(files.writes.length).toBe(before);
  });
});
