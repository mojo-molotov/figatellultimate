/**
 * The user's choice, checked: from what a command line or a prompt gathered (`SelectionInput`) to a `Selection`, or
 * every problem at once.
 *
 *     SelectionInput ──> name     ─┐
 *                        features ─┤
 *                        locales  ─┼─ combine ──> Selection | ScaffoldDiagnostic[]
 *                        origin   ─┤
 *                        theme    ─┤ (and its palette)
 *                        notation ─┘
 *
 * Key design decisions:
 *     - Every problem is reported in one pass (`combine`): a user fixes their command once, not once per error.
 *     - Forgiving where nothing is lost: duplicates are dropped, features are put in the registry's order, and the
 *       default locale is the first one when none is given.
 *     - The project's name follows npm's rules, since it becomes the package's name; a sanitized name is suggested.
 *     - Locale codes follow the rule the configuration applies (`isLocaleCode` of `@figatellultimate/core`), so a
 *       scaffolded configuration never throws on its own locales.
 *     - At least one section: a project of addons alone would have no page.
 *     - The site's origin is optional: a project starts with `PLACEHOLDER_ORIGIN`, which a command line recognizes to
 *       tell the user to change it before publishing; one person in a hurry should not need a domain to try the kit.
 *       A given origin is kept in its bare form (`https://my-site.dev`), and one without its scheme gets `https://`
 *       as a suggestion.
 *     - The theme and its palette come from `@figatellultimate/themes`; without a palette, a theme shows its own.
 *
 * Invariants, checked by `selection.test.ts`:
 *     - Any input gives a selection or diagnostics, never a throw.
 *     - A selection has a valid name, at least one locale, its default among them, at least one section, no duplicate,
 *       and a bare origin.
 */
import { combine, err, isLocaleCode, ok, suggest, type Result } from '@figatellultimate/core';
import { SITE_PALETTES, type SiteTheme, THEME_OWN_PALETTE } from '@figatellultimate/themes';

import type { FeatureRegistry, Selection } from '../features/define.js';

import type { ScaffoldDiagnostic } from './diagnostics.js';

/** A choice as gathered from flags or prompts, unchecked. */
export interface SelectionInput {
  readonly name: string;
  readonly features: readonly string[];
  readonly locales: readonly string[];
  /** The first locale when absent. */
  readonly defaultLocale?: string | undefined;
  /** `PLACEHOLDER_ORIGIN` when absent. */
  readonly origin?: string | undefined;
  /** The first of `THEMES` when absent. */
  readonly theme?: string | undefined;
  /** The theme's own (`OWN_PALETTE`) when absent. */
  readonly palette?: string | undefined;
  /** `implicit` when absent: the default locale's content at its collection's root. */
  readonly notation?: string | undefined;
}

const NOTATIONS = ['implicit', 'explicit'] as const;

const DEFAULT_THEME = 'centered';

/** Layout choices in the same terms as the site's appearance menu. */
export const THEMES: readonly string[] = [DEFAULT_THEME, 'full'];

/**
 * Only the generated site needs the kit's stylesheet identifiers.
 *
 * @param theme - The validated layout choice.
 * @returns The stylesheet identifier used by the site kit.
 */
export function layoutId(theme: string): SiteTheme {
  return theme === 'full' ? 'scandola' : 'maquis';
}

/** The palettes `@figatellultimate/themes` ships, the default first. */
export const PALETTES: readonly string[] = SITE_PALETTES;

/** Each theme's own palette, shown while the visitor has chosen none. */
export const OWN_PALETTE: Readonly<Record<string, string>> = Object.fromEntries(
  THEMES.map((theme) => [theme, THEME_OWN_PALETTE[layoutId(theme)]]),
);

/** The origin of a project whose user has not given theirs yet. */
export const PLACEHOLDER_ORIGIN = 'https://example.com';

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
 * // { ok: true, value: { name: 'my-site', features: ['blog'], locales: ['fr', 'en'], defaultLocale: 'fr', … } }
 */
export function readSelection<Id extends string>(
  registry: FeatureRegistry<Id>,
  input: SelectionInput,
): Result<Selection<Id>, ScaffoldDiagnostic> {
  const name = readName(input.name);
  const features = readFeatures(registry, input.features);
  const locales = readLocales(input.locales, input.defaultLocale);
  const origin = readOrigin(input.origin ?? PLACEHOLDER_ORIGIN);
  const appearance = readAppearance(input.theme, input.palette);
  const notation = readNotation(input.notation ?? 'implicit');
  const all = combine([name, features, locales, origin, appearance, notation] as const);

  if (!all.ok) return all;

  const [checkedName, checkedFeatures, checkedLocales, checkedOrigin, checkedAppearance, checkedNotation] = all.value;

  return ok(
    Object.freeze({
      name: checkedName,
      features: checkedFeatures,
      ...checkedLocales,
      origin: checkedOrigin,
      ...checkedAppearance,
      notation: checkedNotation,
    }),
  );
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

function readOrigin(origin: string): Result<string, ScaffoldDiagnostic> {
  const bare = bareOrigin(origin);

  if (bare !== undefined) return ok(bare);

  const prefixed = origin.includes('://') ? undefined : bareOrigin(`https://${origin}`);

  return err({ code: 'invalid-origin', data: { origin }, suggestions: prefixed === undefined ? [] : [prefixed] });
}

function readNotation(notation: string): Result<'implicit' | 'explicit', ScaffoldDiagnostic> {
  const known = NOTATIONS.find((candidate) => candidate === notation);

  return known === undefined
    ? err({ code: 'unknown-notation', data: { notation, known: NOTATIONS }, suggestions: suggest(notation, NOTATIONS) })
    : ok(known);
}

function readAppearance(
  theme: string | undefined,
  palette: string | undefined,
): Result<{ readonly theme: string; readonly palette: string }, ScaffoldDiagnostic> {
  const chosen = theme ?? DEFAULT_THEME;
  const errors: ScaffoldDiagnostic[] = [];

  if (!THEMES.includes(chosen)) {
    errors.push({
      code: 'unknown-theme',
      data: { theme: chosen, known: THEMES },
      suggestions: suggest(chosen, THEMES),
    });
  }

  // An unknown theme has no palette of its own: the default's stands in, its theme already reported.
  const shown = palette ?? (Object.hasOwn(OWN_PALETTE, chosen) ? OWN_PALETTE[chosen] : undefined) ?? SITE_PALETTES[0];

  if (!PALETTES.includes(shown)) {
    errors.push({
      code: 'unknown-palette',
      data: { palette: shown, known: PALETTES },
      suggestions: suggest(shown, PALETTES),
    });
  }

  const [first, ...more] = errors;

  return first === undefined ? ok({ theme: chosen, palette: shown }) : err(first, ...more);
}

/** An `http` or `https` URL without path, query or fragment, as its origin; `undefined` for anything else. */
function bareOrigin(text: string): string | undefined {
  const url = URL.parse(text);

  if (url === null || (url.protocol !== 'https:' && url.protocol !== 'http:')) return undefined;

  if (url.pathname !== '/' || url.search !== '' || url.hash !== '' || url.username !== '' || url.password !== '') {
    return undefined;
  }

  // Precondition of a bare origin: the text holds nothing more than it (a lone `?` or `#` parses as empty).
  return /[?#]/.test(text) ? undefined : url.origin;
}

const NO_LOCALE: ScaffoldDiagnostic = { code: 'no-locale', data: {}, suggestions: [] };
