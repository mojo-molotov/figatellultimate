/**
 * Custom and shipped palette validation and resolution for `createNextSite`: normalizes `appearance` into the
 * `SiteAppearance` passed to `siteAppearanceScript` and `AppearancePicker`, merges swatches, and resolves localized
 * palette labels while refusing missing or unsafe custom palette fields with actionable errors.
 */
import { SITE_PALETTES, THEME_SWATCHES, type SitePalette, type SiteTheme } from '@figatellultimate/themes';
import type { AppearanceSwatch } from '@figatellultimate/ui';
import type { SiteAppearance } from '@figatellultimate/ui/scripts';

/** A site's own palette declared in `createNextSite`'s `appearance.palettes`. */
export interface CustomPalette<P extends string = string, T = unknown> {
  /** Unique palette identifier stored in `localStorage` and written to `<html data-site-palette>`. */
  readonly name: P;
  /** Visible label in the appearance menu: a static string or a function translating via `t`. */
  readonly label: string | ((t: T) => string);
  /** Optional swatch colors shown beside the label in the menu (`light`, `dark`, `accent`, `nightAccent`, `bar`). */
  readonly swatches?: AppearanceSwatch | undefined;
  /** Stylesheet URL loaded when chosen and render-blocking before first paint (e.g. `'/palettes/bavella.css'`). */
  readonly stylesheet: string;
}

/** One entry in `NextSiteAppearance['palettes']`: a shipped palette name or a custom palette declaration. */
export type SitePaletteEntry<P extends string = string, T = unknown> = SitePalette | CustomPalette<P, T>;

/** Appearance option of `createNextSite`: accepts shipped palettes, custom palettes, or both. */
export interface NextSiteAppearance<
  Shipped extends SitePalette = SitePalette,
  Custom extends string = string,
  T = unknown,
> {
  /** The layouts the site offers, the first one loaded upfront. */
  readonly layouts: readonly SiteTheme[];
  /** The palettes the site offers, the first one loaded upfront: shipped names and/or custom palette declarations. */
  readonly palettes: readonly (Shipped | CustomPalette<Custom, NoInfer<T>>)[];
  /** Each layout's own palette: the one it shows while the visitor has chosen none. */
  readonly ownPalette: Readonly<Record<SiteTheme, NoInfer<Shipped | Custom>>>;
  /**
   * The URL prefix (e.g. `'/themes/'`) serving non-default shipped stylesheets lazily. Custom palettes always use
   * their own `stylesheet` URL.
   */
  readonly stylesheetBase?: string | undefined;
  /** Legacy layout migrations applied before first paint. */
  readonly moved?: Readonly<Record<string, { readonly layout: SiteTheme; readonly palette: string }>> | undefined;
  /** Where the choices are remembered; default `SITE_THEME_STORAGE_KEY` and `SITE_PALETTE_STORAGE_KEY`. */
  readonly storageKeys?: { readonly layout?: string | undefined; readonly palette?: string | undefined } | undefined;
}

/** Normalized appearance state produced by `resolveSiteAppearance` for `NextLocaleDocument` and `NextSiteHeader`. */
export interface ResolvedSiteAppearance<T> {
  readonly appearance: SiteAppearance<SiteTheme, string>;
  readonly swatches: Readonly<Record<string, AppearanceSwatch | undefined>>;
  readonly paletteLabels: (
    t: T,
    translateShipped: (palette: SitePalette) => string,
  ) => Readonly<Record<string, string>>;
}

const SHIPPED_PALETTES: ReadonlySet<string> = new Set(SITE_PALETTES);
const PALETTE_NAME_PATTERN = /^[a-z0-9][a-z0-9_-]*$/;

type SwatchKey = 'light' | 'dark' | 'accent' | 'nightAccent' | 'bar';

function isShippedPalette(value: string): value is SitePalette {
  return SHIPPED_PALETTES.has(value);
}

function hasControlChar(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);

    if (code <= 0x1f || code === 0x7f) return true;
  }

  return false;
}

