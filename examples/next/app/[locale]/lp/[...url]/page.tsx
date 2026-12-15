/** The landing pages' route: each landing page, prerendered with its metadata. */
import { siteKit } from '../../../../lib/site';

const route = siteKit.entryRoute('lp');

export const { generateStaticParams, generateMetadata } = route;
export default route.Page;
