'use client';

/**
 * The home page's parade, loaded on demand: its code and its sprites reach the browser only on the home page, after
 * the page itself, and never on the server (it reads the screen, the scroll and the reader's motion setting).
 */
import dynamic from 'next/dynamic';

/**
 * Corsicamons crossing the home page now and then (`corsicamon-parade.tsx`), loaded once the page is interactive.
 *
 * @example
 * <CorsicamonParade />
 */
export const CorsicamonParade = dynamic(() => import('./corsicamon-parade'), { ssr: false });
