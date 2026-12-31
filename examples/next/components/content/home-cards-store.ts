/**
 * The cards a reader has unlocked on the home page, kept from one visit to the next.
 *
 * Without storage (blocked, or full), they last as long as the page. The server and the first render know none.
 */
import { useMemo, useSyncExternalStore } from 'react';

import { HOME_CARDS_STORAGE_KEY, parseUnlocked, type CardId } from './home-cards-state';

const listeners = new Set<() => void>();
let unsaved = '';

function read(): string {
  try {
    const stored = window.localStorage.getItem(HOME_CARDS_STORAGE_KEY) ?? '';

    return unsaved === '' ? stored : parseUnlocked(`${stored} ${unsaved}`).join(' ');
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
 * @param id - The card.
 */
export function unlockCard(id: CardId): void {
  unsaved = parseUnlocked(`${read()} ${id}`).join(' ');

  try {
    window.localStorage.setItem(HOME_CARDS_STORAGE_KEY, unsaved);
    unsaved = '';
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
export function useUnlockedCards(): readonly CardId[] {
  const stored = useSyncExternalStore(subscribe, read, () => '');

  return useMemo(() => parseUnlocked(stored), [stored]);
}
