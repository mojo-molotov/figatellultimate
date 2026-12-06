/** The series' route: each series' page, its parts in reading order, prerendered. */
import { blog } from '../../../../lib/blog';

export const dynamicParams = true;

export const { generateStaticParams, generateMetadata } = blog.seriesRoute;
export default blog.seriesRoute.Page;
