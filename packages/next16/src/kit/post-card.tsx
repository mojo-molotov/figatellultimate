/** Post preview card combining `<Collector>` hover effects and `<EntryCard>`. */
import { Collector } from '@figatellultimate/visual-effects';
import type { CardData } from '@figatellultimate/site/blog';
import { EntryCard, type EntryCardHeadingLevel } from '@figatellultimate/ui';
import type { ReactNode } from 'react';

/** Props of `NextPostCard`. */
export interface NextPostCardProps {
  /** Serializable card preview data produced by `cardOf`. */
  readonly card: CardData;
  /** Heading level of the card title (`2` by default, `3` inside category sections). */
  readonly headingLevel?: EntryCardHeadingLevel | undefined;
  /** Whether the cover image loads eagerly (above the fold on mobile). */
  readonly priority?: boolean | undefined;
  /** Responsive `sizes` attribute overriding `EntryCard`'s default. */
  readonly imageSizes?: string | undefined;
}

/**
 * Renders one post card wrapped in `<Collector>` with consistent `data-key` and image priority props.
 *
 * @param props - Card data, heading level, priority flag, and optional responsive `imageSizes`.
 * @returns The interactive post card element.
 *
 * @example
 * <NextPostCard card={card} priority={rank === 0} />
 */
export function NextPostCard({ card, headingLevel = 2, priority = false, imageSizes }: NextPostCardProps): ReactNode {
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
