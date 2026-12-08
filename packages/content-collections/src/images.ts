/**
 * `@figatellultimate/content-collections/images`: the rehype plugin measuring an entry's local images
 * (`image-sizes.ts`), for the user's Content Collections config.
 *
 * Key design decision: an entry point of its own, apart from `/config`, because it reads files (Node's `fs`). `/config`
 * stays free of any import, so that a config typechecks and loads without Node's types or the builder.
 */
export { rehypeImageSizes } from './image-sizes.js';
