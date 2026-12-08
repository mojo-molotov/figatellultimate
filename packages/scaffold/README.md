# @figatellultimate/scaffold

The scaffolding engine of figatellultimate: the features a project is made of, declared as data, resolved into a plan of files and packages.

`npm create figatellultimate` and `figatellultimate add` run it. A conflict with an existing file is reported before anything is written.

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
