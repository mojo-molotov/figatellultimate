# @figatellultimate/search

Local search for figatellultimate over the Pagefind bundles that `figatellultimate search` writes, one per locale:

- **`@figatellultimate/search`**: headless search client (`createSearch`).
- **`@figatellultimate/search/react`**: React hook (`useSearch`), accessible components (`SearchBox`, `SearchDialog`, `SearchableContent`), and serializable label helpers (`searchLabelsFrom`, `formatSearchLabels`).
- **`@figatellultimate/search/scripts`**: pre-paint shortcut script (`searchShortcutScript`).

```sh
pnpm add @figatellultimate/search
```

```tsx
import { createSearch } from '@figatellultimate/search';
import { SearchDialog } from '@figatellultimate/search/react';

const search = createSearch({ locale: 'fr', collections: ['pages', 'blog'] });
```

Tests: [Allure report](https://mojo-molotov.github.io/figatellultimate/ci/) · [coverage](https://mojo-molotov.github.io/figatellultimate/ci/coverage/)
