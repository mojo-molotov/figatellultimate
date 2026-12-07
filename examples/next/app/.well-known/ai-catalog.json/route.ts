/** The same manifest at ARD's predecessor's path (AI Catalog) for tools not yet on ARD. */
import { siteCore } from '../../../lib/routes';

export const dynamic = 'force-static';

const route = siteCore.ardRoutes?.aiCatalog;

if (route === undefined) throw new Error('siteCore.ardRoutes is not configured.');

export const { GET } = route;
