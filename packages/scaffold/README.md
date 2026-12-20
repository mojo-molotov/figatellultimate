# @figatellultimate/scaffold

Plan and apply project files and dependencies for a selection of figatellultimate features.

Both `npm create figatellultimate` and `figatellultimate add` use this engine. Resolve a plan to inspect the proposed changes before applying them.

## Installation

```sh
pnpm add @figatellultimate/scaffold
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { defineFeature, defineFeatures, resolve } from '@figatellultimate/scaffold';

const registry = defineFeatures([
  defineFeature({ id: 'pages', kind: 'section', summary: 'Free pages' }),
  defineFeature({ id: 'search', kind: 'addon', summary: 'Local search', dependencies: ['pagefind'] }),
]);

const plan = resolve(registry, { name: 'my-site', features: ['pages', 'search'], locales: ['fr'] }, { pagefind: '1.5.0' });
```

## License

MIT
