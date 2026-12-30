'use client';

/**
 * The home page's Corsicamons and their deck of cards: a character heard to its last line gives its card.
 *
 *     a character's last line ──> `unlockCard` ──> pending until the deck has turned the card over
 *     a press on a secret card ──> the dialogue opens its character, at its first line or where it stopped
 */
import { useCallback, useRef, useState, type ReactNode } from 'react';

import { HomeCards, preloadCardScenes, type HomeCardsCopy } from './home-cards';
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
  const [pending, setPending] = useState<readonly DialogueId[]>([]);
  const dialogueRef = useRef<HomeDialogueHandle>(null);

  // The same at every render: a new one would start the card's turn again.
  const shown = useCallback((): void => {
    setPending([]);
  }, []);

  const give = useCallback(
    (id: DialogueId): void => {
      if (unlocked.includes(id)) return;

      preloadCardScenes();
      setPending((waiting) => [...waiting, id]);
      unlockCard(id);
    },
    [unlocked],
  );

  return (
    <>
      <HomeDialogue ref={dialogueRef} copy={dialogue} onHeard={give} />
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
