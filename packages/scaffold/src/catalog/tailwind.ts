/**
 * Tailwind CSS v4, its utilities bound to the design tokens (`bg-surface`, `text-fg`, `rounded-fig`) through
 * `@figatellultimate/themes/tailwind.css`.
 *
 * Key design decisions:
 *     - The example's setup: PostCSS's Tailwind plugin, Tailwind's theme and utilities in their own layers around
 *       figatellultimate's, without Preflight, so the MDX prose and the components keep their own styles.
 *     - The global stylesheet is the base's (`base.ts`), written with Tailwind's imports when Tailwind is chosen at
 *       creation. Added later, the brick writes the PostCSS configuration and leaves the stylesheet, a CSS file the
 *       engine does not edit, to the user: the next steps give its lines (`TAILWIND_CSS`).
 *
 * Invariants, checked by `catalog.test.ts`:
 *     - The plan of every selection applies without conflict to an empty folder.
 */
import { defineFeature, type Feature } from '../features/define.js';

/** The lines a global stylesheet gains with Tailwind, for a project that adds it later. */
export const TAILWIND_CSS: readonly string[] = [
  '@layer theme, base, fig.reset, fig.ui, fig.effects, fig.base, fig.layout, fig.palette, components, utilities;',
  "@import 'tailwindcss/theme.css' layer(theme);",
  "@import '@figatellultimate/themes/tailwind.css';",
  "@import 'tailwindcss/utilities.css' layer(utilities);",
];

/** Tailwind CSS v4 on the design tokens. */
export const tailwind: Feature<'tailwind'> = defineFeature({
  id: 'tailwind',
  kind: 'addon',
  summary: 'Tailwind CSS v4, its utilities bound to the design tokens',
  requires: ['base'],
  dependencies: ['@tailwindcss/postcss', 'tailwindcss'],
  files: () => [{ path: 'postcss.config.mjs', content: POSTCSS }],
  detect: [{ kind: 'file', path: 'postcss.config.mjs' }],
});

const POSTCSS = `const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
`;
