# @figatellultimate/ui

A minimal design system for figatellultimate sites: a navbar generated from the content, a locale switcher, an appearance picker and one stylesheet of tokens.

It also holds entry cards, a breadcrumb, a table of contents, code blocks, callouts and an image zoom. Every part carries a `data-slot` and is styled by tokens, so a theme of `@figatellultimate/themes` or the app changes its look.

## Installation

```sh
pnpm add @figatellultimate/ui react react-dom
```

Node.js 24 or later, ESM only.

## Usage

```tsx
import { Navbar } from '@figatellultimate/ui';
import '@figatellultimate/ui/styles.css';

import { navigationOf } from '#figatellultimate/navigation';

<Navbar items={navigationOf(locale)} current={url} t={t} labels={{ nav: 'Navigation', menu: 'Menu' }} />;
```

`<BackToTop label="Back to top" />` adds a floating return button to the page layout. The optional `footerId` points to the footer or its clipping container when animated. Stacking that element above the button covers it as the footer appears. The button stops taking clicks while covered. At the bottom of the page, it slides below the viewport before hiding. With reduced motion it hides immediately. Its `targetId` prop defaults to `content`, the ID that receives focus when scrolling back to the top.

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/ui` | The components |
| `@figatellultimate/ui/styles.css` | The stylesheet of tokens |
| `@figatellultimate/ui/scripts` | The inline scripts run before the first paint: a remembered appearance, a navbar too wide made compact |

## License

MIT
