/**
 * Adding a locale to a project: listed in its configuration, its messages and home page copied from the default
 * locale's, to be translated.
 *
 *     figatellultimate.config.ts ──> locales (defineLocales list, default) ──> known? ──> existing-locale
 *                                                                          └─> changes ──> applyPlan
 *     messages/<default>.ts ──────> messages/<locale>.ts
 *     content/pages/[<default>/]index.mdx ──> content/pages/<locale>/index.mdx
 *
 * Key design decisions:
 *     - A copy of the default locale's messages: every key the project's features and content need is there, so the
 *       site builds in the new locale at once, the content's words in the default locale's until they are
 *       translated. The interface's texts are the catalog's in the new locale's language, French or English, and
 *       English for the others, more widely read than a default locale's; when both locales share a language, the
 *       copy keeps the project's own wording. The menu names the language in itself (`Deutsch`, `localeLabel`).
 *     - Only the home page is copied, so the new locale has a page at once: a page exists in a locale once it is
 *       translated (`content/<collection>/<locale>/…`), and copying every page would publish untranslated ones.
 *     - Through `applyPlan`: the same all-or-nothing writing, conflicts and dry run as a feature.
 *     - The locales are read from the configuration's syntax tree (`defineLocales({ list, default })`), the shape
 *       the base writes; another shape is a conflict saying the locales cannot be read.
 *
 * Invariants, checked by `locale.test.ts`:
 *     - A locale added is listed and has the default locale's messages and home page.
 *     - A refused locale or a dry run writes nothing.
 */
import { err, isLocaleCode, ok, type Result } from '@figatellultimate/core';

import { localeFolder, localeLabel } from '../catalog/locales.js';
import { blogTexts, codeGroupTexts, interfaceTexts, isFrench, mergeTexts } from '../catalog/texts.js';
import type { ScaffoldDiagnostic } from '../plan/diagnostics.js';

import { applyPlan, type ApplyReport } from './apply.js';
import type { ApplyConflict } from './conflicts.js';
import type { FilePort } from './files.js';
import { createSourceProject, readObject, rewriteStrings } from './source.js';

const CONFIG = 'figatellultimate.config.ts';
const LOCALES = ['locales'];

/** A project's locales, as its configuration lists them. */
export interface ProjectLocales {
  readonly locales: readonly string[];
  readonly defaultLocale: string;
  /** Where the default locale's content lives: at its collection's root (`implicit`) or in its own folder. */
  readonly notation: 'implicit' | 'explicit';
}

/**
 * Reads a project's locales from its configuration.
 *
 * @param files - The project's folder.
 * @returns The locales, in the configuration's order, and the default one; or why they cannot be read.
 *
 * @example
 * await readLocales(createNodeFiles('.')); // { ok: true, value: { locales: ['fr', 'en'], defaultLocale: 'fr' } }
 */
export async function readLocales(files: FilePort): Promise<Result<ProjectLocales, ApplyConflict>> {
  const text = await files.read(CONFIG);

  if (text === undefined) return err({ code: 'missing-file', data: { feature: 'locale', file: CONFIG }, fragment: '' });

  const source = createSourceProject().createSourceFile(CONFIG, text);
  const root = { kind: 'default-export' } as const;
  const locales = readObject(source, root, LOCALES);
  const list = readObject(source, root, [...LOCALES, 'list']);
  const defaultLocale = locales?.get('default');

  if (
    list === undefined ||
    defaultLocale === undefined ||
    !isLocaleCode(defaultLocale) ||
    !list.has(defaultLocale) ||
    [...list.keys()].some((locale) => !isLocaleCode(locale))
  ) {
    return err({ code: 'unreadable-locales', data: { file: CONFIG }, fragment: '' });
  }

  return ok({
    locales: [...list.keys()],
    defaultLocale,
    notation: locales?.get('notation') === 'explicit' ? 'explicit' : 'implicit',
  });
}

/**
 * The default locale's messages with the interface in the new locale's language: French or English, English for
 * the others; kept as the project words them when both locales share that language.
 */
function translated(messages: string | undefined, from: string, to: string): string | undefined {
  if (messages === undefined || isFrench(from) === isFrench(to)) return messages;

  const source = createSourceProject().createSourceFile('messages.ts', messages);

  rewriteStrings(source, { kind: 'const', name: 'ui' }, mergeTexts(interfaceTexts(to), blogTexts(to)));
  rewriteStrings(source, { kind: 'const', name: 'codeGroups' }, codeGroupTexts(to));

  return source.getFullText();
}

/**
 * Adds a locale to a project.
 *
 * @param files - The project's folder.
 * @param locale - The locale code (`de`, `pt-br`).
 * @param options - `dryRun`: compute the changes, write nothing.
 * @returns What was created and changed, or the problems: a refused or existing locale, a conflict.
 *
 * @example
 * await addLocale(createNodeFiles('.'), 'de'); // { ok: true, value: { created: ['content/pages/de/index.mdx', …] } }
 */
export async function addLocale(
  files: FilePort,
  locale: string,
  options: { readonly dryRun?: boolean | undefined } = {},
): Promise<Result<ApplyReport, ScaffoldDiagnostic | ApplyConflict>> {
  if (!isLocaleCode(locale)) {
    const lower = locale.toLowerCase();

    return err({ code: 'invalid-locale', data: { locale }, suggestions: isLocaleCode(lower) ? [lower] : [] });
  }

  const project = await readLocales(files);

  if (!project.ok) return project;

  const { locales, defaultLocale, notation } = project.value;

  if (locales.includes(locale)) {
    return err({ code: 'existing-locale', data: { locale, locales }, suggestions: [] });
  }

  const messages = translated(await files.read(`messages/${defaultLocale}.ts`), defaultLocale, locale);
  const home = await files.read(`content/pages/${localeFolder({ defaultLocale, notation }, defaultLocale)}index.mdx`);

  const copies = [
    ...(messages === undefined ? [] : [{ path: `messages/${locale}.ts`, content: messages }]),
    ...(home === undefined ? [] : [{ path: `content/pages/${locale}/index.mdx`, content: home }]),
  ];

  return applyPlan(
    {
      features: [],
      dependencies: {},
      devDependencies: {},
      scripts: [],
      files: copies.map((file) => ({ ...file, feature: 'locale' })),
      edits: [
        {
          kind: 'entry',
          file: CONFIG,
          root: { kind: 'default-export' },
          path: [...LOCALES, 'list'],
          key: locale,
          value: `{ label: '${localeLabel(locale).replaceAll("'", "\\'")}' }`,
          feature: 'locale',
        },
      ],
    },
    files,
    options,
  );
}
