/**
 * The Tailwind page's live demonstration (`content/pages/docs/tailwind.mdx`): a block built with Tailwind's utilities
 * alone, every one bound to a token by `@figatellultimate/themes/tailwind.css`, so that it follows the layout, the
 * palette and the brightness the reader picks, as the components do.
 *
 *     the block       bg-surface · text-fg · border-border · rounded-fig · shadow-fig · p-4 (half-spaces)
 *     its badge       dark:hidden / hidden dark:inline   the `dark:` variant, forced or the system's
 *     its tiles       bg-bg · bg-accent text-accent-fg · bg-mark-bg text-mark-fg
 *     its paragraph   max-w-narrow                       the reading column's width
 *
 * Key design decision: no text of its own, its labels from the page (each locale's MDX), as every component's; its
 * paragraphs carry slots of their own (every primitive of a body does, `verify.ts`), which no stylesheet styles, so
 * that what it shows is the utilities' work alone. Checked by `browse.ts`: its colors are
 * the palette's, light and dark.
 */
import type { ReactNode } from 'react';

/** The demonstration's texts, from the page. */
export interface TailwindDemoProps {
  readonly title: string;
  readonly body: string;
  readonly day: string;
  readonly night: string;
  readonly page: string;
  readonly accent: string;
  readonly mark: string;
}

/**
 * A block of utilities, bound to the tokens.
 *
 * @param props - Its title, its paragraph, its badge by day and by night, and its three tiles' names.
 * @returns The block (`data-tailwind-demo`, for `browse.ts` to find it).
 */
export function TailwindDemo({ title, body, day, night, page, accent, mark }: TailwindDemoProps): ReactNode {
  const tile = 'grid min-h-16 place-items-center rounded-fig border border-border px-3 py-2 text-sm font-semibold';

  return (
    <section
      data-tailwind-demo=""
      className="my-6 grid gap-4 rounded-fig border border-border bg-surface p-4 text-fg shadow-fig sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Not a heading: a block of the page, out of its outline and its table of contents. */}
        <p data-slot="tailwind-demo-title" className="m-0 font-heading text-lg font-semibold">
          {title}
        </p>
        <span className="rounded-full border border-border bg-bg px-3 py-1 text-sm text-muted">
          <span className="dark:hidden">{day}</span>
          <span className="hidden dark:inline">{night}</span>
        </span>
      </div>
      <p data-slot="tailwind-demo-body" className="m-0 max-w-narrow text-muted">
        {body}
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <span data-tailwind-tile="page" className={`${tile} bg-bg text-fg`}>
          {page}
        </span>
        <span data-tailwind-tile="accent" className={`${tile} bg-accent text-accent-fg`}>
          {accent}
        </span>
        <span data-tailwind-tile="mark" className={`${tile} bg-mark-bg text-mark-fg`}>
          {mark}
        </span>
      </div>
    </section>
  );
}
