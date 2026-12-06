/** A post's card preview rendered through `<Collector>` and `<EntryCard>`. */
import { Collector } from '@figatellultimate/effects';
import type { CardData } from '@figatellultimate/site/blog';
import { EntryCard, type EntryCardHeadingLevel } from '@figatellultimate/ui';
import type { ReactNode } from 'react';

/** Renders one post card with the site's hover collector effect. */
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
