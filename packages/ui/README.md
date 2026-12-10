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

`<BackToTop label="Back to top" />` adds a floating return button to the page layout. The optional `footerId` points to the footer or its clipping container when animated. As soon as the footer reaches the button, it stops taking clicks and slides below the viewport before hiding. Reaching the bottom of the page also triggers this exit if the button is still visible. With reduced motion it hides immediately. Its `targetId` prop defaults to `content`, the ID that receives focus when scrolling back to the top.

`<BackToTop label="Back to top" variant="inline" />` renders a text button in the page flow with the same scrolling and focus behavior. By default it appears only when the document can scroll by at least 320 pixels. It checks again when the viewport or page height changes. The caller styles and positions it, for example in a footer.

`<BackToTop label="Back to top" variant="inline" inlineVisibility="reveal" />` uses the UI stylesheet to show the button inside a `Reveal` from `@figatellultimate/visual-effects` when the wrapper measures enough room. The button stays hidden until that measure is available and follows it independently of whether the footer animation is active.

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/ui` | The components |
| `@figatellultimate/ui/styles.css` | The stylesheet of tokens |
| `@figatellultimate/ui/scripts` | The inline scripts run before the first paint: a remembered appearance, a navbar too wide made compact |

## License

MIT
