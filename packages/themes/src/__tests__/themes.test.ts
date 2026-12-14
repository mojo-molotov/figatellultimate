/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { bundle } from 'lightningcss';
import { describe, expect, it } from 'vitest';

import {
  CATEGORY_CARD_IMAGE_SIZES,
  LAYOUT_PREVIEW_SPECS,
  PROSE_IMAGE_SIZES,
  SCANDOLA_SEARCH_COVER_MEDIA,
  SCANDOLA_SEARCH_COVER_SIZES,
  SITE_PALETTES,
  SITE_THEMES,
  THEME_APPEARANCE,
  THEME_SWATCHES,
} from '../index.js';

/** Reads a CSS entrypoint with local `@import` partials expanded in order, comments and layer headers stripped. */
function readEntryCss(entryPath: string): string {
  const dir = dirname(entryPath);

  const expanded = readFileSync(entryPath, 'utf8').replace(/@import\s+['"](\.[^'"]+)['"][^;]*;/g, (_, target: string) =>
    readEntryCss(join(dir, target)),
  );

  return expanded
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@layer\s+[^{;]+;/g, '')
    .replace(/@layer\s+[\w.-]+\s*\{([\s\S]*)\}\s*$/m, '$1');
}

/** A stylesheet, comments and `@layer` wrappers removed, media blocks kept. */
const sourceOf = (name: string): string => readEntryCss(join(import.meta.dirname, '..', `${name}.css`));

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

const paletteGateOf = (palette: string): string =>
  `:root:where(:not([data-site-palette]), [data-site-palette='${palette}'])`;

