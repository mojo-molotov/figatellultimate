# @figatellultimate/search

Local search for figatellultimate sites over Pagefind bundles: a headless client, a React hook and an accessible search dialog.

It searches the bundles `figatellultimate search` writes, one per locale, in the browser: no server.

## Installation

```sh
pnpm add @figatellultimate/search react react-dom
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { createSearch } from '@figatellultimate/search';

const search = createSearch({ locale: 'fr', collections: ['pages', 'blog'] }); // loads /pagefind/fr/pagefind.js
const page = await search.query('chevaux', { collections: ['blog'], sort: 'date-desc' });
```

React and React DOM are needed only for `@figatellultimate/search/react`.

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/search` | The headless client (`createSearch`) |
| `@figatellultimate/search/react` | `useSearch`, `SearchBox` and `SearchDialog` |
| `@figatellultimate/search/scripts` | The inline script that shows the shortcut's keys before the first paint |

## License

MIT
