/** The site's Agentic Resource Discovery manifest (ARD v0.91), where agents look for it: its agent skill. */
import { ardRoute } from '@figatellultimate/next16/routes';

import { agentCatalog } from '../../../lib/agents';

export const dynamic = 'force-static';

export const { GET } = ardRoute(agentCatalog);
