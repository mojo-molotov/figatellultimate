'use client';

/**
 * Castagna's stroll, loaded on demand: its code and its moods reach the browser only on a page that shows it, after
 * the page itself, and never on the server (it reads the screen and the scroll).
 */
import dynamic from 'next/dynamic';

/**
 * Castagna strolling across the page now and then (`castagna-stroll.tsx`), loaded once the page is interactive.
 *
 * @example
 * <LazyCastagnaStroll />
 */
export const LazyCastagnaStroll = dynamic(() => import('./castagna-stroll'), { ssr: false });
