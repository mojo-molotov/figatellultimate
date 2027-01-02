/**
 * `@figatellultimate/next16/config`: Next.js configuration helpers (Node, in `next.config.ts`) — precompiled messages,
 * security headers with a Pagefind-aware Content-Security-Policy, and responsive image defaults.
 *
 *     next.config.ts ── withPrecompiledMessages ──> Turbopack alias: `use-intl/format-message` ──> `format-only`
 *     next.config.ts ── createSecurityHeaders   ──> headers() with CSP, HSTS, Permissions-Policy, X-Frame-Options
 *     next.config.ts ── FIGATELLULTIMATE_IMAGES ──> AVIF/WebP + disjoint imageSizes/deviceSizes
 *
 * With every message precompiled on the server (`precompileMessages` of `@figatellultimate/use-intl/precompile`),
 * next-intl formats with its `format-only` runtime, which reads the compiled form and parses nothing: no page ships the
 * ICU parser.
 *
 * Key design decisions:
 *     - The alias next-intl's own `precompile` option sets, set by hand: that option compiles JSON or PO catalogs
 *       through a loader, while figatellultimate's messages are generated TypeScript modules, compiled by
 *       figatellultimate.
 *     - Resolved from the app's next-intl (its own `use-intl`), relative, `./`-prefixed and with forward slashes on
 *       every system, as Turbopack needs.
 *     - The resolution is an injection seam (`resolve`, `cwd`), for tests only: not an API to configure.
 *     - Security headers allow `'unsafe-inline'` (first-paint theme/appearance inline scripts and inline styles) and
 *       `'wasm-unsafe-eval'` (Pagefind's WebAssembly index), adding `'unsafe-eval'` in development only so React can
 *       reconstruct server-component call stacks.
 *
 * Invariants, checked by `config.test.ts`:
 *     - The config's own aliases and options are kept.
 *     - Without next-intl, the error says so.
 *     - `createSecurityHeaders` emits `'unsafe-eval'` only in development and merges custom CSP extensions cleanly.
 *     - `FIGATELLULTIMATE_IMAGES` keeps `imageSizes` and `deviceSizes` strictly disjoint.
 *
 * Limitations: Turbopack only (Next 16's bundler), not webpack. `format-only` resolves a named date or time style
 * (`{day, date, long}`) from the app's `formats` only: declare them in next-intl's request configuration.
 */
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';

import { createError } from '@figatellultimate/core';

/**
 * What `withPrecompiledMessages` reads of a Next configuration: structural, so that the app's own Next version types
 * it (its `NextConfig` stays its own).
 */
export interface TurbopackConfig {
  readonly turbopack?: { readonly resolveAlias?: Readonly<Record<string, unknown>> | undefined } | undefined;
}

/** The resolution of `withPrecompiledMessages`, an injection seam for tests. */
export interface PrecompiledMessagesOptions {
  /** Resolves a module as Node does from a file; default `createRequire(from).resolve`. */
  readonly resolve?: ((specifier: string, from: string) => string) | undefined;
  /** The app's folder; default the working directory, where Next runs. */
  readonly cwd?: string | undefined;
}

const nodeResolve = (specifier: string, from: string): string => createRequire(from).resolve(specifier);

/**
 * The Next configuration with next-intl's formatter for precompiled messages.
 *
 * @param config - The app's Next configuration (its `NextConfig`).
 * @param options - The resolution (tests only).
 * @returns The same configuration, typed as given, with Turbopack's alias of `use-intl/format-message` to
 *   next-intl's `format-only`.
 * @throws {Error} When next-intl cannot be resolved from the app: precompiled messages need it.
 *
 * @example
 * export default createNextIntlPlugin('./i18n/request.ts')(withPrecompiledMessages(nextConfig));
 */
export function withPrecompiledMessages<C extends TurbopackConfig>(
  config: C,
  options: PrecompiledMessagesOptions = {},
): C {
  const cwd = options.cwd ?? process.cwd();
  const resolve = options.resolve ?? nodeResolve;
  let formatOnly: string;

  try {
    formatOnly = resolve('use-intl/format-message/format-only', resolve('next-intl/plugin', join(cwd, 'package.json')));
  } catch (error) {
    throw createError(
      'missing-next-intl',
      `withPrecompiledMessages: next-intl cannot be resolved from ${cwd} (${error instanceof Error ? error.message : String(error)}). Install next-intl in the app.`,
      { cause: error },
    );
  }

  const path = relative(cwd, formatOnly).replaceAll('\\', '/');

  return {
    ...config,
    turbopack: {
      ...config.turbopack,
      resolveAlias: {
        ...config.turbopack?.resolveAlias,
        'use-intl/format-message': path.startsWith('./') || path.startsWith('../') ? path : `./${path}`,
      },
    },
  };
}

