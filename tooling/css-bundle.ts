/**
 * Shared Lightning CSS bundler for `@figatellultimate/*` stylesheet packages (`ui`, `visual-effects`, `themes`).
 *
 *     node ../../tooling/css-bundle.ts src/styles.css:dist/styles.css [copy:src/tailwind.css:dist/tailwind.css ...]
 *
 * Key design decisions:
 *     - Bundles modular `@import` partials (with their `layer(...)` wrappers), lowers native CSS nesting for broad
 *       browser support, preserves `@layer` cascade ordering, and minifies published `dist/*.css` outputs.
 *     - Supports `copy:<src>:<out>` specs for Tailwind v4 bridge files (`@theme`, `@custom-variant`) that must be
 *       consumed verbatim by the app's Tailwind CSS v4 compiler rather than lowered by Lightning CSS.
 *     - Exports `bundleCss` for CSS invariant unit tests so tests inspect the exact flattened CSS browsers receive.
 *
 * Invariants, checked by `__tests__/css-bundle.test.ts`:
 *     - Resolves layered `@import`s, lowers CSS nesting, preserves `@layer` order, minifies on build, and copies
 *       verbatim entries untouched.
 */
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { bundle, type Targets } from 'lightningcss';

/** Baseline browser targets: lowers CSS nesting while keeping `@layer`, `:has()`, `color-mix()` and view transitions. */
export const CSS_TARGETS: Targets = {
  chrome: 112 << 16,
  firefox: 117 << 16,
  safari: (16 << 16) | (5 << 8),
};

/** Options for `bundleCss`. */
export interface BundleCssOptions {
  /** Minify the bundled output (default `false` for readable inspection/tests, `true` for `dist` builds). */
  readonly minify?: boolean | undefined;
}

/**
 * Bundles a CSS entrypoint with Lightning CSS, resolving `@import` partials, lowering nesting, and preserving `@layer`.
 *
 * @param entryPath - Absolute or working-directory-relative path to the source CSS entrypoint.
 * @param options - Optional minification toggle.
 * @returns The bundled CSS text.
 */
export function bundleCss(entryPath: string, options: BundleCssOptions = {}): string {
  const { code } = bundle({
    filename: resolve(entryPath),
    minify: options.minify ?? false,
    targets: CSS_TARGETS,
  });

  return Buffer.from(code).toString('utf8');
}

/**
 * Builds one or more CSS output specifications (`<src>:<out>` to bundle+minify, or `copy:<src>:<out>` to copy as-is).
 *
 * @param specs - CLI specifications relative to `cwd`.
 * @param cwd - Working directory used to resolve relative paths (defaults to `process.cwd()`).
 */
export function buildCss(specs: readonly string[], cwd = process.cwd()): void {
  if (specs.length === 0) throw new Error('Expected at least one <src>:<out> or copy:<src>:<out> CSS spec.');

  for (const spec of specs) {
    if (spec.startsWith('copy:')) {
      const rest = spec.slice('copy:'.length);
      const separator = rest.lastIndexOf(':');

      if (separator <= 0 || separator === rest.length - 1) throw new Error(`Invalid copy CSS spec: ${spec}`);

      const src = resolve(cwd, rest.slice(0, separator));
      const out = resolve(cwd, rest.slice(separator + 1));

      mkdirSync(dirname(out), { recursive: true });
      copyFileSync(src, out);
      continue;
    }

    const separator = spec.lastIndexOf(':');

    if (separator <= 0 || separator === spec.length - 1) throw new Error(`Invalid CSS spec: ${spec}`);

    const src = resolve(cwd, spec.slice(0, separator));
    const out = resolve(cwd, spec.slice(separator + 1));

    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, bundleCss(src, { minify: true }), 'utf8');
  }
}

const main = process.argv[1];

if (main !== undefined && import.meta.url === pathToFileURL(resolve(main)).href) buildCss(process.argv.slice(2));
