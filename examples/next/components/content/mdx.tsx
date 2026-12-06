/** The MDX components: built by `createMdxComponents` of `@figatellultimate/ui` with the app's translated wrappers. */
import { MDXContent } from '@content-collections/mdx/react';
import { createMdxComponents } from '@figatellultimate/ui';
import type { ComponentProps, ReactNode } from 'react';

import { Archive } from '../blog/archive';
import { Aside } from './callout';
import { Code, CodeGroup } from './code';
import { TailwindDemo } from './tailwind-demo';
import { Zoom } from './zoom';

const components = createMdxComponents({
  codeGroup: CodeGroup,
  overrides: {
    pre: Code,
    img: Zoom,
    aside: Aside,
    Archive,
    TailwindDemo,
  },
}) satisfies ComponentProps<typeof MDXContent>['components'];

/** Renders an entry's body, compiled by the delegated tool (`@content-collections/mdx`). */
export function Body({ code }: { readonly code: string }): ReactNode {
  return (
    <div data-slot="mdx">
      <MDXContent code={code} components={components} />
    </div>
  );
}
