# @figatellultimate/facets

Filter, sort and paginate collections with shareable URLs and optional React controls.

Read a query string, compute the matching keys and counts, then write the selection back to a URL.

## Installation

```sh
pnpm add @figatellultimate/facets
```

Node.js 24 or later, ESM only.

## Usage

Each post supplies a URL, a list of tags and an ISO date string.

```ts
import { defineFacetedCollection } from '@figatellultimate/facets';

const engine = defineFacetedCollection({
  items: [
    { url: '/start', tags: ['guide'], date: '2025-01-02' },
    { url: '/release', tags: ['news'], date: '2025-01-03' },
  ],
  key: (post) => post.url,
  facets: { tags: { values: (post) => post.tags } },
  sorts: { 'date-desc': (a, b) => b.date.localeCompare(a.date) },
  perPage: 5,
});

const { keys, pages, counts } = engine.view(engine.read('?tags=guide'));
// keys: ['/start']
```

React and React DOM are needed only for `@figatellultimate/facets/react`.

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/facets` | The engine: reading, view, transitions and writing of the URL; no React |
| `@figatellultimate/facets/react` | Hooks (`useFacetedCollection`, `usePagedCollection`) and unstyled accessible components (`FacetOptions`, `SortSelect`, `Pagination`) |

## License

MIT
