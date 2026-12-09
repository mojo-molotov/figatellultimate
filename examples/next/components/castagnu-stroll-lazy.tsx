'use client';

/**
 * Castagnu's stroll, loaded on demand: its code and its moods reach the browser only on a page that shows him, after
 * the page itself, and never on the server (it reads the screen and the scroll).
 */
import dynamic from 'next/dynamic';

/**
 * Castagnu strolling across the page now and then (`castagnu-stroll.tsx`), loaded once the page is interactive.
 *
 * @example
 * <LazyCastagnuStroll />
 */
export const LazyCastagnuStroll = dynamic(() => import('./castagnu-stroll'), { ssr: false });
