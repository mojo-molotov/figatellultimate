/** Localized 404 page with navigation, theme, footer, home link and dark-theme backdrop. */
import type { ReactNode } from 'react';

import { siteKit } from '../../lib/site';

export default function NotFound(): Promise<ReactNode> {
  return siteKit.NotFound({ backdrop: '/covers/placeholder-151.jpeg' });
}
