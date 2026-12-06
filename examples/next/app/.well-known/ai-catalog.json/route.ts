/** The same manifest at ARD's predecessor's path (AI Catalog) for tools not yet on ARD. */
import { aiCatalogRoute } from '@figatellultimate/next16/routes';

import { agentCatalog } from '../../../lib/agents';

export const dynamic = 'force-static';
export const { GET } = aiCatalogRoute(agentCatalog);
