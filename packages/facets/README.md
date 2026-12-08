# @figatellultimate/facets

Faceted collections for figatellultimate: filters, sorts and pagination whose state lives in the URL, with accessible React components.

The engine reads a query string into a state and computes the page of keys to show, the pages and the counts. The same state is written back to a short URL, so a filtered view can be shared and restored.

## Installation

```sh
pnpm add @figatellultimate/facets react react-dom
```

Node.js 24 or later, ESM only.

## Usage

```ts
import { defineFacetedCollection } from '@figatellultimate/facets';

const engine = defineFacetedCollection({
  items: posts,
  key: (post) => post.url,
  facets: { tags: { values: (post) => post.tags } },
  sorts: { 'date-desc': (a, b) => b.date.localeCompare(a.date) },
  perPage: 5,
});

const { keys, pages, counts } = engine.view(engine.read('?tags=guide&page=2'));
```

React and React DOM are needed only for `@figatellultimate/facets/react`.

## Entries

| Entry | Holds |
| --- | --- |
| `@figatellultimate/facets` | The engine: reading, view, transitions and writing of the URL; no React |
| `@figatellultimate/facets/react` | Hooks (`useFacetedCollection`, `usePagedCollection`) and unstyled accessible components (`FacetOptions`, `SortSelect`, `Pagination`) |

## License

MIT
