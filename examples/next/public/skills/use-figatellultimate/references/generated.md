# Generated code and messages

| Module                          | Gives                                                                                                    |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `#figatellultimate/<collection>` | `getBlogPost(query)` (typed, known to exist), `findBlogPost(query)`, `findBlogPostByUrl(url)`, `blogIndex` (light items, each with its `reading` time and `related` URLs, data and body loaded on demand with `load()`), `listBlog(filter)`, `findBlogFolderByUrl(url)`. |
| `#figatellultimate/urls`        | `findByUrl(url)` (`kind`: `'entry'`, `'folder'` or `'term'`), `pageAt(params, base)` (validates locale and resolves a route's params directly), `mountedUrls` (every page once, with `alternates`, `searchable`, `indexed`, `llms`, `routeBase`), `routeParamsOf(base)` (a split route's static params), `urlOf(locale, segments)`, `segmentsOf(url, locale)`, `metadataFields`, `pageSegment`. |
| `#figatellultimate/locales`     | `locales`, `defaultLocale`, `localeInfo`, `isLocale`, the `Locale` type.                                 |
| `#figatellultimate/navigation`  | `navigationOf(locale)`: the navbar's tree.                                                               |
| `#figatellultimate/taxonomies`  | Each taxonomy's terms and data.                                                                          |
| `#figatellultimate/terms`       | Term pages (`findAuthorsTermByUrl`, `authorsTermUrl`).                                                   |
| `#figatellultimate/messages`    | The messages' skeleton, types and loader (`loadMessages`).                                               |
| `#figatellultimate/site`        | `siteManifest`: aggregate manifest grouping `locales`, `urls`, `navigationOf` and mounted `collections` (with their folder and taxonomy helpers) by reference, ready for `createNextSiteCore`, `createNextSectionBatches` and `createNextBlogRoutes`. |

Build URLs with `urlOf` and read them with `segmentsOf`: never concatenate a locale prefix by hand, the project's strategy decides it.

## Messages

The interface's texts live in one file per language (`messages/fr.ts`, `messages/en.ts`). The content requires part of them: every folder's declared fields (`content.blog.news.$.title`) and every taxonomy term's (`taxonomies.tags.release.label`), gathered into the generated `skeleton`. The app's schema spreads it and adds its own keys:

```ts
import { skeleton, type MessageSchema } from '#figatellultimate/messages';

const _ = '';

export const schema = { ...skeleton, ui: { toc: { title: _ } } } as const satisfies MessageSchema;
```

Each language file must satisfy the schema exactly: a missing or extra key does not compile. Messages are ICU; the arguments are typed (`{count, plural, …}` takes a number) and each language must take the default one's. `build` and `check` warn about schema keys no code uses; keep one on purpose with a `// figatellultimate-keep: <reason>` comment above it. Translate with `createTranslator` of `@figatellultimate/use-intl`, `useTranslations` of `@figatellultimate/use-intl/react` in a client component, or next-intl in Next.js. To compile the messages at build time:

- `createPrecompiled` (wrapping `precompiledLoader` and `precompiledFor`) of `@figatellultimate/use-intl/precompile` precompiles them on the server;
- `precompiled(messages, key)` of the same entry picks one precompiled message, plain data a server component passes to a client one that formats it with values only the browser knows (`<SearchStatus found={precompiled(tree, 'ui.search.found')} />`, `SearchStatus` being the site's own client component);
- `withPrecompiledMessages` of `@figatellultimate/next16/config`, in `next.config.ts`, then aliases use-intl's formatter to its format-only build;
- `createPrecompiledFormatter` of `@figatellultimate/use-intl/format` formats them on the client.
