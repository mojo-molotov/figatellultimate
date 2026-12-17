'use client';

/**
 * Client entry points for interactive MDX. Each implementation has its own import so it is loaded only when rendered.
 * A failed chunk falls back to the content's static HTML; an enhancement never removes the article.
 *
 * Invariants, checked by `lazy-mdx.test.tsx`:
 *     - Each lazy entry renders its interactive implementation without changing the content.
 *     - A failed chunk degrades to the static markup with matching slots rather than throwing.
 */
import {
  Children,
  Suspense,
  isValidElement,
  lazy,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';

import type { CodeBlock as CodeBlockImplementation } from './code-block.js';
import type { CodeTabs as CodeTabsImplementation } from './code-tabs.js';
import type { ImageZoom as ImageZoomImplementation } from './image-zoom.js';

function StaticCodeBlock(props: ComponentProps<typeof CodeBlockImplementation>): ReactNode {
  const staticProps = { ...props };

  Reflect.deleteProperty(staticProps, 'labels');

  return (
    <div data-slot="code-block">
      <pre data-slot="code-block-pre" {...staticProps} />
    </div>
  );
}

function StaticCodeTabs(props: ComponentProps<typeof CodeTabsImplementation>): ReactNode {
  const staticProps = { ...props };

  Reflect.deleteProperty(staticProps, 'labels');
  Reflect.deleteProperty(staticProps, 'storageKey');

  const panels = Children.toArray(props.children).filter(
    (child): child is ReactElement<{ readonly 'data-label'?: string }> =>
      isValidElement<{ readonly 'data-label'?: string }>(child) && typeof child.props['data-label'] === 'string',
  );

  return (
    <div data-slot="code-tabs" {...staticProps}>
      <div data-slot="code-tabs-list" aria-label={props.labels.list} data-pagefind-ignore="all">
        {panels.map((panel, index) => (
          <button
            key={panel.props['data-label']}
            type="button"
            role="tab"
            disabled
            data-slot="code-tabs-trigger"
            data-state={index === 0 ? 'active' : 'inactive'}
            aria-selected={index === 0}
          >
            {props.labels.tabs?.[panel.props['data-label'] ?? ''] ?? panel.props['data-label']}
          </button>
        ))}
      </div>
      {panels.map((panel, index) => (
        <div
          key={panel.props['data-label']}
          data-slot="code-tabs-content"
          data-state={index === 0 ? 'active' : 'inactive'}
        >
          {panel}
        </div>
      ))}
    </div>
  );
}

function StaticImage(props: ComponentProps<typeof ImageZoomImplementation>): ReactNode {
  const staticProps = { ...props };

  Reflect.deleteProperty(staticProps, 'labels');
  Reflect.deleteProperty(staticProps, 'media');

  return <img data-slot="image-zoom-image" {...staticProps} />;
}

const CodeBlock = lazy(() =>
  import('./code-block.js')
    .then((module) => ({ default: module.CodeBlock }))
    .catch(() => ({ default: StaticCodeBlock })),
);

const CodeTabs = lazy(() =>
  import('./code-tabs.js').then((module) => ({ default: module.CodeTabs })).catch(() => ({ default: StaticCodeTabs })),
);

const ImageZoom = lazy(() =>
  import('./image-zoom.js').then((module) => ({ default: module.ImageZoom })).catch(() => ({ default: StaticImage })),
);

/**
 * Loads the interactive code block when rendered.
 * @param props - The code and the copy button labels.
 * @returns The code block, with its static block if the chunk fails.
 * @example <LazyCodeBlock labels={{ copy: 'Copy', copied: 'Copied' }}><code>npm install</code></LazyCodeBlock>
 */
export function LazyCodeBlock(props: ComponentProps<typeof CodeBlockImplementation>): ReactNode {
  return (
    <Suspense fallback={<StaticCodeBlock {...props} />}>
      <CodeBlock {...props} />
    </Suspense>
  );
}

/**
 * Loads the code tabs when rendered.
 * @param props - The labelled panels and the accessible name of the tab list.
 * @returns The tabbed panels, with the first panel alone visible in the initial HTML and if their chunk fails.
 * @example <LazyCodeTabs labels={{ list: 'Package manager' }}><div data-label="npm">npm install</div></LazyCodeTabs>
 */
export function LazyCodeTabs(props: ComponentProps<typeof CodeTabsImplementation>): ReactNode {
  return (
    <Suspense fallback={<StaticCodeTabs {...props} />}>
      <CodeTabs {...props} />
    </Suspense>
  );
}

/**
 * Loads the image zoom when rendered.
 * @param props - The image source, dimensions and dialog labels.
 * @returns The zoomable image, or the plain image if the chunk fails.
 * @example
 * <LazyImageZoom src="/map.jpg" alt="Map" width={800} height={600} labels={{ openLabel: 'Open map', close: 'Close' }} />
 */
export function LazyImageZoom(props: ComponentProps<typeof ImageZoomImplementation>): ReactNode {
  return (
    <Suspense fallback={<StaticImage {...props} />}>
      <ImageZoom {...props} />
    </Suspense>
  );
}
