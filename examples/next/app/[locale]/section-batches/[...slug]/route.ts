/** Static JSON batches for multi-page navigation sections (`/section-batches/docs/1`). */
import { sectionBatchesRoute } from '@figatellultimate/next16/listing-index';

import { urlOf } from '#figatellultimate/urls';

import { allSectionBatchParams, SECTION_BATCH_SIZE, sectionItemsOf } from '../../../../lib/section-batches';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const { GET, generateStaticParams } = sectionBatchesRoute({
  listings: allSectionBatchParams,
  urlOf,
  itemsOf: sectionItemsOf,
  isCard: (item) => item.kind === 'card',
  batchSize: SECTION_BATCH_SIZE,
});
