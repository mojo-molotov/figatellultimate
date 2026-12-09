'use client';

/**
 * Client entry points for interactive MDX. Each implementation has its own import so it is loaded only when rendered.
 * The exported functions let React Server Components resolve ordinary client references during hydration.
 */
import { lazy, type ComponentProps, type ReactNode } from 'react';

import type { CodeBlock as CodeBlockImplementation } from './code-block.js';
import type { CodeTabs as CodeTabsImplementation } from './code-tabs.js';
import type { ImageZoom as ImageZoomImplementation } from './image-zoom.js';

const CodeBlock = lazy(() => import('./code-block.js').then((module) => ({ default: module.CodeBlock })));
const CodeTabs = lazy(() => import('./code-tabs.js').then((module) => ({ default: module.CodeTabs })));
const ImageZoom = lazy(() => import('./image-zoom.js').then((module) => ({ default: module.ImageZoom })));

/**
 * Loads the interactive code block when rendered.
 * @param props - The code and the copy button labels.
 * @returns The code block.
 * @example <LazyCodeBlock labels={{ copy: 'Copy', copied: 'Copied' }}><code>npm install</code></LazyCodeBlock>
 */
export function LazyCodeBlock(props: ComponentProps<typeof CodeBlockImplementation>): ReactNode {
  return <CodeBlock {...props} />;
}

/**
 * Loads the code tabs when rendered.
 * @param props - The labelled panels and the accessible name of the tab list.
 * @returns The tabbed panels.
 * @example <LazyCodeTabs labels={{ list: 'Package manager' }}><div data-label="npm">npm install</div></LazyCodeTabs>
 */
export function LazyCodeTabs(props: ComponentProps<typeof CodeTabsImplementation>): ReactNode {
  return <CodeTabs {...props} />;
}

/**
 * Loads the image zoom when rendered.
 * @param props - The image source, dimensions and dialog labels.
 * @returns The zoomable image.
 * @example
 * <LazyImageZoom src="/map.jpg" alt="Map" width={800} height={600} labels={{ openLabel: 'Open map', close: 'Close' }} />
 */
export function LazyImageZoom(props: ComponentProps<typeof ImageZoomImplementation>): ReactNode {
  return <ImageZoom {...props} />;
}
