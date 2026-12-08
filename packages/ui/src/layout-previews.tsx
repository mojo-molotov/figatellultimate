/**
 * Server-safe helpers for `AppearancePicker`: declarative SVG wireframe rendering (`renderLayoutPreview`,
 * `layoutPreviewsOf`) compatible with `@figatellultimate/themes`'s `LAYOUT_PREVIEW_SPECS`, and a `Brightness` type
 * guard (`isBrightness`).
 */
import type { ReactNode } from 'react';

/** One rectangle of a declarative layout wireframe preview. */
export interface LayoutPreviewRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rx: number;
  readonly opacity?: number | undefined;
}

/** Declarative SVG wireframe describing a layout's shapes (drawn in `currentColor`). */
export interface LayoutPreviewSpec {
  readonly viewBox: string;
  readonly rects: readonly LayoutPreviewRect[];
}

/**
 * Type guard narrowing an unknown value (such as `useTheme().theme` from `@wrksz/themes`) to `'system' | 'light' | 'dark'`.
 *
 * @param value - Candidate brightness string.
 * @returns `true` when `value` is `'system'`, `'light'` or `'dark'`.
 *
 * @example
 * const brightness = isBrightness(theme) ? theme : undefined;
 */
export function isBrightness(value: unknown): value is 'system' | 'light' | 'dark' {
  return value === 'system' || value === 'light' || value === 'dark';
}

/**
 * Renders a declarative `LayoutPreviewSpec` as an inline `<svg>` drawn in `currentColor`.
 *
 * @param spec - Wireframe `viewBox` and rectangles.
 * @returns An SVG element ready for `AppearancePicker`'s `previews`.
 *
 * @example
 * renderLayoutPreview({ viewBox: '0 0 160 100', rects: [{ x: 8, y: 8, width: 144, height: 10, rx: 2 }] });
 */
export function renderLayoutPreview(spec: LayoutPreviewSpec): ReactNode {
  return (
    <svg viewBox={spec.viewBox} fill="none">
      {spec.rects.map((rect, index) => (
        <rect
          key={`${String(index)}-${String(rect.x)}-${String(rect.y)}`}
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          rx={rect.rx}
          fill="currentColor"
          {...(rect.opacity === undefined ? {} : { opacity: rect.opacity })}
        />
      ))}
    </svg>
  );
}

/**
 * Converts a map of declarative `LayoutPreviewSpec` entries (e.g. `LAYOUT_PREVIEW_SPECS` from `@figatellultimate/themes`)
 * into React elements ready for `<AppearancePicker previews={…} />`.
 *
 * @param specs - Preview specs keyed by layout name.
 * @returns Map of rendered SVG elements keyed by the same layout names.
 *
 * @example
 * const previews = layoutPreviewsOf(LAYOUT_PREVIEW_SPECS);
 */
export function layoutPreviewsOf(
  specs: Readonly<Record<string, LayoutPreviewSpec>>,
): Readonly<Record<string, ReactNode>> {
  return Object.fromEntries(Object.entries(specs).map(([layout, spec]) => [layout, renderLayoutPreview(spec)]));
}
