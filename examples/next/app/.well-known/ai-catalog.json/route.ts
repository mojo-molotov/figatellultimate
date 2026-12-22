/** The same manifest at the path AI Catalog registers, which agents fetch as well as ARD's. */
import { siteCore } from '../../../lib/routes';

// There by type: the site core is given its `agents`, so this route needs no check.
export const { GET, generateStaticParams } = siteCore.ardRoutes.aiCatalog;
