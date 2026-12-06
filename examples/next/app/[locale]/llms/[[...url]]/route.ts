/** Static Markdown route serving each LLM-exposed page at `<page>.md`. */
import { siteCore } from '../../../../lib/routes';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { generateStaticParams, GET } = siteCore.llmsRoutes.markdown;
