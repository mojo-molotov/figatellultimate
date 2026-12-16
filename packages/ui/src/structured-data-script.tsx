/**
 * JSON-LD structured data `<script>` tag: server-safe (no `'use client'`), delegating safe escaping to `jsonLd` of
 * `@figatellultimate/site`.
 */
import { jsonLd, type StructuredData } from '@figatellultimate/site';
import type { ReactNode } from 'react';

/** Props of `StructuredDataScript`. */
export interface StructuredDataScriptProps {
  /** One JSON-LD object or an array of objects (`@graph`). */
  readonly data: StructuredData | readonly StructuredData[];
}

/**
 * Renders `<script type="application/ld+json">` with safely escaped JSON-LD.
 *
 * @param props - The structured data payload.
 * @returns A `<script type="application/ld+json">` element.
 *
 * @example
 * <StructuredDataScript data={{ '@context': 'https://schema.org', '@type': 'WebPage' }} />
 */
export function StructuredDataScript({ data }: StructuredDataScriptProps): ReactNode {
  // nosemgrep: react-dangerouslysetinnerhtml -- `jsonLd` escapes the data (`structured-data.test.ts`)
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