/** A Next.js response header entry returned by `createSecurityHeaders`. */
export interface SecurityHeader {
  key: string;
  value: string;
}

/** Extra sources appended to individual Content-Security-Policy directives. */
export interface CspExtensions {
  readonly defaultSrc?: readonly string[] | undefined;
  readonly scriptSrc?: readonly string[] | undefined;
  readonly styleSrc?: readonly string[] | undefined;
  /** SHA hashes (e.g. from `cspHashOf`) for inline scripts; replaces `'unsafe-inline'` in `script-src`. */
  readonly scriptHashes?: readonly string[] | undefined;
  /** SHA hashes (e.g. from `cspHashOf`) for inline styles; replaces `'unsafe-inline'` in `style-src`. */
  readonly styleHashes?: readonly string[] | undefined;
  /** Per-request CSP nonce (base64/token) for inline scripts; replaces `'unsafe-inline'` in `script-src`. */
  readonly scriptNonce?: string | undefined;
  /** Per-request CSP nonce (base64/token) for inline styles; replaces `'unsafe-inline'` in `style-src`. */
  readonly styleNonce?: string | undefined;
  readonly imgSrc?: readonly string[] | undefined;
  readonly fontSrc?: readonly string[] | undefined;
  readonly connectSrc?: readonly string[] | undefined;
  readonly frameSrc?: readonly string[] | undefined;
  readonly mediaSrc?: readonly string[] | undefined;
  readonly workerSrc?: readonly string[] | undefined;
  readonly formAction?: readonly string[] | undefined;
}

/**
 * Computes a CSP SHA-256 source expression (e.g. `'sha256-...'`) for an exact inline script or style string.
 *
 * @param source - Exact inline `<script>` or `<style>` body text.
 * @returns Single-quoted CSP hash token ready for `scriptHashes` or `styleHashes`.
 *
 * @example
 * const hash = cspHashOf(themeScript());
 * const headers = createSecurityHeaders({ csp: { scriptHashes: [hash] } });
 */
export function cspHashOf(source: string): string {
  return `'sha256-${createHash('sha256').update(source, 'utf8').digest('base64')}'`;
}

