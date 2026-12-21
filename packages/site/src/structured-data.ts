/**
 * schema.org structured data, as pure functions returning frozen objects: an entry (its collection's declared type),
 * a breadcrumb, a person, a series, a collection page; and their safe serialization for a `<script>`.
 *
 * Key design decisions:
 *     - The type is declared on the collection (`metadata.schema`), never inferred from Open Graph: a collection may
 *       be a `TechArticle` while its Open Graph type is `article`.
 *     - Data, not a component: the app writes the `<script>`, whatever its framework.
 *     - Escaping belongs to `jsonLd`: no value can close the script it is written in.
 *
 * Invariants, checked by `structured-data.test.ts`:
 *     - Each type is built with its missing fields left out and the canonical of the page's metadata.
 *     - The escaping holds, and its text reads back as the data.
 */
import { resolveLastModified } from '@figatellultimate/core';

import { absoluteOn, canonicalOf, indexingOf, plainSpaces, text, w3cDate } from './shared.js';
import type { MetadataFields, Person, SeriesRef, Site, SiteEntryWithData, StructuredData } from './types.js';

export type { Person, SeriesRef } from './types.js';

const CONTEXT = 'https://schema.org';

/** Only the properties that have a value: schema.org data never carries empty ones. */
const defined = (properties: Readonly<Record<string, unknown>>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(properties).filter(([, value]) => value !== undefined));

/**
 * The schema.org data of an entry.
 *
 * @param entry - A generated entry: its URL, locale and frontmatter data.
 * @param fields - The frontmatter fields its collection declares, its schema.org type included (`WebPage` default).
 * @param site - The site's origin and name (an article's publisher).
 * @param extra - Its authors' names (translated by the app) and pages.
 * @returns A frozen object with `headline` for an article type or `name` for a page, the description, the image, the
 *   dates as W3C dates (`dateModified` falls back to the publication), the authors, the URL (the canonical its
 *   metadata gives) and the language. An entry that carries its reading adds its length (`wordCount`, and
 *   `timeRequired` as an ISO 8601 duration). Empty properties are left out.
 *
 * @example
 * structuredDataOf(post, metadataFields.blog, site, { authors: [{ name: 'Gustave', url: '/authors/gustave' }] });
 * // { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: …, datePublished: …, author: [...] }
 */
export function structuredDataOf(
  entry: SiteEntryWithData,
  fields: MetadataFields,
  site: Site,
  extra: {
    readonly authors?: readonly Person[];
    readonly series?: SeriesRef | undefined;
    readonly lastModified?: string | undefined;
  } = {},
): StructuredData {
  const absolute = absoluteOn(site);

  const read = (field: string | undefined): string | undefined =>
    field === undefined ? undefined : text(entry.data[field]);

  const type = fields.schema ?? 'WebPage';
  const article = type !== 'WebPage';
  const title = read(fields.title);
  // Read by machines: plain spaces, as the meta description.
  const description = read(fields.description);
  const image = read(fields.image);
  const published = read(fields.publishedTime);

  const modified =
    resolveLastModified({ frontmatter: read(fields.modifiedTime), git: extra.lastModified })?.date ?? published;

  const { url } = canonicalOf(entry, fields, site, indexingOf(entry, fields).indexed);
  const authors = extra.authors ?? [];
  const { series } = extra;

  return Object.freeze({
    '@context': CONTEXT,
    '@type': type,
    ...defined({
      [article ? 'headline' : 'name']: title,
      description: description === undefined ? undefined : plainSpaces(description),
      image: image === undefined ? undefined : Object.freeze([absolute(image)]),
      datePublished: published === undefined ? undefined : w3cDate(published),
      dateModified: modified === undefined ? undefined : w3cDate(modified),
      author:
        authors.length === 0
          ? undefined
          : Object.freeze(
              authors.map((author) =>
                Object.freeze({
                  '@type': 'Person',
                  ...defined({ name: author.name, url: author.url === undefined ? undefined : absolute(author.url) }),
                }),
              ),
            ),
      isPartOf:
        series === undefined
          ? undefined
          : Object.freeze({
              '@type': 'CreativeWorkSeries',
              ...defined({ name: series.name, url: series.url === undefined ? undefined : absolute(series.url) }),
            }),
      position: series?.position,
      wordCount: article ? entry.reading?.words : undefined,
      timeRequired: article && entry.reading !== undefined ? `PT${String(entry.reading.minutes)}M` : undefined,
      url,
      mainEntityOfPage: article ? url : undefined,
      inLanguage: entry.locale,
      publisher:
        article && site.name !== undefined ? Object.freeze({ '@type': 'Organization', name: site.name }) : undefined,
    }),
  });
}

/**
 * A `BreadcrumbList` from a breadcrumb's steps.
 *
 * @param crumbs - The steps, labels already translated (e.g. `breadcrumbOf`'s, its message keys translated).
 * @param site - The site's origin.
 * @returns A frozen `BreadcrumbList`: positions from 1, absolute links; a step without a page has no `item`.
 *
 * @example
 * breadcrumbListOf([{ label: 'Accueil', url: '/' }, { label: 'Blog', url: '/blog' }], site);
 */
