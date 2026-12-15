/** Static JSON batches for the chronological blog archive (`/archive-batches/<batch>`). */
import { archiveBatches } from '../../../../lib/routes';

export const { GET, generateStaticParams } = archiveBatches.archiveBatchesRoute;