function isSafeStylesheetUrl(value: string): boolean {
  if (value.length === 0 || /\s/.test(value) || hasControlChar(value)) return false;

  if (value.startsWith('/')) return value.length > 1 && !value.startsWith('//') && !value.includes('\\');

  try {
    const parsed = new URL(value);

    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function readColor(object: object, key: SwatchKey): string | undefined {
  const value: unknown = Reflect.get(object, key);

  return typeof value === 'string' && value.trim() !== '' && !hasControlChar(value) ? value : undefined;
}

function validateSwatches(name: string, swatches: unknown): AppearanceSwatch {
  if (typeof swatches !== 'object' || swatches === null) {
    throw new Error(
      `createNextSite: custom palette "${name}" has invalid \`swatches\`. Provide an object with CSS colors for \`light\`, \`dark\`, \`accent\`, \`nightAccent\` and \`bar\`, or omit \`swatches\`.`,
    );
  }

  const light = readColor(swatches, 'light');
  const dark = readColor(swatches, 'dark');
  const accent = readColor(swatches, 'accent');
  const nightAccent = readColor(swatches, 'nightAccent');
  const bar = readColor(swatches, 'bar');

  const missing = [
    ...(light === undefined ? ['light'] : []),
    ...(dark === undefined ? ['dark'] : []),
    ...(accent === undefined ? ['accent'] : []),
    ...(nightAccent === undefined ? ['nightAccent'] : []),
    ...(bar === undefined ? ['bar'] : []),
  ];

  if (
    missing.length > 0 ||
    light === undefined ||
    dark === undefined ||
    accent === undefined ||
    nightAccent === undefined ||
    bar === undefined
  ) {
    throw new Error(
      `createNextSite: custom palette "${name}" has invalid \`swatches\`: missing or empty ${missing.join(', ')}. Provide CSS colors for \`light\`, \`dark\`, \`accent\`, \`nightAccent\` and \`bar\`, or omit \`swatches\`.`,
    );
  }

  return { light, dark, accent, nightAccent, bar };
}

/**
 * Validates and normalizes `createNextSite`'s `appearance` option into the runtime `SiteAppearance`, merged swatches,
 * and per-locale palette label resolver.
 *
 * @param input - Site appearance option with shipped palette names, custom palette declarations, or both.
 * @returns Normalized `SiteAppearance`, merged swatches, and per-locale palette label resolver.
 * @throws {Error} When a custom palette lacks a valid `name`, `label`, or `stylesheet`, duplicates a palette name,
 *   declares invalid `swatches`, or leaves `ownPalette` pointing to an undeclared palette.
 */
export function resolveSiteAppearance<T>(
  input: Pick<NextSiteAppearance<SitePalette, string, T>, 'layouts' | 'stylesheetBase' | 'moved' | 'storageKeys'> & {
    readonly palettes: readonly (SitePalette | CustomPalette<string, T>)[];
    readonly ownPalette: Readonly<Record<SiteTheme, string>>;
  },
): ResolvedSiteAppearance<T> {
  if (input.layouts.length === 0) {
    throw new Error(
      `createNextSite: appearance.layouts must list at least one layout (for example \`layouts: ['maquis']\`).`,
    );
  }

  const rawPalettes: readonly unknown[] = input.palettes;

  if (rawPalettes.length === 0) {
    throw new Error(
      `createNextSite: appearance.palettes must list at least one palette. Include a shipped palette (${SITE_PALETTES.join(', ')}) or declare a custom palette object with \`name\`, \`label\` and \`stylesheet\`.`,
    );
  }

  const paletteNames: string[] = [];
  const seen = new Set<string>();
  const paletteStylesheets: Record<string, string> = {};
  const swatches: Record<string, AppearanceSwatch | undefined> = {};

  const labelResolvers: readonly (
    | { readonly kind: 'shipped'; readonly name: SitePalette }
    | { readonly kind: 'custom'; readonly name: string; readonly label: string | ((t: T) => unknown) }
  )[] = rawPalettes.map((entry, index) => {
    if (typeof entry === 'string') {
      if (!isShippedPalette(entry)) {
        throw new Error(
          `createNextSite: appearance.palettes[${String(index)}] names unknown palette ${JSON.stringify(entry)}. Shipped palettes are ${SITE_PALETTES.join(', ')}; to add a custom palette, pass an object with \`name\`, \`label\`, \`stylesheet\` and optional \`swatches\`.`,
        );
      }

      if (seen.has(entry)) {
        throw new Error(
          `createNextSite: duplicate palette "${entry}" in appearance.palettes. Keep each palette name unique.`,
        );
      }

      seen.add(entry);
      paletteNames.push(entry);
      swatches[entry] = THEME_SWATCHES[entry];

      return { kind: 'shipped', name: entry };
    }

    if (typeof entry !== 'object' || entry === null) {
      throw new Error(
        `createNextSite: appearance.palettes[${String(index)}] must be a shipped palette name (${SITE_PALETTES.join(', ')}) or a custom palette object with \`name\`, \`label\` and \`stylesheet\`.`,
      );
    }

    const rawName: unknown = Reflect.get(entry, 'name');

    if (typeof rawName !== 'string' || rawName.trim() === '') {
      throw new Error(
        `createNextSite: appearance.palettes[${String(index)}] is missing a \`name\`. Add a non-empty palette name such as \`name: 'bavella'\` (lowercase letters, digits, hyphens or underscores).`,
      );
    }

    if (!PALETTE_NAME_PATTERN.test(rawName)) {
      throw new Error(
        `createNextSite: custom palette ${JSON.stringify(rawName)} has an invalid \`name\`. Use lowercase letters, digits, hyphens or underscores, starting with a letter or digit (for example \`name: 'my-palette'\`).`,
      );
    }

    if (seen.has(rawName)) {
      throw new Error(
        `createNextSite: duplicate palette "${rawName}" in appearance.palettes. Keep each palette name unique.`,
      );
    }

    const rawLabel: unknown = Reflect.get(entry, 'label');

    if (
      (typeof rawLabel !== 'string' && typeof rawLabel !== 'function') ||
      (typeof rawLabel === 'string' && rawLabel.trim() === '')
    ) {
      throw new Error(
        `createNextSite: custom palette "${rawName}" is missing a \`label\`. Add a non-empty \`label\` string (for example \`label: 'Bavella'\`) or a translator function (for example \`label: (t) => t('ui.appearance.${rawName}')\`).`,
      );
    }

    const rawStylesheet: unknown = Reflect.get(entry, 'stylesheet');

    if (typeof rawStylesheet !== 'string' || rawStylesheet.trim() === '') {
      throw new Error(
        `createNextSite: custom palette "${rawName}" is missing a \`stylesheet\`. Add a \`stylesheet\` URL pointing to the palette's CSS file (for example \`stylesheet: '/palettes/${rawName}.css'\`).`,
      );
    }

    if (!isSafeStylesheetUrl(rawStylesheet)) {
      throw new Error(
        `createNextSite: custom palette "${rawName}" has an invalid \`stylesheet\` (${JSON.stringify(rawStylesheet)}). Use a root-relative path starting with "/" (for example \`stylesheet: '/palettes/${rawName}.css'\`) or an "https://" URL.`,
      );
    }

    seen.add(rawName);
    paletteNames.push(rawName);
    paletteStylesheets[rawName] = rawStylesheet;

    const rawSwatches: unknown = Reflect.get(entry, 'swatches');

    if (rawSwatches !== undefined) swatches[rawName] = validateSwatches(rawName, rawSwatches);
    else if (isShippedPalette(rawName)) swatches[rawName] = undefined;

    const resolveLabel: string | ((t: T) => unknown) =
      typeof rawLabel === 'function'
        ? (t: T): unknown => {
            const value: unknown = Reflect.apply(rawLabel, undefined, [t]);

            return value;
          }
        : rawLabel;

    return {
      kind: 'custom',
      name: rawName,
      label: resolveLabel,
    };
  });

  const ownPalette: Record<SiteTheme, string> = {
    maquis: input.ownPalette.maquis,
    scandola: input.ownPalette.scandola,
  };

  for (const layout of input.layouts) {
    const target: unknown = ownPalette[layout];

    if (typeof target !== 'string' || !seen.has(target)) {
      throw new Error(
        `createNextSite: appearance.ownPalette.${layout} refers to ${JSON.stringify(target)}, which is not in appearance.palettes (${paletteNames.join(', ')}). Update \`ownPalette.${layout}\` to one of the declared palettes.`,
      );
    }
  }

  let moved: Readonly<Record<string, { readonly layout: SiteTheme; readonly palette: string }>> | undefined;

  if (input.moved !== undefined) {
    const kept: Record<string, { readonly layout: SiteTheme; readonly palette: string }> = {};

    for (const [legacy, target] of Object.entries(input.moved)) {
      if (seen.has(target.palette)) kept[legacy] = { layout: target.layout, palette: target.palette };
    }

    if (Object.keys(kept).length > 0) moved = kept;
  }

  const hasCustomStylesheets = Object.keys(paletteStylesheets).length > 0;

  const appearance: SiteAppearance<SiteTheme, string> = {
    layouts: input.layouts,
    palettes: paletteNames,
    ownPalette,
    ...(input.stylesheetBase === undefined ? {} : { stylesheetBase: input.stylesheetBase }),
    ...(hasCustomStylesheets ? { paletteStylesheets } : {}),
    ...(moved === undefined ? {} : { moved }),
    ...(input.storageKeys === undefined ? {} : { storageKeys: input.storageKeys }),
  };

  return {
    appearance,
    swatches,
    paletteLabels: (t, translateShipped) => {
      const labels: Record<string, string> = {};

      for (const resolver of labelResolvers) {
        if (resolver.kind === 'shipped') {
          labels[resolver.name] = translateShipped(resolver.name);
        } else {
          const text = typeof resolver.label === 'function' ? resolver.label(t) : resolver.label;

          if (typeof text !== 'string' || text.trim() === '') {
            throw new Error(
              `createNextSite: custom palette "${resolver.name}" returned an empty \`label\`. Return a non-empty string from its \`label\` function (for example \`label: (t) => t('ui.appearance.${resolver.name}')\`).`,
            );
          }

          labels[resolver.name] = text;
        }
      }

      return labels;
    },
  };
}
