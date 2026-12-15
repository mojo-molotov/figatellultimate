# @figatellultimate/visual-effects

Decorative effects for figatellultimate sites: a glow under the cursor, sparkles in the margins, cards lit under the mouse, on desktops only.

`Effects` loads them on a desktop with motion allowed. `Collector`, around preview cards, lights them under the mouse. Every look is a token, so a theme decides where the effects show and their colors.

## Installation

```sh
pnpm add @figatellultimate/visual-effects react react-dom
```

Node.js 24 or later, ESM only.

## Usage

```tsx
import { Effects } from '@figatellultimate/visual-effects';
import '@figatellultimate/visual-effects/styles.css';

<body>
  {children}
  <Effects />
</body>;
```

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/visual-effects` | `Effects` and `Collector` |
| `@figatellultimate/visual-effects/styles.css` | The effects' stylesheet, every look a token |

## License

MIT
