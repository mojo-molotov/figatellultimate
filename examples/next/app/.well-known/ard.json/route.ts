/** The site's Agentic Resource Discovery manifest (ARD v0.91), where agents look for it: its agent skill. */
import { siteCore } from '../../../lib/routes';

export const dynamic = 'force-static';

// There by type: the site core is given its `agents`, so this route needs no check.
export const { GET } = siteCore.ardRoutes.ard;
