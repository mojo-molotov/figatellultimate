# @figatellultimate/ui

A minimal design system on top of figatellultimate: navbar, locale switcher, appearance picker (the layout, the brightness and the palette in one dialog, with optional lazy stylesheets and hydration-safe controlled brightness), entry cards, post chrome (`PostMeta`, `RelatedPosts`, `PostFooter`), breadcrumb, table of contents (`TableOfContents` and code-split `LazyTableOfContents`), code blocks, image zoom (`ImageZoom` with RSC-safe `openLabel`), print margins, framework `UiProvider`, conventional `ui.*` label builders (`appearanceLabelsFrom`, `calloutLabelsFrom`, `entryCardLabelsFrom`), and one stylesheet of tokens.

```sh
pnpm add @figatellultimate/ui react radix-ui
```

```tsx
import { AppearancePicker, Navbar } from '@figatellultimate/ui';
import '@figatellultimate/ui/styles.css';

<Navbar items={navigationOf(locale)} current={url} t={t} labels={{ nav: 'Navigation', menu: 'Menu' }}>
  <AppearancePicker layouts={['maquis']} palettes={['maquis']} ownPalette={{ maquis: 'maquis' }} names={names} labels={labels} />
</Navbar>
```

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
