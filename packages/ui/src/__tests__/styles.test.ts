/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { bundle } from 'lightningcss';
import { describe, expect, it } from 'vitest';

import { TOC_WIDE_MEDIA } from '../index.js';

/** Reads a CSS entrypoint with local `@import` partials expanded in order. */
function readEntryCss(entryPath: string): string {
  const dir = dirname(entryPath);

  return readFileSync(entryPath, 'utf8').replace(/@import\s+['"](\.[^'"]+)['"][^;]*;/g, (_, target: string) =>
    readEntryCss(join(dir, target)),
  );
}

const ENTRY_PATH = join(import.meta.dirname, '..', 'styles.css');
const CSS = readEntryCss(ENTRY_PATH);

/** The stylesheet, comments removed (a selector named in a comment is no rule). */
const SOURCE_NO_COMMENTS = CSS.replace(/\/\*[\s\S]*?\*\//g, '');

/** The tokens declared in the rule whose selector is `selector`. */
function declared(selector: string): Record<string, string> {
  const at = CSS.indexOf(`${selector} {`);

  if (at === -1) throw new Error(`no rule ${selector}`);

  const body = CSS.slice(CSS.indexOf('{', at) + 1, CSS.indexOf('}', at));

  return Object.fromEntries(
    [...body.matchAll(/(--fig-[\w-]+):\s*([^;]+);/g)].map((m): [string, string] => [m[1] ?? '', (m[2] ?? '').trim()]),
  );
}

/** Every property of the first rule whose selector is `selector`. */
function propertiesOf(selector: string): Record<string, string> {
  const at = CSS.indexOf(`\n${selector} {`);

  if (at === -1) throw new Error(`no rule ${selector}`);

  const body = CSS.slice(CSS.indexOf('{', at) + 1, CSS.indexOf('}', at)).replace(/\/\*[\s\S]*?\*\//g, '');

  return Object.fromEntries(
    [...body.matchAll(/([\w-]+):\s*([^;]+);/g)].map((m): [string, string] => [m[1] ?? '', (m[2] ?? '').trim()]),
  );
}

/** The tokens of a theme: light from `:root`, dark from `:root[data-theme='dark']` over light. */
const tokens = (theme: 'light' | 'dark'): Record<string, string> =>
  theme === 'light' ? declared(':root') : { ...declared(':root'), ...declared(":root[data-theme='dark']") };

/** WCAG relative luminance of a `#rrggbb` color. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;

    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);

  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
};

/** Text on background pairs the stylesheet uses. */
const PAIRS: readonly [string, string][] = [
  ['--fig-fg', '--fig-bg'],
  ['--fig-fg', '--fig-surface'],
  ['--fig-muted', '--fig-bg'],
  ['--fig-muted', '--fig-surface'],
  ['--fig-accent', '--fig-bg'],
  ['--fig-accent-fg', '--fig-accent'],
  ['--fig-mark-fg', '--fig-mark-bg'],
];

describe('styles.css', () => {
  it.each(['light', 'dark'] as const)(
    'keeps every text pair at WCAG AA (4.5:1) in the %s theme @allure.label.tag:accessibility',
    (theme) => {
      const values = tokens(theme);

      for (const [fg, bg] of PAIRS) {
        const ratio = contrast(values[fg] ?? '', values[bg] ?? '');

        expect(ratio, `${fg} on ${bg}: ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
      }
    },
  );

  it.each(['light', 'dark'] as const)(
    "draws each callout's edge and icon at 3:1 on its surface at least in the %s theme (WCAG non-text contrast) @allure.label.tag:accessibility",
    (theme) => {
      const values = tokens(theme);

      for (const kind of ['note', 'tip', 'important', 'warning', 'caution'])
        expect(
          contrast(values[`--fig-callout-${kind}`] ?? '', values['--fig-surface'] ?? ''),
          kind,
        ).toBeGreaterThanOrEqual(3);
    },
  );

  it.each(['light', 'dark'] as const)(
    'draws input control borders at 3:1 on page and surface in the %s theme (WCAG 1.4.11) @allure.label.tag:accessibility',
    (theme) => {
      const values = tokens(theme);
      const border = values['--fig-control-border'] ?? '';

      expect(contrast(border, values['--fig-bg'] ?? ''), 'on bg').toBeGreaterThanOrEqual(3);
      expect(contrast(border, values['--fig-surface'] ?? ''), 'on surface').toBeGreaterThanOrEqual(3);
    },
  );

  it('scopes the muted current-page search result away from the selected state so accent foreground wins', () => {
    expect(SOURCE_NO_COMMENTS).toContain("[data-slot='search-box-result'][data-current]:not([data-selected='true'])");
    expect(SOURCE_NO_COMMENTS).not.toMatch(/\[data-slot='search-box-result'\]\[data-current\]\s*\{/);
  });

  it("switches Shiki's code to its dark theme under the same rules as the tokens", () => {
    const body = (selector: string): string => {
      const at = CSS.indexOf(selector);

      if (at === -1) throw new Error(`no rule ${selector}`);

      return CSS.slice(CSS.indexOf('{', at) + 1, CSS.indexOf('}', at))
        .replace(/\s+/g, ' ')
        .trim();
    };

    const fromSystem = body(":root:not([data-theme='light']) [data-slot='code-block-pre'].shiki span");

    expect(fromSystem).toContain('var(--shiki-dark)');
    expect(body(":root[data-theme='dark'] [data-slot='code-block-pre'].shiki span")).toBe(fromSystem);
    expect(body("[data-slot='code-block-pre'].shiki span")).toContain('var(--shiki-light)');
  });

  it('applies the same dark tokens from the system preference and from data-theme="dark"', () => {
    expect(declared(":root:not([data-theme='light'])")).toEqual(declared(":root[data-theme='dark']"));
    expect(Object.keys(declared(":root[data-theme='dark']")).length).toBeGreaterThan(5);
  });

  it('prints in the light theme, whatever the screen shows, without shadows', () => {
    const print = declared(':root:is([data-theme], :not([data-theme]))');
    const light = declared(':root');
    // Every token the dark theme changes is set back to its light value (the shadow, to none).
    const changed = Object.keys(declared(":root[data-theme='dark']"));

    expect(changed.length).toBeGreaterThan(5);
    expect(print).toEqual(
      Object.fromEntries(changed.map((token) => [token, token === '--fig-shadow' ? 'none' : light[token]])),
    );
  });

  it('hides on paper the controls that only work on a screen, and keeps the breadcrumb', () => {
    const start = CSS.indexOf('@media print');
    const print = CSS.slice(start);

    // Precondition: the stylesheet has a print block.
    expect(start).toBeGreaterThan(-1);

    for (const slot of [
      'navbar',
      'toc',
      'search-dialog-trigger',
      'locale-switcher',
      'appearance-trigger',
      'code-block-copy',
      'pagination',
      'share-button',
    ])
      expect(print).toContain(`[data-slot='${slot}']`);

    expect(print).not.toContain("[data-slot='breadcrumb']");
  });

  it('only styles figatellultimate components: every rule targets a data-slot (or defines tokens; keyframes aside)', () => {
    // A keyframe's steps (`from`, `to`) style no element: an animation's own, named by a rule that does.
    const rules = CSS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');

    const selectors = [...rules.matchAll(/(^|})\s*([^{}@]+?)\s*\{/g)]
      .map((m) => (m[2] ?? '').trim())
      .filter((selector) => selector !== '' && !selector.startsWith('@'));

    expect(selectors.length).toBeGreaterThan(20);
    expect(selectors.filter((selector) => !selector.startsWith(':root') && !selector.includes('data-slot'))).toEqual(
      [],
    );
  });

  it("sizes the listing options' icon at any depth, wrapped by an effect or not", () => {
    expect(propertiesOf("[data-slot='listing-options-icon'] svg")).toMatchObject({
      width: '1.25rem',
      height: '1.25rem',
    });
  });

  it('shapes every pill by the pill tokens, so that a theme reshapes them all at once', () => {
    expect(propertiesOf("[data-slot='entry-card-tag']")).toMatchObject({
      padding: 'var(--fig-pill-padding)',
      'border-radius': 'var(--fig-pill-radius)',
      'font-size': 'var(--fig-pill-font-size)',
    });
    expect(propertiesOf("[data-slot='entry-card-series-badge']")).toMatchObject({
      'min-height': 'var(--fig-pill-height)',
      'border-radius': 'var(--fig-pill-radius)',
    });
    expect(propertiesOf("[data-slot='entry-card-author']")).toMatchObject({
      'border-radius': 'var(--fig-pill-radius)',
    });
  });

  it("breaks a result's line between its trail and its date, never leaving the dot at a line's start", () => {
    // The line clips; the date, never broken, carries its dot in the gap before it, gap and pull in one unit.
    expect(propertiesOf("[data-slot='search-box-result-line']")).toMatchObject({
      'column-gap': 'var(--search-box-result-gap)',
      overflow: 'hidden',
      '--search-box-result-gap': '1rem',
    });
    expect(propertiesOf("[data-slot='search-box-result-line'] > [data-slot='search-box-result-date']")).toMatchObject({
      'margin-inline-start': 'calc(-1 * var(--search-box-result-gap))',
      'white-space': 'nowrap',
    });
  });

  it("centers the appearance's dialog, never selects the page behind it, and keeps its hovers seen", () => {
    // Centered by its margins, never a transform: Safari on iOS leaves a transformed fixed scroller unpainted.
    expect(propertiesOf("[data-slot='appearance-dialog'][role='dialog']")).toMatchObject({
      'inset-block': '0',
      height: 'fit-content',
      'margin-block': 'auto',
    });
    expect(CSS).not.toMatch(/translateX?\(-50%(, -50%)?\)/);
    expect(
      propertiesOf(
        ":root:has([data-slot='appearance-dialog']),\n:root:is([data-theme-switch], [data-site-theme-switch], [data-site-palette-switch])",
      )['user-select'],
    ).toBe('none');
    // A preview and a swatch ringed in the page's color, apart from their card hovered in the surface's; never on a
    // touch screen, which has no hover.
    expect(propertiesOf("[data-slot='appearance-preview']")['box-shadow']).toBe('0 0 0 3px var(--fig-bg)');
    expect(propertiesOf("[data-slot='appearance-swatch']")).toMatchObject({
      width: '100%',
      'max-width': '4.5rem',
    });
    expect(CSS).toMatch(
      /@media \(hover: none\), \(pointer: coarse\) \{\s*\[data-slot='appearance-preview'\] \{\s*box-shadow: none;\s*\}\s*\[data-slot='appearance-swatch'\] \{\s*box-shadow: inset 0 0 0 1px color-mix\(in srgb, var\(--fig-fg\) 22%, transparent\);/,
    );
    expect(CSS).toMatch(
      /\[data-group='brightness'\] \[data-slot='appearance-option'\]:hover \{\s*background: color-mix\(in srgb, var\(--fig-bg\)/,
    );
  });

  it('keeps selected appearance controls and palette previews visible in forced colors', () => {
    expect(SOURCE_NO_COMMENTS).toMatch(
      /@media \(forced-colors: active\)[\s\S]*\[data-group='brightness'\] \[data-slot='appearance-option'\]\[aria-pressed='true'\][\s\S]*background: Highlight;/,
    );
    expect(SOURCE_NO_COMMENTS).toMatch(
      /\[data-slot='appearance-swatch'\],\s*\[data-slot='appearance-swatch'\]::before,\s*\[data-slot='appearance-swatch'\]::after \{\s*forced-color-adjust: none;/,
    );
  });

  it("frames the appearance's dialog as the search dialog: one rule for both, every part of the frame", () => {
    for (const [search, appearance] of [
      ['search-dialog-overlay', 'appearance-overlay'],
      ['search-dialog-content', 'appearance-dialog'],
      ['search-dialog-body', 'appearance-body'],
      ['search-dialog-close', 'appearance-close'],
      ['search-dialog-close-icon', 'appearance-close-icon'],
    ] as const)
      expect(CSS).toContain(`:is([data-slot='${search}'], [data-slot='${appearance}']) {`);

    // The page dimmed and blurred behind either dialog, whatever the layout.
    expect(propertiesOf(":is([data-slot='search-dialog-overlay'], [data-slot='appearance-overlay'])")).toMatchObject({
      'backdrop-filter': 'blur(6px)',
    });
    // No look of its own: never an animation the search dialog lacks.
    expect(CSS).not.toMatch(/\[data-slot='appearance-(dialog|overlay)'\][^{]*\{[^}]*animation/);
  });

  it("zooms a card's image on hover with a mouse only, never from the keyboard nor with reduced motion @allure.label.tag:accessibility", () => {
    expect(CSS).not.toMatch(/:focus-visible\) \[data-slot='entry-card-image'\]/);
    expect(CSS).toMatch(
      /@media \(hover: hover\) and \(pointer: fine\) \{\s*\[data-slot='entry-card-media'\]:hover \[data-slot='entry-card-image'\] \{\s*transform: scale\(1\.08\);/,
    );

    const reduced = CSS.slice(
      CSS.indexOf('@media (prefers-reduced-motion: reduce)', CSS.indexOf("[data-slot='entry-card-image']")),
    );

    expect(reduced).toMatch(/\[data-slot='entry-card-image'\] \{\s*transform: none;/);
  });

  it("paints the table of contents' drawer on its fixed frame, never on its scrolling panel", () => {
    // Safari on iOS paints a scrolling box's background over its content's extent only, until it is scrolled: on a
    // short list, the drawer showed the page through it.
    expect(propertiesOf("[data-slot='toc']")).toMatchObject({
      background: 'var(--fig-bg)',
      'border-inline-end': '1px solid var(--fig-border)',
    });
    expect(propertiesOf("[data-slot='toc-panel']")['background']).toBeUndefined();
    // Precondition: the panel is the one that scrolls.
    expect(propertiesOf("[data-slot='toc-panel']")['overflow-y']).toBe('auto');
  });

  it("keeps every hover effect to a mouse or a trackpad: a touch screen's tap would leave it stuck", () => {
    // Outside the fine pointers' blocks (and the reduced motion's, which only cancels effects), nothing hovered; the
    // keyboard's focus and the states keep their effects everywhere.
    const rest = SOURCE_NO_COMMENTS.replace(
      /@media \((?:hover: hover\) and \(pointer: fine|prefers-reduced-motion: reduce)\) \{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g,
      '',
    );

    const hovered = [...rest.matchAll(/([^{}]+)\{/g)]
      .map(([, selector]) => (selector ?? '').trim())
      .filter((selector) => selector.includes(':hover'));

    // Precondition: the stylesheet does have card hover effects, in their block.
    expect(SOURCE_NO_COMMENTS).toMatch(/@media \(hover: hover\) and \(pointer: fine\) \{[^@]*:hover/);
    expect(hovered).toEqual([]);
  });

  it("keeps nothing but hover effects to a mouse or a trackpad: a control's own look shows on a touch screen too", () => {
    // A control's box once sat in the fine pointers' block with its hover: on a phone, every button lost its style.
    const blocks = [
      ...SOURCE_NO_COMMENTS.matchAll(
        /@media \(hover: hover\) and \(pointer: fine\) \{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g,
      ),
    ];

    const selectors = blocks.flatMap(([, body]) =>
      [...(body ?? '').matchAll(/([^{}]+)\{/g)].map(([, selector]) => (selector ?? '').trim()),
    );

    // Precondition: the blocks are read, with their rules.
    expect(selectors.length).toBeGreaterThan(3);
    expect(selectors.filter((selector) => !selector.includes(':hover'))).toEqual([]);
  });

  it("sizes by the visible screen (`dvh`), `vh` only before it for an older browser: a phone's address bar hides none", () => {
    // The search dialog once sat in `80vh` from `10vh`: on an iPhone, the address bar at the bottom covered its last
    // results, out of reach.
    const declarations = [...SOURCE_NO_COMMENTS.matchAll(/([\w-]+):\s*([^;{}]*);/g)].map(([, property, value]) => ({
      property: property ?? '',
      value: value ?? '',
    }));

    const unfollowed = declarations.filter(
      ({ property, value }, index) =>
        /\d(?:\.\d+)?vh\b/.test(value) &&
        !(
          declarations[index + 1]?.property === property &&
          declarations[index + 1]?.value === value.replaceAll(/(\d(?:\.\d+)?)vh\b/g, '$1dvh')
        ),
    );

    // Precondition: the stylesheet does size by the screen's height.
    expect(declarations.filter(({ value }) => value.includes('dvh')).length).toBeGreaterThan(2);
    expect(unfollowed.map(({ property, value }) => `${property}: ${value}`)).toEqual([]);
  });

  it('keeps a full-width part within its container: its padding and border inside its width', () => {
    // The facets' filter field, `width: 100%` with a padding and a border, overflowed its own menu by both.
    const rules = [...SOURCE_NO_COMMENTS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
      selector: (selector ?? '').trim(),
      body: body ?? '',
    }));

    const overflowing = rules.filter(
      ({ body }) =>
        /(?:^|[;\s])width:\s*100%/.test(body) &&
        /(?:^|[;\s])(?:padding|border)(?:-inline)?:\s*(?=\S)(?!0[;\s]|none)/.test(body) &&
        !/box-sizing:\s*border-box/.test(body),
    );

    // Precondition: some full-width parts do have a padding or a border.
    expect(
      rules.filter(({ body }) => /width:\s*100%/.test(body) && /box-sizing:\s*border-box/.test(body)).length,
    ).toBeGreaterThan(0);
    expect(overflowing.map(({ selector }) => selector)).toEqual([]);
  });

  it("keeps the search dialog to the screen: one shrinking column, a result's long word breaks", () => {
    expect(
      propertiesOf(":is([data-slot='search-dialog-content'], [data-slot='appearance-dialog'])")[
        'grid-template-columns'
      ],
    ).toBe('minmax(0, 1fr)');
    expect(CSS).toMatch(
      /\n\[data-slot='search-box'\] \{\s*display: grid;\s*grid-template-columns: minmax\(0, 1fr\);[^}]*min-width: 0;[^}]*overflow-wrap: anywhere;/,
    );
    expect(propertiesOf("[data-slot='search-box-field']")['min-width']).toBe('0');
  });

  it('frames the search filter as one tray, its toggles keeping their width when pressed', () => {
    const tray = propertiesOf("[data-slot='search-box-collections']");
    const pressed = propertiesOf("[data-slot='search-box-collection'][data-state='on']");

    expect(tray['border']).toBe('1px solid var(--fig-border)');
    expect(tray['background']).toBe('var(--fig-surface)');
    expect(propertiesOf("[data-slot='search-box-collection']::before")['opacity']).toBe('0.35');
    expect(propertiesOf("[data-slot='search-box-collection'][data-state='on']::before")).toEqual({ opacity: '1' });
    expect(Object.keys(pressed).sort()).toEqual(['background', 'border-color', 'color']);
  });

  it("gives the search field and results the dialog's whole width on a desktop, with a floating close button that stays put while scrolling; keeps the inline close button on a narrow screen", () => {
    expect(
      propertiesOf(":is([data-slot='search-dialog-content'], [data-slot='appearance-dialog'])")['overflow-y'],
    ).toBeUndefined();
    expect(propertiesOf(":is([data-slot='search-dialog-body'], [data-slot='appearance-body'])")['overflow-y']).toBe(
      'auto',
    );
    expect(propertiesOf(":is([data-slot='search-dialog-close'], [data-slot='appearance-close'])")).toMatchObject({
      position: 'absolute',
      'inset-block-start': '-1.125rem',
      'inset-inline-end': '-1.125rem',
      'border-radius': 'var(--fig-radius)',
      background: 'var(--fig-bg)',
      color: 'var(--fig-muted)',
    });

    const narrow = CSS.slice(
      CSS.indexOf(
        '@media (max-width: 36rem)',
        CSS.indexOf(":is([data-slot='search-dialog-content'], [data-slot='appearance-dialog']) {"),
      ),
    );

    const block = narrow.slice(0, narrow.indexOf('\n}\n'));

    expect(block).toMatch(/\[data-slot='appearance-dialog'\]\) \{[^}]*overflow-y: auto;/);
    expect(block).toMatch(/\[data-slot='appearance-close'\]\) \{[^}]*background: transparent;/);
    expect(block).toMatch(/\[data-slot='search-box-field'\] \{\s*margin-inline-end:/);
  });

  it("takes a compact navbar's closed menu out of the layout: no empty line under the toggle", () => {
    expect(CSS).toMatch(
      /\[data-slot='navbar'\]\[data-compact\]:not\(\[data-measuring\]\)\[data-state='closed'\] \[data-slot='navbar-menu'\] \{\s*display: none;/,
    );
  });

  it('keeps a code block left to right, its copy button included, whatever the page reads', () => {
    expect(propertiesOf("[data-slot='code-block']")['direction']).toBe('ltr');
  });

  it("turns the navbar's two-line toggle into a cross while its menu is open, still with reduced motion @allure.label.tag:accessibility", () => {
    // Two lines, the icon's own box drawing none.
    expect(propertiesOf("[data-slot='navbar-toggle-icon']")['background']).toBe('none');
    expect(CSS).toMatch(
      /\[data-slot='navbar-toggle'\]\[aria-expanded='true'\] \[data-slot='navbar-toggle-icon'\]::before \{\s*transform: translateY\(0\) rotate\(45deg\);/,
    );
    expect(CSS).toMatch(
      /\[data-slot='navbar-toggle'\]\[aria-expanded='true'\] \[data-slot='navbar-toggle-icon'\]::after \{\s*transform: translateY\(0\) rotate\(-45deg\);/,
    );
    // The motion only where it is welcome: the cross itself shows either way.
    expect(CSS).toMatch(
      /@media \(prefers-reduced-motion: no-preference\) \{\s*\[data-slot='navbar-toggle-icon'\]::before,\s*\[data-slot='navbar-toggle-icon'\]::after \{\s*transition: transform 150ms ease;/,
    );
  });

  it("sets a compact navbar's extras at the end of the toggle's line, the toggle at its start", () => {
    // At the line's end in the reading direction: a logical margin, right to left too.
    expect(CSS).toMatch(
      /\[data-slot='navbar'\]\[data-compact\]:not\(\[data-measuring\]\) \[data-slot='navbar-extras'\] \{\s*margin-inline-start: auto;/,
    );
  });

  it('turns the navbar compact by its measure, never by a screen width', () => {
    // Whole, it never wraps: too many links turn it compact (`navbar.tsx`), not into two lines.
    expect(propertiesOf("[data-slot='navbar']")['flex-wrap']).toBe('nowrap');
  });

  it("shows the pagination's narrow layout on a narrow screen only, and tells its ellipses so", () => {
    const narrow = CSS.slice(
      CSS.indexOf('@media (max-width: 36rem)', CSS.indexOf("[data-slot='pagination-item'][data-layout='narrow']")),
    );

    const block = narrow.slice(0, narrow.indexOf('\n}\n'));

    expect(propertiesOf("[data-slot='pagination-item'][data-layout='narrow']")).toEqual({ display: 'none' });
    expect(block).toMatch(/\[data-slot='pagination-content'\] \{\s*--fig-pagination-layout: narrow;/);
    expect(block).toMatch(/\[data-slot='pagination-item'\]\[data-layout='wide'\] \{\s*display: none;/);
    expect(block).toMatch(/\[data-slot='pagination-item'\]\[data-layout='narrow'\] \{\s*display: list-item;/);
  });

  it("shows the pagination's step icons alone on a narrow screen, their labels hidden but still read", () => {
    const narrow = CSS.slice(
      CSS.indexOf('@media (max-width: 36rem)', CSS.indexOf("[data-slot='pagination-step-icon']")),
    );

    expect(CSS).toMatch(/\[data-slot='pagination-step-icon'\] \{\s*display: none;/);
    expect(narrow).toMatch(/\[data-slot='pagination-step-icon'\] \{\s*display: inline-flex;/);

    // Visually hidden, never `display: none`: the label stays the link's accessible name.
    const label =
      /\[data-slot='pagination-step-icon'\] \+ \[data-slot='pagination-step-label'\] \{([^}]*)\}/.exec(narrow)?.[1] ??
      '';

    expect(label).toContain('clip-path: inset(50%);');
    expect(label).not.toContain('display: none');
  });

  it('styles the page select as the sort select, part for part', () => {
    for (const part of ['trigger', 'content', 'item', 'icon', 'indicator']) {
      const count = (select: string) => CSS.split(`[data-slot='${select}-select-${part}']`).length - 1;

      // Precondition: the sort select's part is styled.
      expect(count('sort'), part).toBeGreaterThan(0);
      expect(count('page'), part).toBeGreaterThanOrEqual(count('sort'));
    }
  });

  it("shows the search shortcut but on a touch screen, the reader's keys alone", () => {
    expect(propertiesOf("[data-slot='search-dialog-shortcut']")['display']).toBe('inline-block');
    expect(CSS).toMatch(/@media \(pointer: coarse\) \{\s*\[data-slot='search-dialog-shortcut'\] \{\s*display: none;/);
    // A compact navbar has no room for it: its search button alone, beside the other controls.
    expect(CSS).toMatch(
      /\[data-slot='navbar'\]\[data-compact\]:not\(\[data-measuring\]\) \[data-slot='search-dialog-shortcut'\] \{\s*display: none;/,
    );
    // Without a mark (no script, no JavaScript): the keys of most readers.
    expect(CSS).toMatch(
      /\[data-slot='search-dialog-shortcut'\]:not\(\[data-platform='mac'\]\) \[data-platform='mac'\],\s*\[data-slot='search-dialog-shortcut'\]\[data-platform='mac'\] \[data-platform='other'\] \{\s*display: none;/,
    );
  });

  it("draws a spoken search placeholder where the native one shows: the input's cell, its padding, never clicked", () => {
    const input = propertiesOf("[data-slot='search-box-input']");
    const placeholder = propertiesOf("[data-slot='search-box-placeholder']");

    expect(propertiesOf("[data-slot='search-box-input-frame']")['display']).toBe('grid');
    expect(input['grid-area']).toBe('1 / 1');
    expect(placeholder['grid-area']).toBe('1 / 1');
    expect(`0 ${placeholder['padding-inline'] ?? ''}`).toBe(input['padding']);
    expect(placeholder['pointer-events']).toBe('none');
  });

  it("docks the table of contents at the width its component reads: one breakpoint, the stylesheet's and the code's", () => {
    // A media query cannot read a custom property: the layout and the component name the same query.
    expect(
      [...SOURCE_NO_COMMENTS.matchAll(/@media (\(min-width: \d+rem\)) \{\s*\[data-slot='toc'\]/g)].map(([, m]) => m),
    ).toEqual([TOC_WIDE_MEDIA]);
  });

  it('turns every transition of a settling navbar off, the generic ones included, its pseudo-elements too', () => {
    expect(
      propertiesOf(
        "[data-slot='navbar'][data-settling],\n[data-slot='navbar'][data-settling]::before,\n[data-slot='navbar'][data-settling]::after",
      ),
    ).toEqual({
      transition: 'none',
    });
  });

  it('keeps focus visible on every component @allure.label.tag:accessibility', () => {
    expect(CSS).toMatch(/\[data-slot\]:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--fig-accent\)/);
  });

  it('stretches pager links to equal height with vertically centered content and keeps progress centered @allure.label.tag:layout', () => {
    expect(propertiesOf("[data-slot='pager']")['align-items']).toBe('stretch');
    expect(propertiesOf("[data-slot='pager-link']")['align-content']).toBe('center');
    expect(propertiesOf("[data-slot='pager-progress']")['align-self']).toBe('center');
  });

  it('bundles all partials into the fig.ui cascade layer via Lightning CSS', () => {
    const bundled = Buffer.from(bundle({ filename: ENTRY_PATH, minify: false }).code).toString('utf8');

    expect(bundled).toContain('@layer fig.ui {');
    expect(bundled).toContain('@layer fig.effects, fig.base, fig.layout, fig.palette;');
    expect(bundled).toContain('@property --fig-horizon');
  });
});
