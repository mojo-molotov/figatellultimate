/**
 * Server-safe Pagefind indexing wrapper: marks an entry's body for indexing (`data-pagefind-body`) or excludes it
 * (`data-pagefind-ignore="all"`, e.g. on paginated slices), and attaches Pagefind metadata (`breadcrumb`, `cover`, or
 * custom `meta` entries) read back by `SearchDialog`.
 */
import type { ReactNode } from 'react';

/** Props of `SearchableContent`. */
export interface SearchableContentProps {
  /** Whether Pagefind indexes this content; default `true`. Pass `false` on paginated slices to avoid duplicates. */
  readonly indexed?: boolean | undefined;
  /** Formatted breadcrumb trail (`formatTrail` of `@figatellultimate/site`) attached as `breadcrumb` metadata. */
  readonly trail?: string | undefined;
  /** Optional cover image URL attached as `cover` metadata for rich search results. */
  readonly cover?: string | undefined;
  /** Optional extra `key -> value` Pagefind metadata entries attached as hidden ignored spans. */
  readonly meta?: Readonly<Record<string, string | undefined>> | undefined;
  readonly children: ReactNode;
}

/**
 * Wraps an entry's body with Pagefind's indexing and metadata attributes (`data-pagefind-body`,
 * `data-pagefind-ignore`, `data-pagefind-meta`).
 *
 * @param props - Indexing flag, optional breadcrumb trail, cover URL, extra metadata and children.
 * @returns A `<div>` carrying the Pagefind indexing contract around `children`.
 *
 * @example
 * <SearchableContent indexed={indexed} trail={trail} cover={cover}>
 *   <Body code={entry.data.mdx} />
 * </SearchableContent>
 */
export function SearchableContent({ indexed = true, trail, cover, meta, children }: SearchableContentProps): ReactNode {
  const extraMeta: readonly (readonly [string, string])[] = [
    ...(cover === undefined ? [] : ([['cover', cover]] as const)),
    ...Object.entries(meta ?? {}).flatMap(([key, value]): readonly (readonly [string, string])[] =>
      value === undefined ? [] : [[key, value]],
    ),
  ];

  return (
    <div
      {...(indexed
        ? {
            'data-pagefind-body': '',
            ...(trail === undefined ? {} : { 'data-pagefind-meta': `breadcrumb:${trail}` }),
          }
        : { 'data-pagefind-ignore': 'all' })}
    >
      {indexed
        ? extraMeta.map(([key, value]) => (
            <span key={key} hidden data-pagefind-ignore="" data-pagefind-meta={`${key}:${value}`} />
          ))
        : null}
      {children}
    </div>
  );
}
