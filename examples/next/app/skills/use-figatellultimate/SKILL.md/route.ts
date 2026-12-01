/** The agent skill teaching figatellultimate, as the repository holds it: listed by the site's ARD catalog. */
import { CONTENT_TYPES } from '@figatellultimate/next16/routes';

import { skillText } from '../../../../lib/agents';

export const dynamic = 'force-static';

export function GET(): Response {
  return new Response(skillText(), { headers: { 'content-type': CONTENT_TYPES.markdown } });
}
