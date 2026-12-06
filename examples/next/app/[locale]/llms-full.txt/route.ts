/** Static `llms-full.txt` bundle per locale. */
import { siteCore } from '../../../lib/routes';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { generateStaticParams, GET } = siteCore.llmsRoutes.full;
