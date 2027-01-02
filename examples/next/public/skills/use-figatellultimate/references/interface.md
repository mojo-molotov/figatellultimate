# Interface

## Components

`@figatellultimate/ui` is a minimal design system. Components have no text of their own: every label comes from the messages, and the typed label builders are tracked by the unused-key analysis.

- **Page frame**: `Navbar`, `LocaleSwitcher`, `Breadcrumb`, `BackToTop`, `UiProvider`, `PrintMargins`, `ScrollRegion`.
- **Appearance**: `AppearancePicker` sets the layout, the brightness and the palette in one dialog. It is hydration-safe with `@wrksz/themes`'s `theme` directly, with `siteAppearanceScript` before the first paint. In each group, Left and Right move the focus and loop (swapped on a right-to-left page), Up and Down are left to the browser, Home and End go to the first and last option, and Enter or Space chooses: an arrow alone never changes the look.
- **Reading**: `TableOfContents`, and `LazyTableOfContents`, code-split and resilient to a stale chunk; the table docks from `TOC_WIDE_MEDIA`. Its model is `@figatellultimate/toc`.
- **Entries**: `EntryCard` (its `reading` time beside the date), `PostMeta` (with `share`, the share button at the end of its line), `RelatedPosts`, `PostFooter` (a tag given an `href` links to its page), `TermList` (terms with their links and counts), `ShareButton` (the share sheet on a touch screen, a copy of the link elsewhere); `Series` and `Pager` with `seriesOf` of `@figatellultimate/site`.
- **MDX**: `createMdxComponents` maps MDX elements to the components below (`codeGroup`, `calloutLabels`, `overrides`). `headingLinks: [2, 3]` (`MdxHeadingLevel[]`, none by default) makes the headings of those levels links to their own id, drawn when rendering.
- **Content**: `Accordion` and `AccordionItem` (SEO-friendly `forceMount` disclosures with CSS grid-row folding), `Callout`, `CodeBlock`, `CodeTabs` (it remembers the reader's tab under `storageKey`, or keeps it for the page alone with `storageKey={null}`), `ImageZoom` (zooms from `media`; takes `open` or the RSC-safe `openLabel`).
- **Hooks & labels**: `useReducedMotion` (hydration-safe motion preference), and `appearanceLabelsFrom`, `calloutLabelsFrom`, `entryCardLabelsFrom` building the conventional `ui.*` labels.

## Inline scripts

`@figatellultimate/ui/scripts` gives the scripts a page puts in its `<head>`, run before the first paint so that a remembered choice does not flash on load: `themeScript` (the brightness), `siteAppearanceScript` (the layout and the palette), `tocScript` (a closed table of contents), `navbarScript` (a compact navbar from the start).

## Styles, themes and palettes

- Components are styled by one stylesheet through `data-slot` and `--fig-*` tokens.
- `@figatellultimate/visual-effects` holds the decorative effects; `@figatellultimate/themes` decides where they show and how they look.
- A theme is `base.css`, a layout (`maquis.css`, `scandola.css`: the shapes) and a palette (`palette-maquis.css`, `palette-calanque.css`, `palette-scandola.css`: the colors). Any layout goes with any palette, picked by `<html data-site-theme>` and `data-site-palette`.
- `SiteAppearance` (`@figatellultimate/ui/scripts`) also accepts `paletteStylesheets`, mapping custom palette names to explicit stylesheet URLs loaded on demand by `AppearancePicker` and render-blocking before first paint by `siteAppearanceScript`.
- With Tailwind CSS v4 (optional), `@figatellultimate/themes/tailwind.css` binds its utilities to the tokens (`bg-surface`, `text-fg`, `rounded-fig`, `max-w-narrow`, spacing from `--fig-space`, `dark:`), above every layer: a utility wins over the layouts and the palettes, so take its colors from the tokens.
