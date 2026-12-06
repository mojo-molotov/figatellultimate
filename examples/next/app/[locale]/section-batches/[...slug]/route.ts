/** Static JSON batches for paged navigation sections (`/section-batches/<section>/<batch>`). */
import { sectionBatches } from '../../../../lib/routes';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { GET, generateStaticParams } = sectionBatches.sectionBatchesRoute;
