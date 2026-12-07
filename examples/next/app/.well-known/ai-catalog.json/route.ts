/** The same manifest at ARD's predecessor's path (AI Catalog) for tools not yet on ARD. */
import { siteCore } from '../../../lib/routes';

export const dynamic = 'force-static';

// There by type: the site core is given its `agents`, so this route needs no check.
export const { GET } = siteCore.ardRoutes.aiCatalog;
