# @figatellultimate/visual-effects

Add React effects such as cursor glow, margin sparkles and animated cards to a figatellultimate site.

Mount `Effects` once in the layout. It loads cursor and margin effects on supported devices when motion is allowed. Use `Collector` for individual cards.

## Installation

```sh
pnpm add @figatellultimate/visual-effects react react-dom
```

Node.js 24 or later, ESM only.

## Usage

Place the component alongside the page’s `children` in the root layout.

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
