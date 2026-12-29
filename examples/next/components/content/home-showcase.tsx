/** What comes with every site, as nine short cards on the example's home page. */
import type { ReactNode } from 'react';

/** Localized copy rendered by `<HomeShowcase>`. */
export interface HomeShowcaseCopy {
  readonly title: string;
  readonly lead: string;
  readonly items: readonly { readonly title: string; readonly badge: string; readonly summary: string }[];
}

/**
 * Nine cards, all readable at once.
 *
 * @param props - Localized cards.
 * @returns The section (`data-slot="home-showcase"`).
 */
export function HomeShowcase({ copy }: { readonly copy: HomeShowcaseCopy }): ReactNode {
  return (
    <section data-slot="home-showcase" aria-labelledby="home-showcase-title">
      <h3 data-slot="mdx-h3" id="home-showcase-title">
        {copy.title}
      </h3>
      <p data-slot="mdx-p">{copy.lead}</p>
      <ul data-slot="showcase-list">
        {copy.items.map(({ title, badge, summary }) => (
          <li key={title} data-slot="showcase-card">
            <small>{badge}</small>
            <strong>{title}</strong>
            <p data-slot="showcase-summary">{summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
