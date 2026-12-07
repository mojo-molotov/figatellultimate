# @figatellultimate/scaffold

The engine behind `npm create figatellultimate` and `figatellultimate add`: the features a project is made of, declared as data, and a user's choice resolved into a plan of files and packages.

```sh
pnpm add @figatellultimate/scaffold
```

```ts
import { defineFeature, defineFeatures, resolve } from '@figatellultimate/scaffold';

const registry = defineFeatures([
  defineFeature({ id: 'pages', kind: 'section', summary: 'Free pages' }),
  defineFeature({ id: 'search', kind: 'addon', summary: 'Local search', dependencies: ['pagefind'] }),
]);

const plan = resolve(registry, { name: 'my-site', features: ['pages', 'search'], locales: ['fr'] }, { pagefind: '1.5.0' });
```