function normalizeNonce(value: string, directiveName: string): string {
  if (value.length === 0 || /[\s;,'"`]/.test(value)) {
    throw createError(
      'invalid-security-header',
      `Invalid CSP nonce for ${directiveName}: must be non-empty and free of whitespace, quotes, "," and ";".`,
    );
  }

  return `'nonce-${value}'`;
}

function normalizeHashToken(token: string): string {
  const trimmed = token.trim();

  if (trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed;

  return `'${trimmed}'`;
}

/** Options for `createSecurityHeaders`. */
export interface SecurityHeadersOptions {
  /**
   * Whether the app runs in development (`'unsafe-eval'` added to `script-src` for React server-component stack
   * reconstruction). Defaults to `process.env['NODE_ENV'] === 'development'`.
   */
  readonly development?: boolean | undefined;
  /** Extra sources appended to the default Content-Security-Policy directives, or `false` to omit the CSP header. */
  readonly csp?: CspExtensions | false | undefined;
  /** Override the `Referrer-Policy` header value (default `'strict-origin-when-cross-origin'`). */
  readonly referrerPolicy?: string | undefined;
  /** Override the `Permissions-Policy` header value, or `false` to omit it. */
  readonly permissionsPolicy?: string | false | undefined;
  /** Override the `Strict-Transport-Security` header value, or `false` to omit it. */
  readonly strictTransportSecurity?: string | false | undefined;
}

const DEFAULT_REFERRER_POLICY = 'strict-origin-when-cross-origin';
const DEFAULT_PERMISSIONS_POLICY = 'camera=(), microphone=(), geolocation=(), payment=(), usb=()';
const DEFAULT_HSTS = 'max-age=63072000; includeSubDomains';

function directive(name: string, base: readonly string[], extra?: readonly string[]): string {
  const sources = extra === undefined || extra.length === 0 ? base : [...base, ...extra];
  // A semicolon ends the directive, a comma the whole policy, a line break the header.
  const broken = sources.find((source) => /[;,\r\n]/.test(source));

  if (broken !== undefined)
    throw createError(
      'invalid-security-header',
      `Invalid CSP source for ${name}: ${JSON.stringify(broken)}. Write one source per item, without ";" or ",".`,
    );

  return `${name} ${sources.join(' ')}`;
}

function buildCsp(development: boolean, extensions: CspExtensions): string {
  const scriptStrict: string[] = [];

  if (extensions.scriptNonce !== undefined) scriptStrict.push(normalizeNonce(extensions.scriptNonce, 'script-src'));

  if (extensions.scriptHashes !== undefined && extensions.scriptHashes.length > 0)
    scriptStrict.push(...extensions.scriptHashes.map(normalizeHashToken));

  const styleStrict: string[] = [];

  if (extensions.styleNonce !== undefined) styleStrict.push(normalizeNonce(extensions.styleNonce, 'style-src'));

  if (extensions.styleHashes !== undefined && extensions.styleHashes.length > 0)
    styleStrict.push(...extensions.styleHashes.map(normalizeHashToken));

  const scriptBase =
    scriptStrict.length > 0
      ? ["'self'", ...scriptStrict, "'wasm-unsafe-eval'", ...(development ? ["'unsafe-eval'"] : [])]
      : ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'", ...(development ? ["'unsafe-eval'"] : [])];

  const styleBase = styleStrict.length > 0 ? ["'self'", ...styleStrict] : ["'self'", "'unsafe-inline'"];

  const directives: string[] = [
    directive('default-src', ["'self'"], extensions.defaultSrc),
    directive('script-src', scriptBase, extensions.scriptSrc),
    directive('style-src', styleBase, extensions.styleSrc),
    directive('img-src', ["'self'", 'data:', 'blob:'], extensions.imgSrc),
    directive('font-src', ["'self'"], extensions.fontSrc),
    directive('connect-src', ["'self'"], extensions.connectSrc),
  ];

  if (extensions.frameSrc !== undefined && extensions.frameSrc.length > 0)
    directives.push(directive('frame-src', [], extensions.frameSrc));

  if (extensions.mediaSrc !== undefined && extensions.mediaSrc.length > 0)
    directives.push(directive('media-src', [], extensions.mediaSrc));

  if (extensions.workerSrc !== undefined && extensions.workerSrc.length > 0)
    directives.push(directive('worker-src', [], extensions.workerSrc));

  directives.push(
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "object-src 'none'",
    directive('form-action', ["'self'"], extensions.formAction),
  );

  return directives.join('; ');
}

/**
 * Builds the recommended security headers for a figatellultimate Next.js site, including a Content-Security-Policy
 * compatible with Pagefind (`'wasm-unsafe-eval'`) and first-paint inline scripts (`'unsafe-inline'`).
 *
 * @param options - Optional CSP directive extensions, development mode flag, and policy overrides.
 * @returns A list of `{ key, value }` headers ready for Next.js `headers()`.
 * @throws {Error} When a CSP source, nonce or hash holds what ends a directive or the policy (`;`, `,`, a line break).
 *
 * @example
 * const SECURITY_HEADERS = createSecurityHeaders({
 *   csp: { scriptSrc: ['https://va.vercel-scripts.com'], connectSrc: ['https://vitals.vercel-insights.com'] },
 * });
 * const nextConfig: NextConfig = {
 *   headers: () => Promise.resolve([{ source: '/:path*', headers: SECURITY_HEADERS }]),
 * };
 */
export function createSecurityHeaders(options: SecurityHeadersOptions = {}): SecurityHeader[] {
  const development = options.development ?? process.env['NODE_ENV'] === 'development';

  const headers: SecurityHeader[] = [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: options.referrerPolicy ?? DEFAULT_REFERRER_POLICY },
    { key: 'X-Frame-Options', value: 'DENY' },
  ];

  if (options.csp !== false) {
    headers.push({
      key: 'Content-Security-Policy',
      value: buildCsp(development, options.csp ?? {}),
    });
  }

  if (options.permissionsPolicy !== false) {
    headers.push({
      key: 'Permissions-Policy',
      value: options.permissionsPolicy ?? DEFAULT_PERMISSIONS_POLICY,
    });
  }

  if (options.strictTransportSecurity !== false) {
    headers.push({
      key: 'Strict-Transport-Security',
      value: options.strictTransportSecurity ?? DEFAULT_HSTS,
    });
  }

  return headers;
}

/** Shape of `FIGATELLULTIMATE_IMAGES`, assignable to Next.js's `NextConfig['images']`. */
export interface FigatellultimateImageConfig {
  formats: ('image/avif' | 'image/webp')[];
  imageSizes: number[];
  deviceSizes: number[];
}

/**
 * Default Next.js `images` configuration tuned for figatellultimate's responsive cards and covers: AVIF/WebP formats
 * and disjoint `imageSizes` / `deviceSizes` (`256`/`384` moved into `deviceSizes` so `sizes` rules with `100vw` on
 * phones still serve compact thumbnails on desktop instead of falling back to Next's default `640w` floor).
 */
export const FIGATELLULTIMATE_IMAGES: FigatellultimateImageConfig = {
  formats: ['image/avif', 'image/webp'],
  imageSizes: [16, 32, 48, 64, 96, 128],
  deviceSizes: [256, 384, 640, 750, 828, 1080, 1200, 1920],
};
