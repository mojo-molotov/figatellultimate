/**
 * HTTP security headers and Content-Security-Policy builders, pure and framework-free: produces frozen header maps with
 * strict defaults and rejects CR/LF or delimiter injection in custom values.
 *
 *     CSP directives / header options ──> contentSecurityPolicyOf ──> serialized CSP string
 *                                     ├─> securityHeadersOf       ──> frozen Record<string, string>
 *                                     ├─> formatHeadersFile       ──> Netlify / Cloudflare `_headers` block
 *                                     └─> formatVercelHeaders     ──> Vercel `vercel.json` header rule object
 *
 * Key design decisions:
 *     - Framework-free: returns a plain frozen `Record<string, string>` usable in Next.js `headers()`, middleware,
 *       Cloudflare/Vercel config generators, or Node HTTP servers.
 *     - Strict defaults: `default-src 'self'`, `base-uri 'self'`, `frame-ancestors 'none'`, `object-src 'none'`,
 *       `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
 *       `X-Frame-Options: DENY`, and a restrictive `Permissions-Policy`.
 *     - One answer on framing: `frame-ancestors` follows `frameOptions`, since browsers read it and then ignore
 *       `X-Frame-Options`.
 *     - A directive's name is read in any case, as browsers do: they keep the first of two, so that an override written
 *       `Default-Src` beside the default would do nothing.
 *     - HSTS is opt-in (`hsts: true`) so local HTTP previews are never accidentally pinned to HTTPS.
 *
 * Invariants, checked by `security.test.ts`:
 *     - Returned header maps are frozen and omit no required default header.
 *     - CR/LF characters, and what ends a CSP directive or the policy (`;`, `,`), throw a `RangeError`.
 *     - Both headers give the same answer on framing, unless `csp` gives its own `frame-ancestors`, whose list of sites
 *       `X-Frame-Options` cannot say: it stays as asked, for the browsers that know only it.
 */

import { createRangeError } from '@figatellultimate/core';

/** Supported Content-Security-Policy directives mapped to ordered source lists. */
export type CspDirectives = Readonly<Record<string, readonly string[]>>;

/** Options for `securityHeadersOf`. */
export interface SecurityHeadersOptions {
  /** Overrides or extends default CSP directives (set a directive value to `[]` to omit it). */
  readonly csp?: CspDirectives | undefined;
  /** Emits `Content-Security-Policy-Report-Only` instead of enforcing `Content-Security-Policy`. */
  readonly reportOnly?: boolean | undefined;
  /** Enables `Strict-Transport-Security: max-age=63072000; includeSubDomains` (default `false`). */
  readonly hsts?: boolean | undefined;
  /** Custom `Referrer-Policy` value (default `'strict-origin-when-cross-origin'`). */
  readonly referrerPolicy?: string | undefined;
  /** Who may frame the site (default `'DENY'`): `X-Frame-Options`, and the policy's `frame-ancestors` unless `csp` gives it. */
  readonly frameOptions?: 'DENY' | 'SAMEORIGIN' | undefined;
  /** Custom `Permissions-Policy` value. */
  readonly permissionsPolicy?: string | undefined;
}

const DEFAULT_CSP: CspDirectives = Object.freeze({
  'default-src': Object.freeze(["'self'"]),
  'base-uri': Object.freeze(["'self'"]),
  'frame-ancestors': Object.freeze(["'none'"]),
  'object-src': Object.freeze(["'none'"]),
});

const HEADER_UNSAFE = /[\r\n]/;
const CSP_DIRECTIVE_NAME = /^[a-z0-9-]+$/i;

function assertHeaderValue(label: string, value: string): string {
  if (HEADER_UNSAFE.test(value)) {
    throw createRangeError('invalid-security-header', `Expected ${label} not to contain CR or LF characters.`);
  }

  return value;
}

/**
 * Serializes Content-Security-Policy directives into a single header value, merging overrides onto strict defaults.
 *
 * @param directives - Optional directive overrides; pass an empty array to omit a default directive.
 * @returns The serialized `Content-Security-Policy` header value.
 * @throws {RangeError} When a directive name is invalid or a source contains CR/LF, `;` or `,`.
 *
 * @example
 * const csp = contentSecurityPolicyOf({ 'script-src': ["'self'", "'nonce-abc'"] });
 */
