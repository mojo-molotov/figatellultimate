# @figatellultimate/ui

A minimal design system on top of figatellultimate: navbar, locale switcher, appearance picker (the layout, the brightness and the palette in one dialog, with optional lazy stylesheets), entry cards, breadcrumb, table of contents, code blocks, image zoom, print margins, framework `UiProvider`, and one stylesheet of tokens.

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
