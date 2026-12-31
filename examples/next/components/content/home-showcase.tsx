'use client';

/**
 * The home page's Corsicamons and their deck of cards: a character gives a bonus card with its last line but one, then
 * its own with the last.
 *
 *     a character's line ──> `cardGivenBy` ──> `unlockCard` ──> pending until the deck has turned the card over
 *     a press on a secret card ──> the dialogue opens its character, at its first line or where it stopped
 */
import { useCallback, useRef, useState, type ReactNode } from 'react';

import { HomeCards, preloadCardScenes, type HomeCardsCopy } from './home-cards';
import { cardGivenBy, type CardId } from './home-cards-state';
import { unlockCard, useUnlockedCards } from './home-cards-store';
import { HomeDialogue, type HomeDialogueCopy, type HomeDialogueHandle } from './home-dialogue';
import type { DialogueId } from './home-dialogue-state';

/**
 * The characters, then the cards they give.
 *
 * @param props - Localized texts of both, and the page's language.
 * @returns Two sections.
 *
 * @example
 * <HomeShowcase dialogue={copy.dialogue} cards={copy.cards} locale="en" />
 */
export function HomeShowcase({
  dialogue,
  cards,
  locale,
}: {
  readonly dialogue: HomeDialogueCopy;
  readonly cards: HomeCardsCopy;
  readonly locale: 'en' | 'fr';
}): ReactNode {
  const unlocked = useUnlockedCards();
  const [pending, setPending] = useState<readonly CardId[]>([]);
  const dialogueRef = useRef<HomeDialogueHandle>(null);

  // The same at every render: a new one would start the card's turn again.
  const shown = useCallback((id: CardId): void => {
    setPending((waiting) => waiting.filter((card) => card !== id));
  }, []);

  const give = useCallback(
    (speaker: DialogueId, left: number): void => {
      const id = cardGivenBy(speaker, left);

      if (id === null || unlocked.includes(id)) return;

      preloadCardScenes();
      // Only the two of one character turn before the reader's eyes: more would be a wait.
      setPending((waiting) => [...waiting.filter((card) => card.startsWith(speaker)), id]);
      unlockCard(id);
    },
    [unlocked],
  );

  return (
    <>
      <HomeDialogue ref={dialogueRef} copy={dialogue} onLine={give} />
      <HomeCards
        copy={cards}
        cast={dialogue.cast}
        locale={locale}
        unlocked={unlocked}
        pending={pending}
        onTurned={shown}
        onListen={(id) => dialogueRef.current?.listenTo(id)}
      />
    </>
  );
}
