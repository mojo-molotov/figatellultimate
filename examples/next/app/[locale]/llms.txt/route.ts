/** Static `llms.txt` index per locale. */
import { siteCore } from '../../../lib/routes';

export const { generateStaticParams, GET } = siteCore.llmsRoutes.txt;
