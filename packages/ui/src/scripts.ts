/**
 * `@figatellultimate/ui/scripts`: the inline scripts a page puts in its `<head>`. They run before the first paint, so
 * that a remembered choice (the brightness, the site's layout and palette, a closed table of contents) does not flash
 * on load and a navbar that does not fit is compact from the start.
 *
 * Key design decisions:
 *     - An entry of its own, without `'use client'`: a server component (a root layout) calls these, which it cannot do
 *       through the client components' entry.
 *     - A value the app passes is written as a literal with `<` escaped: whatever it holds, it never closes the
 *       `<script>` element (`scripts.test.ts`).
 */

/**
 * A value as a script literal that can never close its `<script>` element: `<` written `\u003c`, which reads the same.
 */
const literal = (value: unknown): string => JSON.stringify(value).replaceAll('<', '\\u003c');

/** Where `AppearancePicker` remembers the visitor's brightness on its own (a per-visitor convenience). */
export const THEME_STORAGE_KEY = 'figatellultimate-theme';

/** Where `TableOfContents` remembers the visitor's choice by default. */
export const TOC_STORAGE_KEY = 'figatellultimate-toc';

/** Where an archive remembers the visitor's "Show all" or "Paginate" choice by default. */
export const ARCHIVE_VIEW_STORAGE_KEY = 'figatellultimate-archive-view';

/**
 * The inline script that applies the remembered theme before the first paint, so that a dark choice never flashes
 * light; without a stored choice, it does nothing (the stylesheet follows the system).
 *
 * @example
 * <script dangerouslySetInnerHTML={{ __html: themeScript }} />
 */
export const themeScript: string = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

/**
 * The inline script that closes the table of contents before the first paint, when the visitor closed it.
 *
 * @param storageKey - Where the component stores the choice; the same as its `storageKey`.
 * @returns The script's text, for a `<script>` in the `<head>`: it marks `<html data-toc="closed">`, so that the
 *   prerendered page shows it closed and it never slides shut on hydration.
 *
 * @example
 * <script dangerouslySetInnerHTML={{ __html: tocScript() }} />
 */
export function tocScript(storageKey: string = TOC_STORAGE_KEY): string {
  return `try{if(localStorage.getItem(${literal(storageKey)})==='closed')document.documentElement.dataset.toc='closed'}catch(e){}`;
}

/**
 * The inline script that marks the page before the first paint when the reader last chose to see a whole archive rather
 * than its pages, so that the archive's controls never show the paginated view first.
 *
 * @param storageKey - Where the archive remembers the choice; the same as its `storageKey`.
 * @returns The script's text, for a `<script>` in the `<head>`: it marks `<html data-archive-view="all">`.
 *
 * @example
 * <script dangerouslySetInnerHTML={{ __html: archiveViewScript() }} />
 */
export function archiveViewScript(storageKey: string = ARCHIVE_VIEW_STORAGE_KEY): string {
  return `try{if(localStorage.getItem(${literal(storageKey)})==='all')document.documentElement.dataset.archiveView='all'}catch(e){}`;
}

/**
 * The inline script that marks a filtered listing before the first paint, so its default cards never flash before
 * the selected view's index is loaded: for the parameters that select, or, when they are not given, for any query
 * parameter except the page's.
 *
 * It also marks an address that selects posts (`data-selects-posts`), for a page that shows something else without a
 * selection: hidden for any parameter, a blog's folders would stay blank for a campaign's until hydration.
 *
 * @param pageParam - The pagination's query parameter; default `page`.
 * @param selection - The parameters that select posts, the only ones to mark a filtered listing; without them, any does,
 *   and a blog's facets and sort select posts.
 * @returns The script's text, for a `<script>` in the `<head>`.
 *
 * @example
 * <script dangerouslySetInnerHTML={{ __html: filteredListingScript() }} />
 */
export function filteredListingScript(pageParam: string = 'page', selection?: readonly string[]): string {
  const names = `[${(selection ?? ['tags', 'authors', 'sort']).map((name) => literal(name)).join(',')}]`;
  const filters = selection === undefined ? `n!==${literal(pageParam)}` : `${names}.includes(n)`;

  return `try{var k=[...new URLSearchParams(location.search).keys()],d=document.documentElement.dataset;if(k.some(function(n){return ${filters}}))d.filteredListing='loading';if(k.some(function(n){return ${names}.includes(n)}))d.selectsPosts=''}catch(e){}`;
}

