/** Static JSON batches for the chronological blog archive (`/archive-batches/<batch>`). */
import { archiveBatches } from '../../../../lib/routes';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { GET, generateStaticParams } = archiveBatches.archiveBatchesRoute;
