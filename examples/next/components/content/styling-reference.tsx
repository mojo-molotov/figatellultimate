/**
 * The Interface page's reference of the packages' styling API (`content/pages/docs/interface.mdx`): every slot an app
 * or a theme can target, by package, and every token, with the packages that set it.
 *
 *     tooling/styling-surface.json ──> slots by package ──> a table: package · its slots
 *                                  └─> tokens ───────────> a table: token · the packages setting it
 *
 * Key design decisions:
 *     - Read from `tooling/styling-surface.json`, which a test keeps equal to what the code sets and the stylesheets
 *       declare (`tooling/__tests__/slots.test.ts`): never out of date, and nothing generated for the page.
 *     - Laid out as the page's own tables: the MDX registry's slots (`mdx-table`, `mdx-th`, `mdx-code`…), so that it
 *       looks like the article around it and every primitive of the body carries its slot (`verify.ts`).
 *     - No text of its own: its column headings come from the page (each locale's MDX), as every component's.
 *     - Out of the search index (`data-pagefind-ignore="all"`), said where it is written: a list of names, never a
 *       sentence to find nor an excerpt to show. `@figatellultimate/pagefind` leaves every table of code only out too;
 *       the mark keeps this one out should a cell ever hold a word.
 */
import { ScrollRegion } from '@figatellultimate/ui';
import type { ReactNode } from 'react';

import surface from '../../../../tooling/styling-surface.json' with { type: 'json' };

/** The reference's column headings, from the page. */
export interface StylingReferenceProps {
  /** The slots table's first column: a package. */
  readonly packageHeading: string;
  /** The slots table's second column: its slots. */
  readonly slotsHeading: string;
  /** The tokens table's first column: a token. */
  readonly tokenHeading: string;
  /** The tokens table's second column: the packages setting it. */
  readonly packagesHeading: string;
}

/** Each package with the slots it sets, packages and slots in the surface's order. */
function slotsByPackage(): [string, string[]][] {
  const packages = new Map<string, string[]>();

  for (const [slot, owners] of Object.entries(surface.slots))
    for (const owner of owners) packages.set(owner, [...(packages.get(owner) ?? []), slot]);

  return [...packages].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

/** A cell's names, each as inline code, separated as a list. */
function names(values: readonly string[]): ReactNode {
  return values.map((value, index) => (
    <span key={value}>
      {index > 0 ? ', ' : null}
      <code data-slot="mdx-code">{value}</code>
    </span>
  ));
}

/**
 * Renders the packages' slots and tokens as two tables, from the styling surface the repository keeps.
 *
 * @param props - The column headings, from the page.
 * @returns The two tables.
 *
 * @example
 * <StylingReference packageHeading="Package" slotsHeading="Slots" tokenHeading="Token" packagesHeading="Packages" />
 */
export function StylingReference({
  packageHeading,
  slotsHeading,
  tokenHeading,
  packagesHeading,
}: StylingReferenceProps): ReactNode {
  return (
    <>
      <ScrollRegion data-slot="mdx-table">
        <table data-pagefind-ignore="all">
          <thead>
            <tr data-slot="mdx-tr">
              <th data-slot="mdx-th">{packageHeading}</th>
              <th data-slot="mdx-th">{slotsHeading}</th>
            </tr>
          </thead>
          <tbody>
            {slotsByPackage().map(([owner, slots]) => (
              <tr key={owner} data-slot="mdx-tr">
                <td data-slot="mdx-td">
                  <code data-slot="mdx-code">{owner}</code>
                </td>
                <td data-slot="mdx-td">{names(slots)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <ScrollRegion data-slot="mdx-table">
        <table data-pagefind-ignore="all">
          <thead>
            <tr data-slot="mdx-tr">
              <th data-slot="mdx-th">{tokenHeading}</th>
              <th data-slot="mdx-th">{packagesHeading}</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(surface.tokens).map(([token, owners]) => (
              <tr key={token} data-slot="mdx-tr">
                <td data-slot="mdx-td">
                  <code data-slot="mdx-code">{token}</code>
                </td>
                <td data-slot="mdx-td">{names(owners)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
    </>
  );
}