/**
 * The inline script that makes a navbar compact before the first paint when its links do not fit on one line, so that
 * the page never shows it on two lines or switches its layout once hydrated. `Navbar` measures the same way afterwards,
 * as its room changes. The script also publishes the bar's height on the page (`--fig-navbar-height`) for what sits
 * under it.
 *
 * Put it right after the navbar (a `<script>` in the header): it measures the navbars already in the page, their
 * stylesheet loaded (a parser's script waits for it).
 *
 * @example
 * <header><HeaderBar … /><script dangerouslySetInnerHTML={{ __html: navbarScript }} /></header>
 */
export const navbarScript: string = `try{document.querySelectorAll('[data-slot="navbar"]').forEach(function(n){n.setAttribute('data-measuring','');var o=n.scrollWidth>n.clientWidth;n.removeAttribute('data-measuring');if(o)n.setAttribute('data-compact','');else n.removeAttribute('data-compact');document.documentElement.style.setProperty('--fig-navbar-height',n.offsetHeight+'px')})}catch(e){}`;

/** Where `AppearancePicker` remembers the visitor's layout by default. */
export const SITE_THEME_STORAGE_KEY = 'figatellultimate-site-theme';

/** Where `AppearancePicker` remembers the visitor's palette by default, once chosen. */
export const SITE_PALETTE_STORAGE_KEY = 'figatellultimate-site-palette';

/**
 * The site's appearance: its layouts and palettes (stylesheets of `@figatellultimate/themes`, picked by
 * `<html data-site-theme>` and `data-site-palette`), shared by `siteAppearanceScript` and `AppearancePicker`.
 */
export interface SiteAppearance<L extends string, P extends string> {
  /** The layouts the site offers, the first one loaded upfront. */
  readonly layouts: readonly L[];
  /** The palettes the site offers, the first one loaded upfront. */
  readonly palettes: readonly P[];
  /** Each layout's own palette: the one it shows while the visitor has chosen none. */
  readonly ownPalette: Readonly<Record<L, P>>;
  /**
   * The URL prefix (e.g. `'/themes/'`) serving the other stylesheets lazily: a layout as `<base><layout>.css`, a
   * palette as `<base>palette-<palette>.css`. None: every stylesheet is loaded upfront unless `paletteStylesheets`
   * gives an explicit URL for a palette.
   */
  readonly stylesheetBase?: string | undefined;
  /**
   * Explicit stylesheet URL for individual palettes (e.g. `{ bavella: '/palettes/bavella.css' }`). Overrides
   * `${stylesheetBase}palette-<palette>.css` when present, and loads lazily and before first paint even when
   * `stylesheetBase` is omitted.
   */
  readonly paletteStylesheets?: Readonly<Partial<Record<P, string>>> | undefined;
  /**
   * A remembered layout the site no longer offers, and what replaced it (e.g. a theme merged into a layout and a
   * palette): turned into it and remembered anew, before the first paint.
   */
  readonly moved?: Readonly<Record<string, { readonly layout: L; readonly palette: P }>> | undefined;
  /** Where the choices are remembered; default `SITE_THEME_STORAGE_KEY` and `SITE_PALETTE_STORAGE_KEY`. */
  readonly storageKeys?: { readonly layout?: string | undefined; readonly palette?: string | undefined } | undefined;
}

/** Reads a non-empty own stylesheet URL for `palette` from `paletteStylesheets`, ignoring prototype properties. */
function customPaletteSheet<P extends string>(
  paletteStylesheets: Readonly<Partial<Record<P, string>>> | undefined,
  palette: P,
): string | undefined {
  if (paletteStylesheets === undefined || !Object.hasOwn(paletteStylesheets, palette)) return undefined;

  const href = paletteStylesheets[palette];

  return typeof href === 'string' && href !== '' ? href : undefined;
}

/**
 * The inline script that applies the remembered appearance before the first paint, so that the page never flashes the
 * default one: the layout and the palette on `<html>`, and their lazy stylesheets loaded render-blocking. A palette
 * not chosen is the layout's own; a value the site does not offer is ignored, one it moved is turned into what
 * replaced it. A stylesheet that fails to load is removed and its axis falls back to the site's first, loaded upfront:
 * the page stays styled, and the picker requests it again on the next choice.
 *
 * @param appearance - The site's layouts, palettes, each layout's own palette, the lazy stylesheets' prefix, what moved.
 * @returns The script's text, for a `<script>` in the `<head>`.
 *
 * @example
 * <script dangerouslySetInnerHTML={{ __html: siteAppearanceScript({ layouts, palettes, ownPalette, stylesheetBase: '/themes/' }) }} />
 */
