/**
 * A minimal design system on top of figatellultimate: a navbar generated from the content, a locale switcher that never
 * leads to a 404, a theme toggle, entry cards, a breadcrumb, a table of contents, code blocks and an image zoom. One
 * stylesheet of tokens (`@figatellultimate/ui/styles.css`) styles every figatellultimate component through `data-slot`.
 *
 * Entries:
 *     @figatellultimate/ui              the components: client ones marked in their own module, the others (Breadcrumb,
 *                                       Pager, EntryCard) on the server, so that a page ships only what it uses
 *     @figatellultimate/ui/scripts      inline scripts for the `<head>` (server-callable)
 *     @figatellultimate/ui/styles.css   the stylesheet
 *
 * Key design decisions:
 *     - shadcn-like anatomy on Radix UI: composable parts, each with a `data-slot`, its props and `className`
 *       forwarded; no text of its own: every visible label and aria attribute is a required, typed label.
 *     - Plain CSS with tokens (custom properties), light and dark; no CSS tool imposed, every token overridable.
 *     - Opaque, minimal surfaces: decorative styles (glass, glows, effects) belong to a theme
 *       (`@figatellultimate/themes`) or the app's stylesheet, targeting the same `data-slot`s.
 *     - Internal links through the app's link component (`LinkProvider`): client-side navigations without importing a
 *       framework.
 *     - Images through the app's image component (`ImageProvider`): resized, modern formats (`next/image`) without
 *       importing a framework; plain `<img>` without one.
 */

export * from './accordion.js';
export * from './appearance-hooks.js';
export * from './appearance-picker.js';
export * from './archive.js';
export * from './back-to-top.js';
export * from './breadcrumb.js';
export * from './callout.js';
export * from './code-block.js';
export { CODE_TABS_STORAGE_KEY } from './code-tabs-key.js';
export { CodeTabs, type CodeTabsLabels } from './code-tabs.js';
export * from './scroll-region.js';
export * from './entry-card.js';
export * from './entry-card-author.js';
export * from './image-zoom.js';
export { ImageProvider, type ImageComponent, type ImageProps } from './image.js';
export * from './labels.js';
export * from './lazy-mdx.js';
export * from './layout-previews.js';
export * from './lazy-table-of-contents.js';
export { LinkProvider, type LinkComponent, type LinkProps } from './link.js';
export * from './mdx.js';
export * from './provider.js';
export * from './locale-switcher.js';
export * from './navbar.js';
export * from './pager.js';
export * from './post.js';
export * from './print-margins.js';
export * from './series.js';
export * from './share-button.js';
export * from './skip-link.js';
export * from './structured-data-script.js';
export * from './table-of-contents.js';
export * from './term-list.js';
export * from './use-reduced-motion.js';
