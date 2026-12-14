'use client';

/**
 * Optional router coordination for lists that grow after navigation. The list owns the batches and the router owns
 * the scroll once it has committed the destination and the list has rendered the batches it can restore.
 */
import { createContext, type Context } from 'react';

/** A scroll-loaded list's contents and position as the reader left them. */
export interface BatchScrollSnapshot {
  readonly loaded: number;
  readonly scrollY: number;
}

/** A router's scroll coordination for one mounted list in one history entry. */
export interface BatchScrollVisit {
  readonly previous: BatchScrollSnapshot | undefined;
  readonly save: (snapshot: BatchScrollSnapshot) => void;
  readonly ready: () => void;
}

/** The current router's coordination, or `null` for the standalone history and link behavior. */
export const BatchScrollContext: Context<((key: string, canRestore: boolean) => BatchScrollVisit) | null> =
  createContext<((key: string, canRestore: boolean) => BatchScrollVisit) | null>(null);
