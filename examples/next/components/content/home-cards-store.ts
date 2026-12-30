/**
 * The cards a reader has unlocked on the home page, kept from one visit to the next.
 *
 * Without storage (blocked, or full), they last as long as the page. The server and the first render know none.
 */
import { useMemo, useSyncExternalStore } from 'react';

import { HOME_CARDS_STORAGE_KEY, parseUnlocked } from './home-cards-state';
import type { DialogueId } from './home-dialogue-state';

const listeners = new Set<() => void>();
let unsaved = '';

function read(): string {
  try {
    return window.localStorage.getItem(HOME_CARDS_STORAGE_KEY) ?? unsaved;
  } catch {
    return unsaved;
  }
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

/**
 * Keeps a card unlocked.
 *
 * @param id - The character who gave it.
 */
export function unlockCard(id: DialogueId): void {
  unsaved = parseUnlocked(`${read()} ${id}`).join(' ');

  try {
    window.localStorage.setItem(HOME_CARDS_STORAGE_KEY, unsaved);
  } catch {
    // The cards then last as long as the page.
  }

  for (const listener of listeners) listener();
}

/**
 * The cards unlocked so far.
 *
 * @returns Their ids, in the order of the deck.
 */
export function useUnlockedCards(): readonly DialogueId[] {
  const stored = useSyncExternalStore(subscribe, read, () => '');

  return useMemo(() => parseUnlocked(stored), [stored]);
}