export function siteAppearanceScript<L extends string, P extends string>(appearance: SiteAppearance<L, P>): string {
  const {
    layouts,
    palettes,
    ownPalette,
    stylesheetBase,
    paletteStylesheets,
    moved = {},
    storageKeys = {},
  } = appearance;

  if (layouts.length === 0 || palettes.length === 0) return '';

  const layoutKey = literal(storageKeys.layout ?? SITE_THEME_STORAGE_KEY);
  const paletteKey = literal(storageKeys.palette ?? SITE_PALETTE_STORAGE_KEY);

  const customSheets: Record<string, string> = {};

  for (const palette of palettes.slice(1)) {
    const href = customPaletteSheet(paletteStylesheets, palette);

    if (href !== undefined) customSheets[palette] = href;
  }

  const hasCustomSheets = Object.keys(customSheets).length > 0;
  const hasSheets = stylesheetBase !== undefined || hasCustomSheets;

  const sheet = hasSheets
    ? `function a(h,n,x,d){if(!h)return;var k=document.createElement('link');k.rel='stylesheet';k.href=h;k.dataset.siteThemeSheet=n;k.setAttribute('blocking','render');k.onerror=function(){k.remove();document.documentElement.dataset[x]=d};document.head.appendChild(k)}`
    : 'function a(){}';

  const layoutHref = stylesheetBase === undefined ? '""' : `${literal(stylesheetBase)}+L+'.css'`;

  const paletteHref =
    hasCustomSheets && stylesheetBase !== undefined
      ? `(Object.prototype.hasOwnProperty.call(S,P)?S[P]:${literal(stylesheetBase)}+'palette-'+P+'.css')`
      : hasCustomSheets
        ? `(Object.prototype.hasOwnProperty.call(S,P)?S[P]:"")`
        : stylesheetBase !== undefined
          ? `${literal(stylesheetBase)}+'palette-'+P+'.css'`
          : '""';

  const sheetMap = hasCustomSheets ? `,S=${literal(customSheets)}` : '';

  return (
    `try{${sheet}var s=localStorage,l=s.getItem(${layoutKey}),p=s.getItem(${paletteKey}),M=${literal(moved)},m=l&&Object.prototype.hasOwnProperty.call(M,l)?M[l]:null${sheetMap};` +
    `if(m&&${literal(layouts)}.indexOf(l)<0){l=m.layout;p=m.palette;try{s.setItem(${layoutKey},l);s.setItem(${paletteKey},p)}catch(e){}}` +
    `if(${literal(layouts)}.indexOf(l)<0)l=null;if(${literal(palettes)}.indexOf(p)<0)p=null;` +
    `var L=l||${literal(layouts[0])},P=p||${literal(ownPalette)}[L],r=document.documentElement;` +
    `if(L!==${literal(layouts[0])}||P!==${literal(palettes[0])}){r.dataset.siteTheme=L;r.dataset.sitePalette=P;` +
    `if(L!==${literal(layouts[0])})a(${layoutHref},L,'siteTheme',${literal(layouts[0])});` +
    `if(P!==${literal(palettes[0])})a(${paletteHref},'palette-'+P,'sitePalette',${literal(palettes[0])})}}catch(e){}`
  );
}

/**
 * Lists the stylesheet names served lazily under `stylesheetBase` for a site's appearance: every non-default layout
 * (`<layout>`) and every non-default palette (`palette-<palette>`) that does not declare its own URL in
 * `paletteStylesheets`.
 *
 * @param appearance - The site's layouts and palettes (first entry of each is loaded upfront).
 * @returns Frozen list of lazy stylesheet names without the `.css` extension.
 *
 * @example
 * lazyStylesheetsOf({ layouts: ['maquis', 'scandola'], palettes: ['maquis', 'calanque', 'scandola'] });
 * // ['scandola', 'palette-calanque', 'palette-scandola']
 */
export function lazyStylesheetsOf<L extends string, P extends string>(
  appearance: Pick<SiteAppearance<L, P>, 'layouts' | 'palettes' | 'paletteStylesheets'>,
): readonly string[] {
  return Object.freeze([
    ...appearance.layouts.slice(1),
    ...appearance.palettes
      .slice(1)
      .filter((palette) => customPaletteSheet(appearance.paletteStylesheets, palette) === undefined)
      .map((palette) => `palette-${palette}`),
  ]);
}
