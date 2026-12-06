/**
 * A post's card as data, and its rendering: the server renders a page's cards, the browser those of a filtered view
 * from the listing's index (`listing-index.ts`). Plain data, so that both sides render the same card; a folder page's
 * sections alike (`SectionData`, rendered by `folder-sections.tsx`).
 */
import { Collector } from '@figatellultimate/effects';
import { EntryCard, type EntryCardHeadingLevel } from '@figatellultimate/ui';
import type { ReactNode } from 'react';

import type { CardData } from '@figatellultimate/site/blog';

export type { CardData, SectionData } from '@figatellultimate/site/blog';

/**
 * A post's preview: its Open Graph image, title, localized date, description, tags, and authors.
 *
 * @param props - The card's data; its title's heading level: 2 (default) right under the page's title, 3 under a
 *   section's heading; and whether it is the first card in view, its image then loaded at once (the page's LCP).
 * @returns The card, standing out while its link is hovered (the site's own effect).
 */
export function PostCard({
  card,
  headingLevel = 2,
  priority = false,
  imageSizes,
}: {
  readonly card: CardData;
  readonly headingLevel?: EntryCardHeadingLevel;
  readonly priority?: boolean;
  readonly imageSizes?: string | undefined;
}): ReactNode {
  return (
    <Collector>
      <EntryCard
        data-key={card.href}
        headingLevel={headingLevel}
        priority={priority}
        imageSizes={imageSizes}
        {...card}
      />
    </Collector>
  );
}
