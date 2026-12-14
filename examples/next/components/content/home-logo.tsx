/** The home page's centered brand image, placed before its title in both site layouts. */
import Image from 'next/image';
import type { ReactNode } from 'react';

/**
 * Renders the figatellultimate logo at the top of the home page.
 *
 * @returns The preloaded, centered logo; the adjacent title is centered by the example stylesheet.
 *
 * @example
 * <HomeLogo />
 */
export function HomeLogo(): ReactNode {
  return (
    <Image
      data-slot="home-logo"
      src="/figatellultimate-logo.png"
      alt="figatellultimate"
      width={1714}
      height={1303}
      sizes="(min-width: 36rem) 36rem, 100vw"
      preload
    />
  );
}
