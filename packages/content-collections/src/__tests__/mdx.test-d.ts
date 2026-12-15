import { describe, it } from 'vitest';

import { createMdxTransform } from '../config.js';

interface Post {
  readonly content: string;
  readonly _meta: { readonly filePath: string };
  readonly title: string;
}

describe('createMdxTransform', () => {
  it('takes a compiler reading the page’s content and metadata, what a worker receives', () => {
    createMdxTransform<Post['_meta'], string>({
      compile: (_context, document) => Promise.resolve(`${document._meta.filePath}: ${document.content}`),
    });
  });

  it('refuses a compiler reading the frontmatter, which a worker never receives', () => {
    createMdxTransform({
      // @ts-expect-error -- `title` is not sent to a worker.
      compile: (_context, document: Post) => Promise.resolve(document.title),
    });
  });
});