export function breadcrumbListOf(
  crumbs: readonly { readonly label: string; readonly url?: string | undefined }[],
  site: Site,
): StructuredData {
  const absolute = absoluteOn(site);

  return Object.freeze({
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: Object.freeze(
      crumbs.map((crumb, index) =>
        Object.freeze({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.label,
          ...(crumb.url === undefined ? {} : { item: absolute(crumb.url) }),
        }),
      ),
    ),
  });
}

/**
 * A `Person`, e.g. for an author's term page.
 *
 * @param person - The name, the page, and optionally an image, a bio and profiles elsewhere.
 * @param site - The site's origin.
 * @returns A frozen `Person`, absolute URLs, empty properties left out.
 *
 * @example
 * personOf({ name: 'Gustave', url: '/authors/gustave', image: '/authors/gustave.svg' }, site);
 */
export function personOf(
  person: {
    readonly name: string;
    readonly url: string;
    readonly image?: string | undefined;
    readonly description?: string | undefined;
    readonly sameAs?: readonly string[] | undefined;
  },
  site: Site,
): StructuredData {
  const absolute = absoluteOn(site);

  return Object.freeze({
    '@context': CONTEXT,
    '@type': 'Person',
    ...defined({
      name: person.name,
      url: absolute(person.url),
      image: person.image === undefined ? undefined : absolute(person.image),
      description: person.description === undefined ? undefined : plainSpaces(person.description),
      sameAs: person.sameAs === undefined || person.sameAs.length === 0 ? undefined : Object.freeze([...person.sameAs]),
    }),
  });
}

/**
 * A `CreativeWorkSeries`, e.g. for a series term page listing its parts in reading order.
 *
 * @param series - The series' name, URL, optional description, locale, and ordered parts.
 * @param site - The site's origin.
 * @returns A frozen `CreativeWorkSeries`, absolute URLs, empty properties left out.
 *
 * @example
 * creativeWorkSeriesOf({ name: 'Type discipline', url: '/series/type-discipline', parts: [{ name: 'Part 1', url: '/blog/a', position: 1 }] }, site);
 */
export function creativeWorkSeriesOf(
  series: {
    readonly name: string;
    readonly url: string;
    readonly description?: string | undefined;
    readonly locale?: string | undefined;
    readonly parts?: readonly { readonly name: string; readonly url: string; readonly position?: number | undefined }[];
  },
  site: Site,
): StructuredData {
  const absolute = absoluteOn(site);
  const parts = series.parts ?? [];

  return Object.freeze({
    '@context': CONTEXT,
    '@type': 'CreativeWorkSeries',
    ...defined({
      name: series.name,
      url: absolute(series.url),
      description: series.description === undefined ? undefined : plainSpaces(series.description),
      inLanguage: series.locale,
      hasPart:
        parts.length === 0
          ? undefined
          : Object.freeze(
              parts.map((part, index) =>
                Object.freeze({
                  '@type': 'CreativeWork',
                  position: part.position ?? index + 1,
                  name: part.name,
                  url: absolute(part.url),
                }),
              ),
            ),
    }),
  });
}

/**
 * A `CollectionPage`, e.g. for a folder, blog index, archive or term page listing entries.
 *
 * @param collection - The page's name, URL, optional description, locale and listed items in order.
 * @param site - The site's origin and optional name.
 * @returns A frozen `CollectionPage` with absolute URLs, plain-space description and an optional `ItemList`
 *   `mainEntity`; empty properties are left out.
 *
 * @example
 * collectionPageOf({ name: 'Blog', url: '/blog', items: [{ name: 'Launch', url: '/blog/launch' }] }, site);
 */
export function collectionPageOf(
  collection: {
    readonly name: string;
    readonly url: string;
    readonly description?: string | undefined;
    readonly locale?: string | undefined;
    readonly items?: readonly { readonly name: string; readonly url: string; readonly position?: number | undefined }[];
  },
  site: Site,
): StructuredData {
  const absolute = absoluteOn(site);
  const items = collection.items ?? [];

  return Object.freeze({
    '@context': CONTEXT,
    '@type': 'CollectionPage',
    ...defined({
      name: collection.name,
      url: absolute(collection.url),
      description: collection.description === undefined ? undefined : plainSpaces(collection.description),
      inLanguage: collection.locale,
      mainEntity:
        items.length === 0
          ? undefined
          : Object.freeze({
              '@type': 'ItemList',
              numberOfItems: items.length,
              itemListElement: Object.freeze(
                items.map((item, index) =>
                  Object.freeze({
                    '@type': 'ListItem',
                    position: item.position ?? index + 1,
                    name: item.name,
                    url: absolute(item.url),
                  }),
                ),
              ),
            }),
    }),
  });
}

/**
 * The text of a `<script type="application/ld+json">`.
 *
 * @param data - One schema.org object, or several.
 * @returns JSON with every `<` escaped, so that no value can close the script (`</script>`) or open a comment; it
 *   parses back to the same data.
 *
 * @example
 * <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([data, breadcrumb]) }} />
 */
export function jsonLd(data: StructuredData | readonly StructuredData[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