/** A stylesheet's rules themselves, not a media block's own line (`@media … {` is parsed with the first rule in it). */
const ownRulesOf = (source: string) =>
  rulesOf(source).map((rule) => ({
    ...rule,
    // The formatter wraps a long gate inside its parentheses: read as written on one line.
    selector: rule.selector
      .replace(/^@media[^{]*$/, '')
      .replace(/\(\s+/g, '(')
      .replace(/\s+\)/g, ')'),
  }));

/** The media blocks showing an effect (the cursor glow, the sparkles). */
const effectsOf = (source: string) =>
  mediaOf(source).filter(({ body }) => /\[data-slot='(cursor-glow|sparkles)'\][^{]*\{[^}]*display: block/.test(body));

/** What every stylesheet of the package does, layout or palette: written once, replayed on each. */
describe.each([
  { name: 'maquis', gate: gateOf('maquis') },
  { name: 'scandola', gate: gateOf('scandola') },
  { name: 'palette-maquis', gate: paletteGateOf('maquis') },
  { name: 'palette-calanque', gate: paletteGateOf('calanque') },
  { name: 'palette-scandola', gate: paletteGateOf('scandola') },
])('$name.css', ({ name, gate }) => {
  const rules = ownRulesOf(sourceOf(name));

  it('gates every rule: it applies alone, or when its attribute names it', () => {
    // Precondition: the stylesheet has rules.
    expect(rules.length).toBeGreaterThan(3);

    for (const rule of rules)
      for (const selector of selectorsOf(rule.selector)) expect(selector.startsWith(gate), selector).toBe(true);
  });

  it('gives the same dark looks from the system preference and from data-theme="dark"', () => {
    const fromSystem = rules.filter((rule) => rule.selector.startsWith(`${gate}:not([data-theme='light'])`));

    // Precondition: the stylesheet has dark looks.
    expect(fromSystem.length).toBeGreaterThan(0);

    for (const rule of fromSystem) {
      const forced = rule.selector.replaceAll(`${gate}:not([data-theme='light'])`, `${gate}[data-theme='dark']`);

      expect(rules.find((candidate) => candidate.selector === forced)?.body, forced).toBe(rule.body);
    }
  });
});

/** A palette's looks, written once and replayed on every palette: its colors, its effects, its transition. */
describe.each([
  { palette: 'maquis', effects: true, coloredScrollbar: false },
  { palette: 'calanque', effects: false, coloredScrollbar: true },
  { palette: 'scandola', effects: true, coloredScrollbar: true },
])('the $palette palette', ({ palette, effects, coloredScrollbar }) => {
  const source = sourceOf(`palette-${palette}`);

  it(effects ? 'shows the effects on a screen, in the dark theme only' : 'shows no effect', () => {
    const showing = effectsOf(source);

    expect(showing.length > 0).toBe(effects);

    for (const { condition, body } of showing) {
      expect(condition).toMatch(/^screen and /);
      expect(body).toMatch(/\[data-theme='dark'\]|:not\(\[data-theme='light'\]\)/);
    }
  });

  it("sets colors only: never the shapes, which are the layout's", () => {
    expect(source).not.toMatch(/--fig-(heading-font|radius|space)\b\s*:|font-family:|grid-template/);
  });

  it(
    coloredScrollbar
      ? 'colors scrollbars from its accent and page tokens, whatever layout is picked'
      : 'leaves scrollbars at the browser neutral default',
    () => {
      if (coloredScrollbar) {
        expect(source).toContain('scrollbar-color: var(--fig-accent) var(--fig-bg);');
        expect(source).toContain('::-webkit-scrollbar-thumb');
      } else expect(source).not.toMatch(/scrollbar-color|::-webkit-scrollbar/);
    },
  );
});

/** A layout's looks, written once and replayed on every layout. */
describe.each(['maquis', 'scandola'])('the %s layout', (theme) => {
  const source = sourceOf(theme);
  const rules = ownRulesOf(source);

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

  it('leaves every hue to the palette: no color token, no effect, no transition, neutral colors only', () => {
    // The palette's tokens, never set here.
    expect(source).not.toMatch(
      /--fig-(fg|bg|surface|muted|border|accent|accent-fg|mark-bg|mark-fg|shadow|glow-[a-z]+)\s*:/,
    );
    expect(effectsOf(source)).toEqual([]);
    expect(source).not.toContain('[data-theme-switch');
    expect(source).not.toMatch(/scrollbar-color|::-webkit-scrollbar/);

    // Black and white, or a near-black shadow: every other color is a token, or a palette's variable.
    for (const [color] of source.matchAll(/#[0-9a-f]{3,8}\b|rgb\([^)]*\)/gi)) {
      const channels = /^rgb\((\d+) (\d+) (\d+)/.exec(color)?.slice(1).map(Number);

      const neutral = channels
        ? channels.every((channel) => channel <= 30) || channels.every((channel) => channel === 255)
        : /^#(000|fff)(\1)?$/i.test(color);

      expect(neutral, color).toBe(true);
    }
  });
});

describe('blurred glass', () => {
  it('is never put on an article’s tables and code blocks, a layer each, drawn anew at every scroll', () => {
    const blurred = SITE_THEMES.flatMap((name) => rulesOf(sourceOf(name)))
      .filter(({ body }) => /backdrop-filter: blur\(/.test(body))
      .flatMap(({ selector }) => selectorsOf(selector));

    // Precondition: the blurred glass of the cards is found.
    expect(blurred.some((selector) => selector.includes("[data-slot='entry-card']"))).toBe(true);

    expect(blurred.filter((selector) => /'(?:mdx-table|code-block-pre)'/.test(selector))).toEqual([]);
  });
});

describe('base.css', () => {
  const source = sourceOf('base');
  const rules = rulesOf(source);

  it('is shared: no theme gate, no color of its own outside the print margins', () => {
    // No gate (`[data-site-theme='…']`): the change of theme's own mark (`data-site-theme-switch`) is shared.
    expect(source).not.toMatch(/\[data-site-theme=/);
    expect(source.slice(0, source.indexOf('@page'))).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
    // Scrollbar coloring belongs to individual palettes so Maquis keeps the browser's neutral default.
    expect(source).not.toMatch(/scrollbar-color|::-webkit-scrollbar/);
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

    // The page holds still while it plays: no scrolling, held on the body (a clipping root would make a body a
    // dialog locked its own scroll container, at its top), the scrollbar's gutter kept (one width).
    for (const name of ['site-theme', 'site-palette']) {
      expect(motion).toMatch(new RegExp(`:root\\[data-${name}-switch\\] \\{\\s*scrollbar-gutter: stable;\\s*\\}`));
      expect(motion).toMatch(new RegExp(`:root\\[data-${name}-switch\\] body \\{\\s*overflow: hidden;\\s*\\}`));
    }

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
  });

  it("sets a listing's and the blog's pagination, below the cards, at the end of the line on every screen", () => {
    const body = (selector: string) => rules.find((rule) => rule.selector === selector)?.body;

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
    const system = mediaOf(source).find(({ condition }) => condition === 'screen and (prefers-color-scheme: dark)');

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

  it('prints the article alone: no footer, no listing controls, no related posts, no transition caught halfway', () => {
    const print = source.slice(source.indexOf('@media print'));

    for (const hidden of [
      "[data-slot='site-footer']",
      "[data-slot='listing-toolbar']",
      "[data-slot='listing-controls']",
      "[data-slot='related-posts']",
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

describe('maquis.css, the layout', () => {
  const source = sourceOf('maquis');
  const rules = rulesOf(source);
  const forced = `${gateOf('maquis')}[data-theme='dark']`;
  const dark = (selector: string) => rules.find((rule) => rule.selector === `${forced} ${selector}`)?.body ?? '';

  it('frosts every table row in the dark theme: both tints glass, never a transparent row over the glow', () => {
    expect(dark("[data-slot='mdx-tr']")).toBe('background: var(--glass-bg);');
    expect(dark("[data-slot='mdx-tr']:nth-child(even)")).toMatch(
      /^background: color-mix\(in srgb, var\(--fig-surface\) \d+%, transparent\);$/,
    );
  });

  it('frosts the code blocks in the dark theme: thin glass, a light edge on top', () => {
    const body = dark("[data-slot='code-block-pre'].shiki");

    expect(body).toMatch(/background-color: color-mix\(in srgb, var\(--shiki-dark-bg\) 60%, transparent\);/);
    expect(body).toMatch(/box-shadow: inset 0 1px 0 /);
  });

  it("prints its glass plain: no blur, no lit edge, the tables' rows plain", () => {
    // Whitespace collapsed: the formatter wraps long selectors.
    const print = source.slice(source.indexOf('@media print')).replace(/\s+/g, ' ');

    expect(print).toMatch(/\[data-slot='entry-card'\] \{ -webkit-backdrop-filter: none; backdrop-filter: none;/);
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

describe('palette-calanque.css', () => {
  const source = sourceOf('palette-calanque');
  const rules = rulesOf(source);
  const gate = paletteGateOf('calanque');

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

      const border = tokens['--fig-control-border'] ?? '';

      expect(contrast(border, bg), '--fig-control-border on bg').toBeGreaterThanOrEqual(3);
      expect(contrast(border, tokens['--fig-surface'] ?? bg), '--fig-control-border on surface').toBeGreaterThanOrEqual(
        3,
      );
    },
  );

  it('keeps scandola dark selected search results at 4.5:1 on its raised surface', () => {
    const darkBody = rules.find((rule) => rule.selector.endsWith(`${gate}[data-theme='dark']`))?.body ?? '';
    const raised = /--scandola-raised:\s*(#[0-9a-f]{6});/.exec(darkBody)?.[1] ?? '';

    expect(raised).toMatch(/^#[0-9a-f]{6}$/);
    expect(contrast(palettes.dark['--fig-accent'] ?? '', raised), 'accent on raised').toBeGreaterThanOrEqual(4.5);
    expect(contrast(palettes.dark['--fig-muted'] ?? '', raised), 'muted on raised').toBeGreaterThanOrEqual(4.5);
  });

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

  it("prints ink on white, whatever the screen's theme", () => {
    expect(palettes.print['--fig-bg']).toBe('#ffffff');
  });

  it('replaces the default sunset/sunrise with a rising and ebbing oceanic tide transition', () => {
    expect(source).toContain('animation-name: fig-tide-rise;');
    expect(source).toContain('animation-name: fig-tide-ebb, fig-tide-surface;');
    expect(source).not.toMatch(/\banimation: /);
  });
});

describe('palette-scandola.css', () => {
  const source = sourceOf('palette-scandola');
  const rules = rulesOf(source);
  const gate = paletteGateOf('scandola');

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

      const border = tokens['--fig-control-border'] ?? '';

      expect(contrast(border, bg), '--fig-control-border on bg').toBeGreaterThanOrEqual(3);
      expect(contrast(border, tokens['--fig-surface'] ?? bg), '--fig-control-border on surface').toBeGreaterThanOrEqual(
        3,
      );
    },
  );

  it('keeps scandola dark selected search results at 4.5:1 on its raised surface', () => {
    const darkBody = rules.find((rule) => rule.selector.endsWith(`${gate}[data-theme='dark']`))?.body ?? '';
    const raised = /--scandola-raised:\s*(#[0-9a-f]{6});/.exec(darkBody)?.[1] ?? '';

    expect(raised).toMatch(/^#[0-9a-f]{6}$/);
    expect(contrast(palettes.dark['--fig-accent'] ?? '', raised), 'accent on raised').toBeGreaterThanOrEqual(4.5);
    expect(contrast(palettes.dark['--fig-muted'] ?? '', raised), 'muted on raised').toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['light', palettes.light, 2.5],
    ['dark', palettes.dark, 1.8],
  ] as const)(
    'sets its %s accent apart from the text (the current page in the navbar): at least %d:1',
    (_, tokens, ratio) => {
      expect(contrast(tokens['--fig-accent'] ?? '', tokens['--fig-fg'] ?? '')).toBeGreaterThanOrEqual(ratio);
    },
  );

  it("prints ink on white, whatever the screen's theme", () => {
    expect(palettes.print['--fig-bg']).toBe('#ffffff');
  });

  it('replaces the default sunset/sunrise with a left-to-right diagonal porphyry cleave transition', () => {
    expect(source).toContain('animation-name: fig-cleave-sweep;');
    expect(source).toContain('animation-name: fig-cleave-shadow;');
    expect(source).toContain('animation-name: fig-cleave-gleam;');
    expect(source).not.toMatch(/\banimation: /);
  });

  it('gives the scandola layout its exact night tints, which the layout derives from the tokens under another palette', () => {
    const layout = sourceOf('scandola');

    for (const tint of ['sheen', 'ink', 'bar', 'raised']) {
      expect(source, tint).toMatch(new RegExp(`--scandola-${tint}: #[0-9a-f]{6};`));

      // Every read with a fallback: never an invalid color without this palette.
      for (const [, next] of layout.matchAll(new RegExp(`var\\(--scandola-${tint}([,)])`, 'g')))
        expect(next, tint).toBe(',');
    }
  });
});

describe('scandola.css, the layout', () => {
  const source = sourceOf('scandola');
  const rules = rulesOf(source);
  const gate = gateOf('scandola');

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

  it('aligns bottom listing pagination to the start once the grid has multiple columns, keeping flex-end on single-column screens', () => {
    const multiCol = mediaOf(source).find(({ condition }) => condition === 'screen and (min-width: 42rem)');

    const pagination = rulesOf(multiCol?.body ?? '').find(
      (rule) =>
        rule.selector ===
        `${gate} [data-slot='listing-cards'] ~ [data-slot='pagination'] [data-slot='pagination-content']`,
    );

    expect(pagination?.body).toBe('justify-content: flex-start;');
  });

  it('prints its glass plain: no blur on paper', () => {
    const print = source.slice(source.indexOf('@media print'));

    // Precondition: the theme frosts its dark surfaces on a screen.
    expect(source.slice(0, source.indexOf('@media print'))).toMatch(/backdrop-filter: blur\(/);
    expect(print).toContain('backdrop-filter: none;');
  });

  it('orbits a border around a pager link on hover, in the dark theme, on a desktop, with motion allowed only', () => {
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
    expect(comet).toContain('animation-name: fig-border-orbit;');
    expect(comet).toContain('animation-iteration-count: infinite;');
    expect(hoveredTrack).toContain('display: block;');
    expect(hoveredTrack).toContain('opacity: 1;');
    expect(rules.find((rule) => rule.selector === `${gate} [data-slot='pager-border']`)).toBeUndefined();
    expect(sourceOf('base')).toContain('@keyframes fig-border-orbit');
  });

  it('detaches the desktop navbar on scroll, moving with motion allowed only, clear of the table of contents', () => {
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
    expect(detached).toMatch(/backdrop-filter: blur\(/);
    expect(articleDetached).toContain('--scandola-toc-reserve:');
    expect(articleDetached).toContain(
      'inset-inline-end: calc(var(--scandola-toc-reserve) + var(--scandola-stage-pad));',
    );
    expect(transitions).toMatch(/(^|; )transition:/);
  });

  it('aligns footer links to the start, signature in the center, and repository icon to the end on wide screens', () => {
    const wideRules = mediaOf(source)
      .filter(({ condition }) => condition === '(min-width: 64rem)')
      .flatMap(({ body }) => rulesOf(body));

    const footer = wideRules.find((rule) => rule.selector === `${gate} [data-slot='site-footer']`)?.body ?? '';
    const links = wideRules.find((rule) => rule.selector === `${gate} [data-slot='site-footer-links']`)?.body ?? '';
    const repo = wideRules.find((rule) => rule.selector === `${gate} [data-slot='site-footer-repo']`)?.body ?? '';

    expect(footer).toContain('grid-template-columns: 1fr auto 1fr;');
    expect(links).toContain('justify-content: flex-start;');
    expect(repo).toContain('justify-content: flex-end;');
  });
});

describe('base.css and the design system', () => {
  const uiCss = (): string => readEntryCss(join(import.meta.dirname, '..', '..', '..', 'ui', 'src', 'styles.css'));

  it('lays the article out at the width the design system docks its table of contents', () => {
    const ui = uiCss();
    const docked = /@media (\(min-width: \d+rem\)) \{\s*(?:\/\*[\s\S]*?\*\/\s*)?\[data-slot='toc'\]/.exec(ui)?.[1];
    const laid = /@media (\(min-width: \d+rem\)) \{\s*\[data-layout='article'\] \{/.exec(sourceOf('base'))?.[1];

    expect(docked).toBeDefined();
    expect(laid).toBe(docked);
  });

  it("focuses the footer's links as the design system focuses every component, never with the browser's ring", () => {
    const ui = uiCss();

    const outline = (body: string | undefined): string[] =>
      (body ?? '')
        .split(';')
        .filter((declaration) => /^\s*outline/.test(declaration))
        .map((d) => d.trim());

    const component = rulesOf(ui).find((rule) => rule.selector === '[data-slot]:focus-visible')?.body;

    const footer = rulesOf(sourceOf('base')).find(
      (rule) => rule.selector === "[data-slot='site-footer'] a:focus-visible",
    )?.body;

    // Precondition: the design system draws an outline.
    expect(outline(component).length).toBeGreaterThan(0);
    expect(outline(footer)).toEqual(outline(component));
  });

  it('bundles every theme stylesheet into its explicit cascade layer and exports a Tailwind v4 bridge', () => {
    for (const [name, layer] of [
      ['base', 'fig.base'],
      ['maquis', 'fig.layout'],
      ['scandola', 'fig.layout'],
      ['palette-maquis', 'fig.palette'],
      ['palette-calanque', 'fig.palette'],
      ['palette-scandola', 'fig.palette'],
    ] as const) {
      const bundled = Buffer.from(
        bundle({ filename: join(import.meta.dirname, '..', `${name}.css`), minify: false }).code,
      ).toString('utf8');

      expect(bundled, name).toContain(`@layer ${layer} {`);
    }

    const bridge = readFileSync(join(import.meta.dirname, '..', 'tailwind.css'), 'utf8');

    expect(bridge).toContain(
      '@layer theme, base, fig.reset, fig.ui, fig.effects, fig.base, fig.layout, fig.palette, components, utilities;',
    );
    expect(bridge).toContain('@theme inline {');
    expect(bridge).toContain('--color-accent: var(--fig-accent);');
    expect(bridge).toContain('@custom-variant dark');
  });

  it("binds Tailwind's spacing and text width to the system's, so that a layout changing them moves utilities too", () => {
    const bridge = readFileSync(join(import.meta.dirname, '..', 'tailwind.css'), 'utf8');

    // Tailwind's unit, a quarter of a rem: half the system's space (0.5rem), `p-4` still 1rem by default.
    expect(bridge).toContain('--spacing: calc(var(--fig-space) / 2);');
    // `max-w-narrow`: the reading column's width.
    expect(bridge).toContain('--container-narrow: var(--fig-narrow);');
  });

  it("reads the system's dark on the root alone: a page forced light on a dark system is never `dark:`", () => {
    const bridge = readFileSync(join(import.meta.dirname, '..', 'tailwind.css'), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    );

    // Every `:not([data-theme='light'])` is the root's: the body, never carrying `data-theme`, would match it.
    expect(bridge.match(/:not\(\[data-theme='light'\]\)/g)?.length).toBe(2);
    expect(bridge.match(/:root:not\(\[data-theme='light'\]\)/g)?.length).toBe(2);
  });
});

describe('exported metadata (index.ts)', () => {
  it('keeps THEME_SWATCHES synchronized with the stylesheets and design system tokens', () => {
    const ui = readEntryCss(join(import.meta.dirname, '..', '..', '..', 'ui', 'src', 'styles.css'));

    const token = (source: string, selector: string, name: string): string | undefined => {
      const start = source.indexOf(`${selector} {`);
      const block = start === -1 ? '' : source.slice(start, source.indexOf('}', start));

      return new RegExp(`${name}: (#[0-9a-f]{6});`).exec(block)?.[1];
    };

    for (const palette of SITE_PALETTES) {
      const source = palette === 'maquis' ? ui : sourceOf(`palette-${palette}`);

      const gate =
        palette === 'maquis' ? ':root' : `:root:where(:not([data-site-palette]), [data-site-palette='${palette}'])`;

      const light = token(source, gate, '--fig-bg');

      expect(THEME_SWATCHES[palette], palette).toEqual({
        light,
        dark: token(source, `${gate}[data-theme='dark']`, '--fig-bg'),
        accent: token(source, gate, '--fig-accent'),
        nightAccent: token(source, `${gate}[data-theme='dark']`, '--fig-accent'),
        bar: token(source, `${gate} [data-slot='navbar']`, 'background') ?? light,
      });
    }
  });

  it('ships layout preview specs and appearance metadata for every declared layout', () => {
    expect(THEME_APPEARANCE.layouts).toEqual(SITE_THEMES);
    expect(THEME_APPEARANCE.palettes).toEqual(SITE_PALETTES);

    for (const layout of SITE_THEMES) {
      expect(LAYOUT_PREVIEW_SPECS[layout].viewBox).toBe('0 0 160 100');
      expect(LAYOUT_PREVIEW_SPECS[layout].rects.length).toBeGreaterThan(1);
    }
  });

  it('keeps exported image sizes and search cover breakpoint aligned with base.css and scandola.css', () => {
    expect(sourceOf('base')).toContain('@media (max-width: 36rem)');
    expect(CATEGORY_CARD_IMAGE_SIZES).toContain('(max-width: 36rem)');
    expect(sourceOf('base')).toContain('max-width: 48rem;');
    expect(PROSE_IMAGE_SIZES).toContain('(max-width: 48rem)');
    expect(sourceOf('scandola')).toContain(`@media ${SCANDOLA_SEARCH_COVER_MEDIA}`);
    expect(sourceOf('scandola')).toContain('@media (min-width: 78rem)');
    expect(SCANDOLA_SEARCH_COVER_SIZES).toContain('(min-width: 78rem)');
  });
});

describe('scandola: the floating navbar', () => {
  it('draws its surface from its tokens alone, which the light and both dark themes redefine', () => {
    const rules = rulesOf(sourceOf('scandola'));

    const surfaces = rules.filter(
      ({ selector, body }) =>
        /\[data-slot='navbar'\][^,]*\[data-scrolled\]$/.test(selector) && /(^|; )(background|box-shadow):/.test(body),
    );

    const tokens = rules.filter(({ body }) => body.includes('--scandola-float-bg:'));

    // Precondition: the floating bar has a surface.
    expect(surfaces.length).toBeGreaterThan(0);

    for (const { selector, body } of surfaces) {
      expect(body, selector).toContain('background: var(--scandola-float-bg)');
      expect(body, selector).toContain('box-shadow: var(--scandola-float-shadow)');
    }

    // The light theme's, the system's dark and the forced dark.
    expect(tokens.length).toBe(3);
  });
});

describe('forced colors', () => {
  it('restores system highlight colors above Scandola’s search theme layer', () => {
    const source = sourceOf('scandola');

    expect(source).toMatch(
      /@media \(forced-colors: active\)[\s\S]*\[data-slot='search-box-collection'\]\[data-state='on'\][\s\S]*background: Highlight;[\s\S]*color: HighlightText;/,
    );
    expect(source).toMatch(/\[data-slot='search-box-result-title'\][\s\S]*color: HighlightText;/);
  });
});
