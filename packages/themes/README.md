# @figatellultimate/themes

Themes for figatellultimate sites: a base, layouts and palettes, one stylesheet each, over the design system and the effects.

A layout sets the shapes and a palette the colors; any layout goes with any palette. Layouts: maquis, scandola. Palettes: maquis, calanque, scandola.

## Installation

```sh
pnpm add @figatellultimate/themes @figatellultimate/ui @figatellultimate/visual-effects react react-dom
```

Node.js 24 or later, ESM only.

## Usage

```ts
import '@figatellultimate/ui/styles.css';
import '@figatellultimate/visual-effects/styles.css';
import '@figatellultimate/themes/base.css';
import '@figatellultimate/themes/maquis.css';
import '@figatellultimate/themes/palette-calanque.css';
```

Several layouts and palettes can be loaded at once: `<html data-site-theme="scandola" data-site-palette="calanque">` picks one of each.

With Tailwind CSS v4, `@figatellultimate/themes/tailwind.css`, imported after the stylesheets, binds Tailwind's utilities to the tokens (`bg-surface`, `text-fg`, `rounded-fig`, `dark:`).

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/themes/base.css` | The page, the listings and the MDX typography, shared by every theme |
| `@figatellultimate/themes/maquis.css` | The maquis layout |
| `@figatellultimate/themes/scandola.css` | The scandola layout |
| `@figatellultimate/themes/palette-maquis.css` | The maquis palette |
| `@figatellultimate/themes/palette-calanque.css` | The calanque palette |
| `@figatellultimate/themes/palette-scandola.css` | The scandola palette |
| `@figatellultimate/themes/tailwind.css` | Tailwind CSS v4's utilities bound to the tokens |
| `@figatellultimate/themes` | The names of the layouts and palettes, and their swatches, for an appearance picker |

## License

MIT
