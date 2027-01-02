// The shape of every locale's messages, written once: figatellultimate's skeleton
// (`content` and `taxonomies`, derived from the content) spread first, then the kit's UI schema fragments and the
// app's own keys as holes. A new folder or taxonomy term enters through the skeleton: every locale stops compiling
// until it is translated.
import {
  blogUiMessageSchema,
  sectionsUiMessageSchema,
  siteUiMessageSchema,
} from '@figatellultimate/next16/kit/messages';
import { skeleton, type MessageSchema, type MessagesOf } from '#figatellultimate/messages';

const _ = '';

export const schema = {
  ...skeleton,
  nav: { blog: _ },
  ui: {
    ...siteUiMessageSchema,
    ...blogUiMessageSchema,
    ...sectionsUiMessageSchema,
    appearance: { ...siteUiMessageSchema.appearance, bavella: _ },
    backToTop: _,
    footer: { ...siteUiMessageSchema.footer, backToTop: _ },
    search: { ...siteUiMessageSchema.search, filter: _ },
    collections: { pages: _, blog: _ },
  },
} as const satisfies MessageSchema;

/** What every locale writes, the default one included: the schema's keys, a text for each hole. */
export type AppMessages = MessagesOf<typeof schema>;
