# @figatellultimate/themes

Themes for figatellultimate apps, over `@figatellultimate/ui` and `@figatellultimate/visual-effects`, on their tokens and slots: `base.css` lays out the page, the listings and the MDX typography; a layout sets the shapes, a palette the colors, any layout with any palette. Layouts: **maquis**, the design system's own shapes with dark glass over the previews and the code; **scandola**, a mobile-first panoramic editorial layout of full-width adaptive grids. Palettes: **maquis**, the design system's own colors, the effects in the dark theme; **calanque**, a deep ocean-navy bar, a grained light canvas, a navy night, no effect; **scandola**, alabaster and terracotta by day, obsidian and ember by night, the cursor glow in the dark theme.

```sh
pnpm add @figatellultimate/themes @figatellultimate/ui @figatellultimate/visual-effects
```

```tsx
import '@figatellultimate/ui/styles.css';
import '@figatellultimate/visual-effects/styles.css';
import '@figatellultimate/themes/base.css';
import '@figatellultimate/themes/maquis.css';
import '@figatellultimate/themes/palette-calanque.css';
```

Several layouts and palettes can be loaded at once: `<html data-site-theme="scandola" data-site-palette="calanque">` picks one of each.

With Tailwind CSS v4, import `@figatellultimate/themes/tailwind.css` after the stylesheets: its utilities bound to the tokens (`bg-surface`, `text-fg`, `rounded-fig`, `max-w-narrow`, the spacing unit half of `--fig-space`, `dark:`), above every layer of the stylesheets. Optional: an app without Tailwind never pays for it.

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