export function contentSecurityPolicyOf(directives: CspDirectives = {}): string {
  const merged = new Map<string, readonly string[]>(Object.entries(DEFAULT_CSP));

  for (const [written, sources] of Object.entries(directives)) {
    if (!CSP_DIRECTIVE_NAME.test(written)) {
      throw createRangeError(
        'invalid-security-header',
        `Expected CSP directive name to match /^[a-z0-9-]+$/i, received "${written}".`,
      );
    }

    const name = written.toLowerCase();

    if (sources.length === 0) {
      merged.delete(name);
      continue;
    }

    for (const source of sources) {
      assertHeaderValue(`CSP directive "${name}"`, source);

      if (/[;,]/.test(source)) {
        throw createRangeError(
          'invalid-security-header',
          `Expected CSP source in "${name}" not to contain ";" or ",": write one source per item.`,
        );
      }
    }

    merged.set(name, sources);
  }

  return [...merged.entries()].map(([name, sources]) => `${name} ${sources.join(' ')}`).join('; ');
}

/**
 * Builds a frozen map of recommended HTTP security headers for generated sites.
 *
 * @param options - Optional CSP overrides, report-only toggle, HSTS toggle and header policy overrides.
 * @returns A frozen `Record<string, string>` of HTTP header names and validated values.
 * @throws {RangeError} When any header value contains CR/LF characters or CSP directives are invalid.
 *
 * @example
 * const headers = securityHeadersOf({ hsts: true });
 */
export function securityHeadersOf(options: SecurityHeadersOptions = {}): Readonly<Record<string, string>> {
  const cspHeader = options.reportOnly === true ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy';

  const referrerPolicy = assertHeaderValue(
    'Referrer-Policy',
    options.referrerPolicy ?? 'strict-origin-when-cross-origin',
  );

  const permissionsPolicy = assertHeaderValue(
    'Permissions-Policy',
    options.permissionsPolicy ?? 'camera=(), microphone=(), geolocation=()',
  );

  return Object.freeze({
    [cspHeader]: contentSecurityPolicyOf({
      ...(options.frameOptions === 'SAMEORIGIN' ? { 'frame-ancestors': ["'self'"] } : {}),
      ...options.csp,
    }),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': referrerPolicy,
    'X-Frame-Options': options.frameOptions ?? 'DENY',
    'Permissions-Policy': permissionsPolicy,
    ...(options.hsts === true ? { 'Strict-Transport-Security': 'max-age=63072000; includeSubDomains' } : {}),
  });
}

/** A single route header rule suitable for `vercel.json` (`headers` array entries). */
export interface VercelHeaderRule {
  readonly source: string;
  readonly headers: readonly { readonly key: string; readonly value: string }[];
}

/**
 * Formats a header map as a Netlify / Cloudflare Pages `_headers` rule block.
 *
 * @param headers - Header name/value map (e.g. from `securityHeadersOf()`).
 * @param pathPattern - URL pattern matched by the host (default `'/*'`).
 * @returns The formatted `_headers` rule block ending with a trailing newline.
 * @throws {RangeError} When `pathPattern`, any header name, or any header value contains CR/LF or invalid syntax.
 *
 * @example
 * const block = formatHeadersFile(securityHeadersOf(), '/*');
 */
export function formatHeadersFile(headers: Readonly<Record<string, string>>, pathPattern = '/*'): string {
  assertHeaderValue('path pattern', pathPattern);

  if (pathPattern.trim().length === 0) {
    throw createRangeError('invalid-security-header', 'Expected path pattern not to be empty.');
  }

  const lines = [pathPattern];

  for (const [key, value] of Object.entries(headers)) {
    assertHeaderValue('header name', key);

    if (key.includes(':') || key.trim().length === 0) {
      throw createRangeError('invalid-security-header', `Expected valid HTTP header name, received "${key}".`);
    }

    assertHeaderValue(`header "${key}"`, value);
    lines.push(`  ${key}: ${value}`);
  }

  return `${lines.join('\n')}\n`;
}

/**
 * Formats a header map as a frozen `vercel.json` route header rule entry.
 *
 * @param headers - Header name/value map (e.g. from `securityHeadersOf()`).
 * @param source - Route pattern for Vercel (default `'/(.*)'`).
 * @returns A frozen `{ source, headers }` object ready to serialize into `vercel.json`.
 * @throws {RangeError} When `source`, any header name, or any header value contains CR/LF or invalid syntax.
 *
 * @example
 * const rule = formatVercelHeaders(securityHeadersOf());
 */
export function formatVercelHeaders(headers: Readonly<Record<string, string>>, source = '/(.*)'): VercelHeaderRule {
  assertHeaderValue('source pattern', source);

  if (source.trim().length === 0) {
    throw createRangeError('invalid-security-header', 'Expected source pattern not to be empty.');
  }

  const entries = Object.entries(headers).map(([key, value]) => {
    assertHeaderValue('header name', key);

    if (key.includes(':') || key.trim().length === 0) {
      throw createRangeError('invalid-security-header', `Expected valid HTTP header name, received "${key}".`);
    }

    assertHeaderValue(`header "${key}"`, value);

    return Object.freeze({ key, value });
  });

  return Object.freeze({
    source,
    headers: Object.freeze(entries),
  });
}
