/**
 * The user's choice, checked: from what a command line or a prompt gathered (`SelectionInput`) to a `Selection`, or
 * every problem at once.
 *
 *     SelectionInput ──> name     ─┐
 *                        features ─┼─ combine ──> Selection | ScaffoldDiagnostic[]
 *                        locales  ─┘
 *
 * Key design decisions:
 *     - Every problem is reported in one pass (`combine`): a user fixes their command once, not once per error.
 *     - Forgiving where nothing is lost: duplicates are dropped, features are put in the registry's order, and the
 *       default locale is the first one when none is given.
 *     - The project's name follows npm's rules, since it becomes the package's name; a sanitized name is suggested.
 *     - Locale codes follow the rule the configuration applies (`isLocaleCode` of `@figatellultimate/core`), so a
 *       scaffolded configuration never throws on its own locales.
 *     - At least one section: a project of addons alone would have no page.
 *
 * Invariants (`selection.test.ts`): any input gives a selection or diagnostics, never a throw; a selection has a
 * valid name, at least one locale, its default among them, at least one section, and no duplicate.
 */
import { combine, err, isLocaleCode, ok, suggest, type Result } from '@figatellultimate/core';

import type { FeatureRegistry, Selection } from '../features/define.js';

import type { ScaffoldDiagnostic } from './diagnostics.js';

/** A choice as gathered from flags or prompts, unchecked. */
export interface SelectionInput {
  readonly name: string;
  readonly features: readonly string[];
  readonly locales: readonly string[];
  /** The first locale when absent. */
  readonly defaultLocale?: string | undefined;
}

const PACKAGE_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
const MAX_PACKAGE_NAME = 214;

/**
 * Checks a user's choice against the registry.
 *
 * @param registry - The features offered.
 * @param input - The choice as gathered.
 * @returns The selection, or every problem found, each with its suggestions.
 *
 * @example
 * readSelection(registry, { name: 'my-site', features: ['blog'], locales: ['fr', 'en'] });
 * // { ok: true, value: { name: 'my-site', features: ['blog'], locales: ['fr', 'en'], defaultLocale: 'fr' } }
 */
export function readSelection<Id extends string>(
  registry: FeatureRegistry<Id>,
  input: SelectionInput,
): Result<Selection<Id>, ScaffoldDiagnostic> {
  const name = readName(input.name);
  const features = readFeatures(registry, input.features);
  const locales = readLocales(input.locales, input.defaultLocale);
  const all = combine([name, features, locales] as const);

  if (!all.ok) return all;

  const [checkedName, checkedFeatures, checkedLocales] = all.value;

  return ok(Object.freeze({ name: checkedName, features: checkedFeatures, ...checkedLocales }));
}

function readName(name: string): Result<string, ScaffoldDiagnostic> {
  if (name.length <= MAX_PACKAGE_NAME && PACKAGE_NAME.test(name)) return ok(name);

  const sanitized = name
    .toLowerCase()
    .replaceAll(/[^a-z0-9-._~]+/g, '-')
    .replace(/^[._-]+/, '')
    .replaceAll(/-{2,}/g, '-')
    .replace(/-$/, '')
    .slice(0, MAX_PACKAGE_NAME);

  return err({
    code: 'invalid-project-name',
    data: { name },
    suggestions: sanitized !== '' && PACKAGE_NAME.test(sanitized) ? [sanitized] : [],
  });
}

function readFeatures<Id extends string>(
  registry: FeatureRegistry<Id>,
  asked: readonly string[],
): Result<readonly Id[], ScaffoldDiagnostic> {
  const known = registry.list.map((feature) => feature.id);
  const unknown = [...new Set(asked)].filter((id) => !known.some((candidate) => candidate === id));
  const chosen = registry.list.filter((feature) => asked.includes(feature.id));
  const sections = registry.list.filter((feature) => feature.kind === 'section').map((feature) => feature.id);
  const errors: ScaffoldDiagnostic[] = unknown.map((feature) => ({
    code: 'unknown-feature',
    data: { feature, known },
    suggestions: suggest(feature, known),
  }));

  // Without a section the site has no page; said only when every feature asked for is known, or it would repeat them.
  if (unknown.length === 0 && !chosen.some((feature) => feature.kind === 'section')) {
    errors.push({ code: 'no-section', data: { sections }, suggestions: sections });
  }

  const [first, ...more] = errors;

  return first === undefined ? ok(Object.freeze(chosen.map((feature) => feature.id))) : err(first, ...more);
}

function readLocales(
  asked: readonly string[],
  defaultLocale: string | undefined,
): Result<{ readonly locales: readonly string[]; readonly defaultLocale: string }, ScaffoldDiagnostic> {
  const locales = [...new Set(asked)];
  const errors: ScaffoldDiagnostic[] = [];

  if (locales.length === 0) errors.push({ code: 'no-locale', data: {}, suggestions: [] });

  for (const locale of locales.filter((code) => !isLocaleCode(code))) {
    const lowered = locale.toLowerCase().replaceAll('_', '-');

    errors.push({ code: 'invalid-locale', data: { locale }, suggestions: isLocaleCode(lowered) ? [lowered] : [] });
  }

  const chosen = defaultLocale ?? locales[0];

  if (chosen !== undefined && !locales.includes(chosen)) {
    errors.push({
      code: 'unknown-default-locale',
      data: { locale: chosen, locales },
      suggestions: suggest(chosen, locales.filter(isLocaleCode)),
    });
  }

  const [first, ...more] = errors;

  if (first !== undefined || chosen === undefined) return err(first ?? NO_LOCALE, ...more);

  return ok(Object.freeze({ locales: Object.freeze(locales), defaultLocale: chosen }));
}

const NO_LOCALE: ScaffoldDiagnostic = { code: 'no-locale', data: {}, suggestions: [] };
