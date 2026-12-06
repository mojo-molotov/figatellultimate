/** The root route: pages (home, documentation and its `/page/N` slices), prerendered with their metadata. */
import { sections } from '../../../lib/sections';

export const dynamicParams = true;

export const { generateStaticParams, generateMetadata } = sections.pagesRoute;
export default sections.pagesRoute.Page;
