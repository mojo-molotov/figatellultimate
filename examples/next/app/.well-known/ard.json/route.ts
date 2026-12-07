/** The site's Agentic Resource Discovery manifest (ARD v0.91), where agents look for it: its agent skill. */
import { siteCore } from '../../../lib/routes';

export const dynamic = 'force-static';

const route = siteCore.ardRoutes?.ard;

if (route === undefined) throw new Error('siteCore.ardRoutes is not configured.');

export const { GET } = route;
