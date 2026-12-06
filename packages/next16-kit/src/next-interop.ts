'use client';

/**
 * ESM/CJS default-export interop for `next/link.js` and `next/image.js`: under NodeNext ESM, importing Next's CJS
 * entry points yields `{ default: Component }`, whereas bundlers such as Turbopack unwrap `__esModule` directly to
 * `Component`.
 */
import NextImageModule from 'next/image.js';
import NextLinkModule from 'next/link.js';

function unwrap<T>(value: T | { readonly default: T }): T {
  return typeof value === 'object' && value !== null && 'default' in value ? value.default : value;
}

/** Resolved `next/link` component working across NodeNext ESM and Next.js bundlers. */
export const NextLink: typeof NextLinkModule.default = unwrap<typeof NextLinkModule.default>(NextLinkModule);

/** Resolved `next/image` component working across NodeNext ESM and Next.js bundlers. */
export const NextImage: typeof NextImageModule.default = unwrap<typeof NextImageModule.default>(NextImageModule);
