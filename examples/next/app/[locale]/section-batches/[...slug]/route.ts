/** Static JSON batches for paged navigation sections (`/section-batches/<section>/<batch>`). */
import { sectionBatches } from '../../../../lib/routes';

export const { GET, generateStaticParams } = sectionBatches.sectionBatchesRoute;
