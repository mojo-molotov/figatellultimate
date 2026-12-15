/** Static Markdown route serving each LLM-exposed page at `<page>.md`. */
import { siteCore } from '../../../../lib/routes';

export const { generateStaticParams, GET } = siteCore.llmsRoutes.markdown;
