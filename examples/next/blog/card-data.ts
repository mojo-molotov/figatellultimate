/**
 * A post's card and a folder's section as data, their texts already translated: written once, as schemas. The server
 * builds them (`posts-data.ts`), the listings' JSON carries them, and the browser checks them (`listing-index.ts`)
 * before rendering them alike (`cards.tsx`): a field the schema does not know would be dropped from every card the
 * browser renders, so the types are derived from the schemas, never written beside them.
 */
import * as v from 'valibot';

const Term = v.object({ key: v.string(), label: v.string() });
const Author = v.object({
  key: v.string(),
  name: v.string(),
  avatar: v.optional(v.string()),
  bio: v.optional(v.string()),
  href: v.optional(v.string()),
});

/** A post's card: what `EntryCard` takes. */
export const Card = v.object({
  href: v.string(),
  title: v.string(),
  description: v.optional(v.string()),
  image: v.optional(v.string()),
  date: v.optional(v.string()),
  // Its reading time, worded for the locale (`4 min de lecture`).
  reading: v.optional(v.string()),
  locale: v.string(),
  tags: v.array(Term),
  authors: v.array(Author),
  labels: v.object({ tags: v.string(), authors: v.string(), more: v.string() }),
  // The series it belongs to: its title, the post's place in it (`Type discipline · 2/4`), and its page.
  series: v.optional(v.object({ title: v.string(), label: v.string(), href: v.string() })),
});

/** A subfolder's section: a category's card, or a subcategory with its latest posts and its "see more". */
export const Section = v.object({
  title: v.string(),
  // Its own page, when it has one.
  href: v.optional(v.string()),
  description: v.optional(v.string()),
  image: v.optional(v.string()),
  // Its latest posts' cards, newest first (a category's page); none at the root.
  posts: v.array(Card),
  // Towards its every post, when its preview holds fewer.
  more: v.optional(v.object({ href: v.string(), text: v.string() })),
});

/** A post's card as data, its texts translated. */
export type CardData = v.InferOutput<typeof Card>;

/** A subfolder's section as data, its texts translated. */
export type SectionData = v.InferOutput<typeof Section>;
