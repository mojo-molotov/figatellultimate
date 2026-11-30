/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/** A stylesheet, comments removed, media blocks kept. */
const sourceOf = (name: string): string =>
  readFileSync(join(import.meta.dirname, '..', `${name}.css`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Every rule's selector and body, whitespace collapsed. */
const rulesOf = (source: string) =>
  [...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
    selector: (match[1] ?? '').replace(/\s+/g, ' ').trim(),
    body: (match[2] ?? '').replace(/\s+/g, ' ').trim(),
  }));

/** A selector list's selectors: split on the commas outside parentheses. */
function selectorsOf(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';

  for (const char of list) {
    if (char === '(') depth += 1;

    if (char === ')') depth -= 1;

    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += char;
  }

  parts.push(current.trim());

  return parts;
}

/** The media blocks of a stylesheet: each one's condition and body. */
const mediaOf = (source: string) =>
  [...source.matchAll(/@media ([^{]+)\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].map(([, condition, body]) => ({
    condition: (condition ?? '').trim(),
    body: body ?? '',
  }));

const gateOf = (theme: string): string => `:root:where(:not([data-site-theme]), [data-site-theme='${theme}'])`;

/** The theme's looks, written once and replayed on every theme. */
describe.each([
  { theme: 'maquis', effects: true },
  { theme: 'calanque', effects: false },
  { theme: 'scandola', effects: true },
])('the $theme theme', ({ theme, effects }) => {
  const source = sourceOf(theme);
  // The rules themselves, not a media block's own line (`@media … {` is parsed with the first rule inside it).
  const rules = rulesOf(source).map((rule) => ({ ...rule, selector: rule.selector.replace(/^@media[^{]*$/, '') }));
  const gate = gateOf(theme);

  it("shows its own option of the site's theme picker as chosen from the first paint, before any script runs", () => {
    const own = rules.find(({ selector }) => selector === `${gate} [data-slot='site-theme-option'][value='${theme}']`);

    expect(own?.body).toBe('border-color: var(--fig-accent); color: var(--fig-accent);');
  });

  it("dresses a post's series box as one of its own panels: a surface, a shadow or a frosted glass", () => {
    expect(
      rules.some(
        (rule) =>
          selectorsOf(rule.selector).some((selector) => selector.endsWith("[data-slot='series']")) &&
          /(^|; )(background|box-shadow|backdrop-filter):/.test(rule.body),
      ),
    ).toBe(true);
  });

  it('never animates the navbar while it settles around a measurement: a resize keeps a detached bar where it floats', () => {
    for (const rule of rules)
      if (/(^|; )transition:/.test(rule.body))
        for (const selector of selectorsOf(rule.selector))
          if (/\[data-slot='navbar'\](?![-\w])/.test(selector))
            expect(selector.includes(':not([data-settling])'), selector).toBe(true);
  });

  it('never fixes a cramped navbar, nor reserves its height: it stays in the page, as on a phone', () => {
    for (const rule of rules)
      for (const selector of selectorsOf(rule.selector))
        if (
          /(^|; )(position: fixed|padding-block-start:)/.test(rule.body) &&
          /\[data-slot='navbar'\]:not\(\[data-compact\]\)/.test(selector)
        )
          expect(selector.includes(':not([data-cramped])'), selector).toBe(true);
  });

  it('detaches the navbar only where its links fit the detached bar: a cramped one stays in the page', () => {
    for (const rule of rules)
      for (const selector of selectorsOf(rule.selector))
        // The bar's detached look: `[data-scrolled]` on the navbar itself, never inside a `:not(…)`.
        if (/\[data-slot='navbar'\][^ ]*[^(]\[data-scrolled\]/.test(selector))
          expect(selector.includes(':not([data-cramped])'), selector).toBe(true);
  });

  it('gates every rule: it applies alone, or when data-site-theme names it', () => {
    // Precondition: the theme has rules.
    expect(rules.length).toBeGreaterThan(3);

    for (const rule of rules)
      for (const selector of selectorsOf(rule.selector)) expect(selector.startsWith(gate), selector).toBe(true);
  });

  it('gives the same dark looks from the system preference and from data-theme="dark"', () => {
    const fromSystem = rules.filter((rule) => rule.selector.startsWith(`${gate}:not([data-theme='light'])`));

    // Precondition: the theme has dark looks.
    expect(fromSystem.length).toBeGreaterThan(0);

    for (const rule of fromSystem) {
      const forced = rule.selector.replaceAll(`${gate}:not([data-theme='light'])`, `${gate}[data-theme='dark']`);

      expect(rules.find((candidate) => candidate.selector === forced)?.body, forced).toBe(rule.body);
    }
  });

  it(effects ? 'shows the effects on a screen, in the dark theme only' : 'shows no effect', () => {
    const showing = mediaOf(source).filter(({ body }) =>
      /\[data-slot='(cursor-glow|sparkles)'\][^{]*\{[^}]*display: block/.test(body),
    );

    expect(showing.length > 0).toBe(effects);

    for (const { condition, body } of showing) {
      expect(condition).toMatch(/^screen and /);
      expect(body).toMatch(/\[data-theme='dark'\]|:not\(\[data-theme='light'\]\)/);
    }
  });
});

describe('base.css', () => {
  const source = sourceOf('base');
  const rules = rulesOf(source);

  it("wraps the site theme picker's options as one item: all beside its label, or all on the next line", () => {
    const options = rulesOf(sourceOf('base')).find((rule) => rule.selector === "[data-slot='site-theme-options']");

    expect(options?.body).toContain('display: flex;');
    expect(options?.body).toContain('flex-wrap: wrap;');
    expect(options?.body).toContain('min-width: 0;');
  });
  it('is shared: no theme gate, no color of its own outside the print margins', () => {
    // No gate (`[data-site-theme='…']`): the change of theme's own mark (`data-site-theme-switch`) is shared.
    expect(source).not.toMatch(/\[data-site-theme=/);
    expect(source.slice(0, source.indexOf('@page'))).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
  });

  it('blurs the page from one theme to the next, on a desktop only, never with reduced motion, in longhands', () => {
    // A mouse or a trackpad, motion allowed: never on a touch screen.
    const start = source.indexOf(
      '@media screen and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    const motion = source.slice(start);

    // Precondition: the blur sits in that block.
    expect(start).toBeGreaterThan(-1);

    // The old page blurs away; the new one shows as a blur and sharpens.
    expect(motion).toMatch(
      /:root\[data-site-theme-switch\]::view-transition-old\(root\) \{[^}]*animation-name: fig-blur-away;/,
    );
    expect(motion).toMatch(
      /:root\[data-site-theme-switch\]::view-transition-new\(root\) \{[^}]*animation-name: fig-blur-back;/,
    );
    expect(motion).toMatch(/animation-duration: 1800ms;/);
    // The page holds still while it plays: no scrolling, the scrollbar's gutter kept (one width).
    expect(motion).toMatch(/:root\[data-site-theme-switch\] \{\s*overflow: hidden;\s*scrollbar-gutter: stable;/);
    // A shorthand without a name: minifiers rewrite it to a zero duration, and the blur never plays.
    expect(motion.slice(0, motion.indexOf('@keyframes fig-blur-away'))).not.toMatch(/animation: /);
  });

  it("centers a compact card's tags on its authors, side by side: the authors' margin above them dropped", () => {
    const body = rules.find(
      (rule) => rule.selector === "main:is([data-folder='category'], [data-listing]) [data-slot='entry-card-authors']",
    )?.body;

    expect(body).toBe('margin-block-start: 0;');
    expect(
      rules.find(
        (rule) => rule.selector === "main:is([data-folder='category'], [data-listing]) [data-slot='entry-card-body']",
      )?.body,
    ).toContain('align-items: center;');
  });

  it('keeps inline code left to right, isolated from a right-to-left sentence around it', () => {
    const body = rules.find((rule) => rule.selector === ":not(pre) > [data-slot='mdx-code']")?.body ?? '';

    expect(body).toContain('direction: ltr;');
    expect(body).toContain('unicode-bidi: isolate;');
  });

  it("hovers with a mouse or a trackpad only; a heading's link icon on hover and on keyboard focus, none on touch", () => {
    const rest = source.replace(
      /@media \((?:hover: hover\) and \(pointer: fine|prefers-reduced-motion: reduce)\) \{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g,
      '',
    );
    const hovered = [...rest.matchAll(/([^{}]+)\{/g)]
      .map(([, selector]) => (selector ?? '').trim())
      .filter((selector) => selector.includes(':hover'));
    const mark = (state: string) =>
      source.includes(
        `:is([data-slot='mdx-h2'], [data-slot='mdx-h3'], [data-slot='mdx-h4']) > [data-slot='mdx-a']:${state}::after {`,
      );

    expect(hovered).toEqual([]);
    // Heroicons' link icon, as a mask: a tap on a touch screen follows the heading's link, no mark needed there.
    expect(source).toMatch(/--fig-heading-link-icon: url\("data:image\/svg\+xml,[^"]*M13\.19 8\.688/);
    expect(mark('focus-visible') && mark('hover')).toBe(true);
    expect(source).not.toContain("content: '#'");
  });

  it("sets a listing's and the blog's pagination, below the cards, at the end of the line on every screen", () => {
    const body = (selector: string) => rules.find((rule) => rule.selector === selector)?.body;
    const narrow = mediaOf(source)
      .filter(({ condition }) => condition === '(max-width: 36rem)')
      .map(({ body: rule }) => rule.replace(/\s+/g, ' '))
      .join(' ');

    // Not a phone's alone: no longer in its narrow block.
    expect(narrow).not.toContain("~ [data-slot='pagination'] [data-slot='pagination-content']");
    // On every screen: under the thumb on a phone, at the end of the cards' column on a desktop.
    expect(body("[data-slot='listing-cards'] ~ [data-slot='pagination'] [data-slot='pagination-content']")).toBe(
      'justify-content: flex-end;',
    );
    expect(
      body(
        ":is([data-slot='folder-list'], [data-slot='folder-section']) ~ [data-slot='pagination'] [data-slot='pagination-content']",
      ),
    ).toBe('justify-content: flex-end;');
  });

  it('reveals the footer on a desktop only: on a touch screen, it scrolls in as any content', () => {
    const touch = mediaOf(source).find(({ condition }) => condition === '(hover: none), (pointer: coarse)');

    // Precondition: the block exists, so that its body is read.
    expect(touch).toBeDefined();
    expect(touch?.body.replace(/\s+/g, ' ')).toContain(
      "[data-slot='reveal']:has([data-slot='site-footer']) > [data-slot='reveal-content'] { animation: none; }",
    );
  });

  it("shows the 404's backdrop in the dark theme only, chosen or the system's: too faint to see on a light page", () => {
    const body = (selector: string) => rules.find((rule) => rule.selector === selector)?.body ?? '';
    const backdrop = "main[data-page='not-found'] [data-slot='backdrop']";
    const system = mediaOf(source).find(({ condition }) => condition === '(prefers-color-scheme: dark)');

    expect(body(backdrop)).toBe('display: none;');
    expect(body(`:root[data-theme='dark'] ${backdrop}`)).toBe('display: block;');
    expect(system?.body.replace(/\s+/g, ' ')).toContain(
      `:root:not([data-theme='light']) ${backdrop} { display: block; }`,
    );
  });

  it("sets a folder page's compact pagination on its title's line, at its end, a phone's included", () => {
    const body = (selector: string) => rules.find((rule) => rule.selector === selector)?.body ?? '';

    // One line, never wrapping: the title wraps within its room, the select keeps its own.
    expect(body("[data-slot='folder-heading']")).toMatch(/display: flex;.*justify-content: space-between;/);
    expect(body("[data-slot='folder-heading']")).not.toMatch(/flex-wrap: wrap/);
    expect(body("[data-slot='folder-heading'] > :is(h1, h2)")).toBe(
      'min-width: 0; margin: 0; overflow-wrap: anywhere;',
    );
    expect(body("[data-slot='folder-heading'] > [data-slot='page-select-trigger']")).toBe(
      'flex: none; margin-inline-start: auto;',
    );
  });

  it('sets a category\'s full pagination on its last "see more" line, at its end, below it on a phone', () => {
    const body = (selector: string) => rules.find((rule) => rule.selector === selector)?.body ?? '';

    // At the line's top: the link sits as in every other section, the taller pagination beside it moving it not.
    expect(body("[data-slot='folder-end']")).toMatch(
      /display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between;/,
    );
    expect(body("[data-slot='folder-end'] > [data-slot='pagination']")).toBe('margin-inline-start: auto;');
    expect(source).toMatch(
      /@media \(max-width: 36rem\) \{\s*\[data-slot='folder-end'\] > \[data-slot='pagination'\] \{\s*flex-basis: 100%;/,
    );
  });

  it("keeps a section's heading its h2's spacing when the compact pagination shares its line", () => {
    const body = (selector: string) => rules.find((rule) => rule.selector === selector)?.body;

    expect(body("[data-slot='folder-section'] > [data-slot='folder-heading']")).toBe(
      'margin-block: 0.83em; font-size: 1.5em;',
    );
    expect(
      body("[data-slot='folder-section'] > [data-slot='folder-heading'] > [data-slot='page-select-trigger']"),
    ).toBe('font-size: 1rem;');
  });

  it("sets the compact pagination at the toolbar's other end, apart from the filters", () => {
    expect(
      rules.find((rule) => rule.selector === "[data-slot='listing-toolbar'] > [data-slot='page-select-trigger']")?.body,
    ).toBe('margin-inline-start: auto;');
  });

  it("shows a section list's spinner while a batch loads, still with reduced motion", () => {
    const reduced = mediaOf(source)
      .filter(({ condition }) => condition === '(prefers-reduced-motion: reduce)')
      .map(({ body: block }) => block.replace(/\s+/g, ' '))
      .join(' ');

    expect(rules.find((rule) => rule.selector === "[data-slot='section-list-spinner']")?.body).toContain(
      'visibility: hidden;',
    );
    expect(
      rules.find(
        (rule) =>
          rule.selector ===
          "[data-slot='section-list-status'][data-status='loading'] > [data-slot='section-list-spinner']",
      )?.body,
    ).toContain('fig-section-spin 700ms linear infinite');
    expect(reduced).toContain(
      "[data-slot='section-list-status'][data-status='loading'] > [data-slot='section-list-spinner'] { animation: fig-section-appear 1ms linear 150ms forwards; }",
    );
  });

  it("compacts a category's previews, a listing's cards keeping their size; tags and authors side by side in both", () => {
    // The folder pages' rules on cards: their size a category's alone, never a listing's.
    const cards = rules.filter(
      (rule) => /^main(\[data-|:is\()/.test(rule.selector) && rule.selector.includes("[data-slot='entry-card"),
    );
    const shared = "main:is([data-folder='category'], [data-listing]) ";
    const sized = cards.filter((rule) => !rule.selector.startsWith(shared));

    // Precondition: both kinds are styled here.
    expect(sized.length).toBeGreaterThan(3);
    expect(cards.length).toBeGreaterThan(sized.length);

    for (const rule of sized)
      expect(rule.selector.startsWith("main[data-folder='category'] "), rule.selector).toBe(true);

    expect(
      rules.find((rule) => rule.selector === "main[data-folder='category'] [data-slot='entry-card-title']")?.body,
    ).toBe('--entry-card-title-lines: 1;');
    // The tags and the authors on one line, a category's previews and every listing's cards alike.
    expect(rules.find((rule) => rule.selector === `${shared}[data-slot='entry-card-body']`)?.body).toMatch(
      /grid-template-columns: minmax\(0, 1fr\) auto;/,
    );
  });

  it('hides the effects, for a theme to show them', () => {
    expect(rules.find((rule) => rule.selector === "[data-slot='sparkles'], [data-slot='cursor-glow']")?.body).toBe(
      'display: none;',
    );
  });

  it("styles the MDX elements, the headings in the theme's font", () => {
    expect(rules.some((rule) => rule.selector.includes("[data-slot='mdx-h1']"))).toBe(true);
    expect(source).toMatch(/font-family: var\(--fig-heading-font, inherit\)/);
  });

  it('prints the article alone: no footer, no listing controls, no transition caught halfway', () => {
    const print = source.slice(source.indexOf('@media print'));

    for (const hidden of [
      "[data-slot='site-footer']",
      "[data-slot='listing-toolbar']",
      "[data-slot='listing-controls']",
    ])
      expect(print).toContain(hidden);

    expect(print).toMatch(/transition: none/);
    expect(print).toContain("a[href^='http']::after");
  });

  it("prints the page's title top right, its address bottom left and its number bottom right", () => {
    const page = source.slice(source.indexOf('@page'));

    expect(page).toMatch(/@top-right\s*\{[^}]*content: var\(--fig-print-title/);
    expect(page).toMatch(/@bottom-left\s*\{[^}]*content: var\(--fig-print-url/);
    expect(page).toMatch(/@bottom-right\s*\{[^}]*content: counter\(page\) ' \/ ' counter\(pages\)/);
  });
});

describe('maquis.css', () => {
  const source = sourceOf('maquis');
  const rules = rulesOf(source);
  const forced = `${gateOf('maquis')}[data-theme='dark']`;
  const dark = (selector: string) => rules.find((rule) => rule.selector === `${forced} ${selector}`)?.body ?? '';

  it('frosts every table row in the dark theme: both tints glass, never a transparent row over the glow', () => {
    expect(dark("[data-slot='mdx-table'] > table")).toContain('backdrop-filter: blur(');
    expect(dark("[data-slot='mdx-tr']")).toBe('background: var(--glass-bg);');
    expect(dark("[data-slot='mdx-tr']:nth-child(even)")).toMatch(
      /^background: color-mix\(in srgb, var\(--fig-surface\) \d+%, transparent\);$/,
    );
  });

  it('frosts the code blocks in the dark theme: thin glass, a strong blur, a light edge on top', () => {
    const body = dark("[data-slot='code-block-pre'].shiki");

    expect(body).toMatch(/background-color: color-mix\(in srgb, var\(--shiki-dark-bg\) 60%, transparent\);/);
    expect(body).toContain('backdrop-filter: blur(16px);');
    expect(body).toMatch(/box-shadow: inset 0 1px 0 /);
  });

  it("prints its glass plain: no blur, no lit edge, the tables' rows plain", () => {
    // Whitespace collapsed: the formatter wraps long selectors.
    const print = source.slice(source.indexOf('@media print')).replace(/\s+/g, ' ');

    expect(print).toMatch(/\[data-slot='mdx-table'\] > table \{ -webkit-backdrop-filter: none; backdrop-filter: none;/);
    expect(print).toMatch(/\[data-slot='code-block-pre'\]\.shiki \{[^}]*box-shadow: none;/);
    expect(print).toMatch(/\[data-slot='mdx-tr'\] \{ background: none;/);
  });
});

/** The WCAG contrast ratio of two `#rrggbb` colors. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((at) => {
      const channel = Number.parseInt(hex.slice(at, at + 2), 16) / 255;

      return channel <= 0.039_28 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [lighter = 0, darker = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);

  return (lighter + 0.05) / (darker + 0.05);
}

describe('calanque.css', () => {
  const rules = rulesOf(sourceOf('calanque'));
  const gate = gateOf('calanque');
  const tokensOf = (selector: string): Readonly<Record<string, string>> =>
    Object.fromEntries(
      [
        ...(rules.find((rule) => rule.selector.endsWith(selector))?.body ?? '').matchAll(/(--fig-[\w-]+): ([^;]+);/g),
      ].map(([, name, value]) => [name ?? '', value ?? '']),
    );
  const palettes = {
    light: tokensOf(gate),
    dark: tokensOf(`${gate}[data-theme='dark']`),
    print: tokensOf(`${gate}:is([data-theme], :not([data-theme]))`),
  };

  it.each(Object.entries(palettes))(
    'reads in its %s palette: text, muted text and links at least 4.5:1 on the page (WCAG AA)',
    (_, tokens) => {
      const bg = tokens['--fig-bg'] ?? '';

      // Precondition: the palette sets the page's background.
      expect(bg).toMatch(/^#[0-9a-f]{6}$/);

      for (const name of ['--fig-fg', '--fig-muted', '--fig-accent'])
        expect(contrast(tokens[name] ?? bg, bg), name).toBeGreaterThanOrEqual(4.5);
    },
  );

  // A light accent on a dark page differs from the light text by its hue more than by its lightness: a lower bar.
  it.each([
    ['light', palettes.light, 2.5],
    ['dark', palettes.dark, 1.8],
  ] as const)(
    'sets its %s accent apart from the text (the current page in the navbar): at least %d:1',
    (_, tokens, ratio) => {
      expect(contrast(tokens['--fig-accent'] ?? '', tokens['--fig-fg'] ?? '')).toBeGreaterThanOrEqual(ratio);
    },
  );

  it('keeps a pressed theme toggle in its hover blend while it switches: the same color as every bar control hovered', () => {
    const hover = rules.find((rule) =>
      rule.selector.includes("[data-slot='theme-toggle'], [data-slot='search-dialog-trigger']):hover"),
    )?.body;
    const pressed = rules.find((rule) =>
      rule.selector.endsWith("[data-slot='navbar'] [data-slot='theme-toggle'][data-switching][data-hovered]"),
    )?.body;

    // Precondition: the bar's controls have a hover blend.
    expect(hover).toMatch(/^background: #[0-9a-f]{6};$/);
    expect(pressed).toBe(hover);
  });
  it("prints ink on white, whatever the screen's theme", () => {
    expect(palettes.print['--fig-bg']).toBe('#ffffff');
  });

  it("rounds the desktop search dialog's floating close button to match its pill controls, leaving narrow screens alone", () => {
    const wide = mediaOf(sourceOf('calanque')).find(({ condition }) => condition === '(min-width: 36.01rem)');

    expect(wide?.body.replace(/\s+/g, ' ').trim()).toBe(
      `${gate} [data-slot='search-dialog-close'] { border-radius: 999px; }`,
    );
  });

  it('sets tag and author pills inside dark cards on a background distinct from the elevated card surface', () => {
    const pills = rules.find(
      (rule) =>
        rule.selector.startsWith(`${gate}[data-theme='dark'] [data-slot='entry-card'] :is(`) &&
        rule.selector.includes("[data-slot='entry-card-tag']") &&
        rule.selector.includes("[data-slot='entry-card-author']"),
    );

    expect(pills?.body).toBe('background: var(--fig-bg);');
  });

  it('tints the browser scrollbar with its primary accent color', () => {
    expect(rules.find((rule) => rule.selector === gate)?.body).toContain(
      'scrollbar-color: var(--fig-accent) var(--fig-bg);',
    );
  });

  it('replaces the default sunset/sunrise with a rising and ebbing oceanic tide transition', () => {
    const calanque = sourceOf('calanque');

    expect(calanque).toContain('animation-name: fig-tide-rise;');
    expect(calanque).toContain('animation-name: fig-tide-ebb, fig-tide-surface;');
    expect(calanque).toContain('at 50% 125%');
    expect(calanque).not.toMatch(/\banimation: /);
  });
});

describe('scandola.css', () => {
  const source = sourceOf('scandola');
  const rules = rulesOf(source);
  const gate = gateOf('scandola');
  const tokensOf = (selector: string): Readonly<Record<string, string>> =>
    Object.fromEntries(
      [
        ...(rules.find((rule) => rule.selector.endsWith(selector))?.body ?? '').matchAll(/(--fig-[\w-]+): ([^;]+);/g),
      ].map(([, name, value]) => [name ?? '', value ?? '']),
    );
  const palettes = {
    light: tokensOf(gate),
    dark: tokensOf(`${gate}[data-theme='dark']`),
    print: tokensOf(`${gate}:is([data-theme], :not([data-theme]))`),
  };

  it.each(Object.entries(palettes))(
    'reads in its %s palette: text, muted text and links at least 4.5:1 on the page (WCAG AA)',
    (_, tokens) => {
      const bg = tokens['--fig-bg'] ?? '';

      expect(bg).toMatch(/^#[0-9a-f]{6}$/);

      for (const name of ['--fig-fg', '--fig-muted', '--fig-accent'])
        expect(contrast(tokens[name] ?? bg, bg), name).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each([
    ['light', palettes.light, 2.5],
    ['dark', palettes.dark, 1.8],
  ] as const)(
    'sets its %s accent apart from the text (the current page in the navbar): at least %d:1',
    (_, tokens, ratio) => {
      expect(contrast(tokens['--fig-accent'] ?? '', tokens['--fig-fg'] ?? '')).toBeGreaterThanOrEqual(ratio);
    },
  );

  it("starts the table of contents' drawer under the attached navbar, by the height its header reserves for it", () => {
    const reserved = rules.find((rule) =>
      rule.selector.endsWith("header:has(> [data-slot='navbar']:not([data-compact]):not([data-cramped]))"),
    )?.body;
    const drawer = rules.find((rule) =>
      rule.selector
        .replace(/\(\s+/g, '(')
        .replace(/\s+\)/g, ')')
        .endsWith(
          "[data-layout='article']:has(> header > [data-slot='navbar']:not([data-compact]):not([data-cramped]):not([data-scrolled])) > [data-slot='toc']",
        ),
    )?.body;
    const height = /padding-block-start: ([^;]+);/.exec(reserved ?? '')?.[1];

    // Precondition: the header reserves the attached bar's height.
    expect(height).toBeDefined();
    expect(drawer).toBe(`inset-block-start: ${height ?? ''};`);
    // Only while the drawer is a drawer: docked from 80rem on, it sits in its column under the header already.
    expect(
      mediaOf(source).some(
        ({ condition, body }) =>
          condition.includes('(width < 80rem)') && body.includes(':not([data-cramped]):not([data-scrolled])'),
      ),
    ).toBe(true);
  });
  it("prints ink on white, whatever the screen's theme", () => {
    expect(palettes.print['--fig-bg']).toBe('#ffffff');
  });

  it('expands the layout into fluid full-width adaptive grids with uniform cards and a wide reading stage', () => {
    expect(rules.find((rule) => rule.selector === `${gate} main`)?.body).toContain('max-width: none;');
    expect(source).toContain('grid-template-columns: repeat(4, minmax(0, 1fr));');
    expect(source).toContain('grid-template-columns: repeat(3, minmax(0, 1fr));');
    expect(source).not.toContain('translateY(');
    expect(source).not.toContain('span 2');
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='folder-list'] > li:has(> h2)`)?.body).toContain(
      'grid-column: 1 / -1;',
    );
    expect(rules.find((rule) => rule.selector === `${gate} [data-layout='article'] > main`)?.body).toContain(
      'max-width: none;',
    );
    expect(rules.find((rule) => rule.selector === `${gate} [data-layout='article']`)?.body).toContain(
      'grid-template-columns: minmax(0, 1fr) var(--scandola-toc-col, 16rem);',
    );
    expect(rules.find((rule) => rule.selector === `${gate} [data-layout='article']`)?.body).toContain(
      'overflow-x: clip;',
    );
    expect(
      rules.find((rule) => rule.selector === `${gate} [data-layout='article'] > [data-slot='toc']`)?.body,
    ).toContain('grid-column: 2; grid-row: 2; justify-self: end;');
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='toc']`)?.body).toContain('inset-inline-end: 0;');
  });

  it('contrasts tag/author pills and listing controls against elevated surfaces in dark mode', () => {
    const pills = rules.find(
      (rule) =>
        rule.selector.startsWith(`${gate}[data-theme='dark'] [data-slot='entry-card'] :is(`) &&
        rule.selector.includes("[data-slot='entry-card-tag']") &&
        rule.selector.includes("[data-slot='entry-card-author']"),
    );
    const controls = rules.find((rule) =>
      rule.selector.startsWith(`${gate}[data-theme='dark'] [data-slot='listing-controls'] :is(`),
    );

    expect(pills?.body).toContain('background: var(--fig-bg);');
    expect(controls?.body).toBe('background: var(--fig-bg);');
  });

  it('mirrors the folder-more arrow in RTL layouts', () => {
    const rtl = rules.find(
      (rule) => rule.selector.includes(':dir(rtl)') && rule.selector.includes("[data-slot='folder-more']::after"),
    );

    expect(rtl?.body).toBe("content: '\\2190';");
  });

  it('styles the search modal with an editorial card layout, blurred overlay, and subtle selected result frame', () => {
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='search-dialog-overlay']`)?.body).toContain(
      'backdrop-filter: blur(6px);',
    );
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='search-dialog-content']`)?.body).not.toContain(
      'inset 0 3px 0 var(--fig-accent)',
    );
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='search-box-result-title']`)?.body).toContain(
      'font-family: var(--fig-heading-font);',
    );
    expect(
      rules.find((rule) => rule.selector === `${gate} [data-slot='search-box-result'][data-selected='true']`)?.body,
    ).toContain('border-color: var(--fig-accent);');
    expect(source).toContain('grid-template-columns: repeat(2, minmax(0, 1fr));');
    expect(source).toContain('grid-template-columns: repeat(3, minmax(0, 1fr));');
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='search-box-result-media']`)?.body).toContain(
      'aspect-ratio: 16 / 10;',
    );
  });

  it('tints the browser scrollbar with its primary accent color', () => {
    expect(rules.find((rule) => rule.selector === gate)?.body).toContain(
      'scrollbar-color: var(--fig-accent) var(--fig-bg);',
    );
  });

  it('replaces the default sunset/sunrise with a left-to-right diagonal porphyry cleave transition', () => {
    expect(source).toContain('animation-name: fig-cleave-sweep;');
    expect(source).toContain('animation-name: fig-cleave-shadow;');
    expect(source).toContain('animation-name: fig-cleave-gleam;');
    expect(source.match(/112deg/g)?.length).toBe(6);
    expect(source).not.toMatch(/\banimation: /);
  });

  it('shows an orange cursor glow on desktop screens in dark mode only, without sparkles', () => {
    expect(palettes.dark['--fig-glow-color']).toBe('#f97316');
    expect(palettes.light['--fig-glow-color']).toBeUndefined();
    expect(source).toContain("[data-slot='cursor-glow']");
    expect(source).not.toContain("[data-slot='sparkles']");
  });

  it('uses twin collapsible flex spacers so full-bar navbar margins shrink symmetrically before compact mode', () => {
    expect(
      rules.find((rule) => rule.selector === `${gate} [data-slot='navbar']:is(:not([data-compact]), [data-measuring])`)
        ?.body,
    ).toBe('padding-inline: 0;');
    expect(source).toContain('flex: 0 1 calc(var(--scandola-gutter) - var(--fig-space));');
  });

  it('aligns bottom listing pagination to the start once the grid has multiple columns, keeping flex-end on single-column screens', () => {
    const multiCol = mediaOf(source).find(({ condition }) => condition === 'screen and (min-width: 42rem)');
    const pagination = rulesOf(multiCol?.body ?? '').find(
      (rule) =>
        rule.selector ===
        `${gate} [data-slot='listing-cards'] ~ [data-slot='pagination'] [data-slot='pagination-content']`,
    );

    expect(pagination?.body).toBe('justify-content: flex-start;');
  });

  it('keeps the author header frameless and side-by-side like Maquis and Calanque', () => {
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='author-header']`)).toBeUndefined();
  });

  it('frosts dark navbar, cards, controls, blockquotes, tables, code blocks, and footer over the cursor glow while printing plain', () => {
    expect(rules.find((rule) => rule.selector === `${gate}[data-theme='dark']`)?.body).toContain(
      '--scandola-card-bg: color-mix(',
    );
    expect(rules.find((rule) => rule.selector === `${gate}[data-theme='dark'] [data-slot='navbar']`)?.body).toContain(
      'backdrop-filter: blur(12px);',
    );
    expect(
      rules.find(
        (rule) =>
          rule.selector === `${gate}[data-theme='dark'] :is([data-slot='entry-card'], [data-slot='pager-link'])`,
      )?.body,
    ).toContain('backdrop-filter: blur(12px);');
    expect(
      rules.find(
        (rule) =>
          rule.selector.startsWith(`${gate}[data-theme='dark'] :is(`) &&
          rule.selector.includes("[data-slot='site-footer']"),
      )?.body,
    ).toContain('backdrop-filter: blur(12px);');
    expect(
      rules.find((rule) => rule.selector === `${gate}[data-theme='dark'] [data-slot='code-block-pre'].shiki`)?.body,
    ).toContain('backdrop-filter: blur(16px);');
    expect(source).toContain('backdrop-filter: none;');
  });

  it('animates a constant-speed moving border on documentation pager links on desktop hover in dark mode only, with motion allowed', () => {
    const hoverMotion = mediaOf(source).filter(
      ({ condition }) =>
        condition === 'screen and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    const pagerRules = hoverMotion.flatMap(({ body }) => rulesOf(body));
    const track =
      pagerRules.find((rule) => rule.selector === `${gate}[data-theme='dark'] [data-slot='pager-border']`)?.body ?? '';
    const comet =
      pagerRules.find((rule) => rule.selector === `${gate}[data-theme='dark'] [data-slot='pager-border']::before`)
        ?.body ?? '';
    const hoveredTrack =
      pagerRules.find(
        (rule) =>
          rule.selector === `${gate}[data-theme='dark'] [data-slot='pager-link']:hover [data-slot='pager-border']`,
      )?.body ?? '';

    expect(track).toContain('display: none;');
    expect(track).toContain('content-box exclude');
    expect(track).toContain('display 700ms allow-discrete');
    expect(comet).toContain('offset-path: inset(0 round var(--fig-radius));');
    expect(comet).toContain('animation-name: fig-border-orbit;');
    expect(comet).toContain('animation-iteration-count: infinite;');
    expect(hoveredTrack).toContain('display: block;');
    expect(hoveredTrack).toContain('opacity: 1;');
    expect(hoveredTrack).toContain('opacity 850ms ease-in-out');
    expect(source).toContain('@starting-style');
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='pager-border']`)).toBeUndefined();
    expect(sourceOf('base')).toContain('@keyframes fig-border-orbit');
    expect(sourceOf('base')).toContain('offset-distance: 100%;');
    expect(sourceOf('maquis')).not.toContain('fig-border-orbit');
    expect(sourceOf('calanque')).not.toContain('fig-border-orbit');
  });

  it('detaches the desktop navbar on scroll with bouncy transitions while staying clear of the table of contents sidebar', () => {
    const desktop = mediaOf(source).filter(
      ({ condition }) => condition === 'screen and (hover: hover) and (pointer: fine)',
    );
    const desktopRules = desktop.flatMap(({ body }) => rulesOf(body));
    const pinned =
      desktopRules.find(
        (rule) => rule.selector === `${gate} header > [data-slot='navbar']:not([data-compact]):not([data-cramped])`,
      )?.body ?? '';
    const detached =
      desktopRules.find(
        (rule) =>
          rule.selector ===
          `${gate} header > [data-slot='navbar']:not([data-compact]):not([data-measuring]):not([data-cramped])[data-scrolled]`,
      )?.body ?? '';
    const articleDetached =
      desktopRules.find(
        (rule) =>
          rule.selector ===
          `${gate} [data-layout='article']:has(> [data-slot='toc']) > header > [data-slot='navbar']:not([data-compact]):not([data-measuring]):not([data-cramped])[data-scrolled]`,
      )?.body ?? '';
    const motion = mediaOf(source)
      .filter(
        ({ condition }) =>
          condition === 'screen and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
      )
      .flatMap(({ body }) => rulesOf(body));
    const transitions =
      motion.find(
        (rule) =>
          rule.selector ===
          `${gate} header > [data-slot='navbar']:not([data-compact]):not([data-measuring]):not([data-settling])`,
      )?.body ?? '';

    expect(pinned).toContain('position: fixed;');
    expect(detached).toContain('top: 0.75rem;');
    expect(detached).toContain('border-radius: calc(var(--fig-radius) + 0.25rem);');
    expect(detached).toContain('backdrop-filter: blur(14px);');
    expect(articleDetached).toContain('--scandola-toc-reserve:');
    expect(articleDetached).toContain(
      'inset-inline-end: calc(var(--scandola-toc-reserve) + var(--scandola-stage-pad));',
    );
    expect(transitions).toContain('inset-inline-start 600ms cubic-bezier(0.34, 1.44, 0.64, 1)');
    expect(transitions).toContain('top 640ms linear(');
    expect(sourceOf('maquis')).not.toContain('[data-scrolled]');
    expect(sourceOf('calanque')).not.toContain('[data-scrolled]');
  });
});

describe('base.css and the design system', () => {
  it('lays the article out at the width the design system docks its table of contents', () => {
    const ui = readFileSync(join(import.meta.dirname, '..', '..', '..', 'ui', 'src', 'styles.css'), 'utf8');
    const docked = /@media (\(min-width: \d+rem\)) \{\s*(?:\/\*[\s\S]*?\*\/\s*)?\[data-slot='toc'\]/.exec(ui)?.[1];
    const laid = /@media (\(min-width: \d+rem\)) \{\s*\[data-layout='article'\] \{/.exec(sourceOf('base'))?.[1];

    // Precondition: both read.
    expect(docked).toBeDefined();
    expect(laid).toBe(docked);
  });

  it("focuses the footer's links as the design system focuses every component, never with the browser's ring", () => {
    const ui = readFileSync(join(import.meta.dirname, '..', '..', '..', 'ui', 'src', 'styles.css'), 'utf8');
    const outline = (body: string | undefined): string[] =>
      (body ?? '')
        .split(';')
        .filter((declaration) => /^\s*outline/.test(declaration))
        .map((d) => d.trim());
    const component = rulesOf(ui.replace(/\/\*[\s\S]*?\*\//g, '')).find(
      (rule) => rule.selector === '[data-slot]:focus-visible',
    )?.body;
    const footer = rulesOf(sourceOf('base')).find(
      (rule) => rule.selector === "[data-slot='site-footer'] a:focus-visible",
    )?.body;

    // Precondition: the design system draws an outline.
    expect(outline(component).length).toBeGreaterThan(0);
    expect(outline(footer)).toEqual(outline(component));
  });
});
