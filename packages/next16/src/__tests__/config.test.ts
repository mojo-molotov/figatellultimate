import { resolve as absolute } from 'node:path';

import type { NextConfig } from 'next';
import { describe, expect, it } from 'vitest';

import { createSecurityHeaders, cspHashOf, FIGATELLULTIMATE_IMAGES, withPrecompiledMessages } from '../config.js';

// Absolute on every system (a drive letter on Windows): the alias is the same everywhere.
const cwd = absolute('/app');

// The app's next-intl, and its own use-intl, as Node would resolve them in a pnpm tree.
const modules: Readonly<Record<string, string>> = {
  'next-intl/plugin': absolute('/app/node_modules/next-intl/dist/esm/plugin.js'),
  'use-intl/format-message/format-only': absolute('/store/use-intl/dist/esm/format-message/format-only.js'),
};

// An app's configuration, typed by its own Next.
const empty: NextConfig = {};

const resolve = (specifier: string): string => {
  const path = modules[specifier];

  if (path === undefined) throw new Error(`Cannot find module '${specifier}'`);

  return path;
};

describe('withPrecompiledMessages', () => {
  it("aliases use-intl's formatter to the app's format-only, relative to the app @allure.label.tag:build", () => {
    const config = withPrecompiledMessages(empty, { cwd, resolve });

    expect(config.turbopack?.resolveAlias).toEqual({
      'use-intl/format-message': '../store/use-intl/dist/esm/format-message/format-only.js',
    });
  });

  it('prefixes a path inside the app with ./, as Turbopack needs @allure.label.tag:build', () => {
    const inside = (specifier: string): string =>
      specifier === 'next-intl/plugin'
        ? resolve(specifier)
        : absolute('/app/node_modules/use-intl/dist/esm/format-message/format-only.js');

    expect(withPrecompiledMessages(empty, { cwd, resolve: inside }).turbopack?.resolveAlias).toEqual({
      'use-intl/format-message': './node_modules/use-intl/dist/esm/format-message/format-only.js',
    });
  });

  it("keeps the config's own options and aliases @allure.label.tag:build", () => {
    const own: NextConfig = { reactStrictMode: true, turbopack: { resolveAlias: { 'a-module': './b.js' } } };
    const config = withPrecompiledMessages(own, { cwd, resolve });

    expect(config.reactStrictMode).toBe(true);
    expect(config.turbopack?.resolveAlias).toEqual({
      'a-module': './b.js',
      'use-intl/format-message': '../store/use-intl/dist/esm/format-message/format-only.js',
    });
  });

  it('throws a clear error without next-intl @allure.label.tag:build', () => {
    expect(() => withPrecompiledMessages(empty, { cwd, resolve: () => resolve('nothing') })).toThrow(
      /next-intl cannot be resolved from .*app .*Install next-intl in the app\./,
    );
  });
});

describe('createSecurityHeaders', () => {
  it('emits production security headers with Pagefind wasm-unsafe-eval and without unsafe-eval @allure.label.severity:critical @allure.label.tag:security', () => {
    const headers = createSecurityHeaders({ development: false });
    const byKey = new Map(headers.map(({ key, value }) => [key, value]));

    expect(byKey.get('X-Content-Type-Options')).toBe('nosniff');
    expect(byKey.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(byKey.get('X-Frame-Options')).toBe('DENY');
    expect(byKey.get('Permissions-Policy')).toBe('camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    expect(byKey.get('Strict-Transport-Security')).toBe('max-age=63072000; includeSubDomains');
    expect(byKey.get('Content-Security-Policy')).toBe(
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self'",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "object-src 'none'",
        "form-action 'self'",
      ].join('; '),
    );
  });

  it("adds 'unsafe-eval' to script-src only in development and merges custom CSP extensions @allure.label.severity:critical @allure.label.tag:security", () => {
    const headers = createSecurityHeaders({
      development: true,
      csp: {
        scriptSrc: ['https://va.vercel-scripts.com'],
        connectSrc: ['https://vitals.vercel-insights.com'],
        frameSrc: ['https://www.youtube-nocookie.com'],
      },
    });

    const csp = headers.find(({ key }) => key === 'Content-Security-Policy')?.value ?? '';

    expect(csp).toContain(
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' 'unsafe-eval' https://va.vercel-scripts.com",
    );
    expect(csp).toContain("connect-src 'self' https://vitals.vercel-insights.com");
    expect(csp).toContain('frame-src https://www.youtube-nocookie.com');
  });

  it.each([
    { scriptSrc: ['https://a.example, https://b.example'] },
    { connectSrc: ["https://a.example; script-src 'unsafe-eval'"] },
    { frameSrc: ['https://a.example\nX-Injected: 1'] },
    { scriptHashes: ["'sha256-a', 'sha256-b'"] },
    { styleNonce: 'a,b' },
  ])('refuses what would end a directive or the policy: %j @allure.label.tag:security', (csp) => {
    expect(() => createSecurityHeaders({ development: false, csp })).toThrow(/CSP/);
  });

  // `frame-src` with nothing behind it would refuse every frame.
  it.each(['defaultSrc', 'scriptSrc', 'scriptHashes', 'styleHashes', 'frameSrc', 'mediaSrc', 'workerSrc'])(
    'an empty %s changes nothing @allure.label.tag:security',
    (list) => {
      expect(createSecurityHeaders({ development: false, csp: { [list]: [] } })).toEqual(
        createSecurityHeaders({ development: false }),
      );
    },
  );

  it('supports omitting optional headers and is assignable to NextConfig headers() @allure.label.tag:build', () => {
    const headers = createSecurityHeaders({
      development: false,
      csp: false,
      permissionsPolicy: false,
      strictTransportSecurity: false,
      referrerPolicy: 'no-referrer',
    });

    expect(headers).toEqual([
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Frame-Options', value: 'DENY' },
    ]);

    const config: NextConfig = {
      headers: () => Promise.resolve([{ source: '/:path*', headers }]),
    };

    expect(config.headers).toBeTypeOf('function');
  });

  it("replaces 'unsafe-inline' with SHA-256 hashes or nonces when configured @allure.label.severity:critical @allure.label.tag:security", () => {
    const hash = cspHashOf('console.log(1)');

    expect(hash).toMatch(/^'sha256-[A-Za-z0-9+/]+={0,2}'$/);

    const hashed = createSecurityHeaders({
      development: false,
      csp: { scriptHashes: [hash], styleHashes: [' sha256-abc123= ', "'sha256-def456='"] },
    });

    const hashedCsp = hashed.find(({ key }) => key === 'Content-Security-Policy')?.value ?? '';

    expect(hashedCsp).toContain(`script-src 'self' ${hash} 'wasm-unsafe-eval'`);
    expect(hashedCsp).toContain("style-src 'self' 'sha256-abc123=' 'sha256-def456=';");
    expect(hashedCsp).not.toContain("'unsafe-inline'");

    const nonced = createSecurityHeaders({
      development: true,
      csp: { scriptNonce: 'r4nd0mN0nc3', styleNonce: 'stYl3N0nc3' },
    });

    const noncedCsp = nonced.find(({ key }) => key === 'Content-Security-Policy')?.value ?? '';

    expect(noncedCsp).toContain("script-src 'self' 'nonce-r4nd0mN0nc3' 'wasm-unsafe-eval' 'unsafe-eval'");
    expect(noncedCsp).toContain("style-src 'self' 'nonce-stYl3N0nc3'");
    expect(noncedCsp).not.toContain("'unsafe-inline'");
  });

  it('rejects malformed CSP nonces containing whitespace, semicolons, or quotes @allure.label.tag:security', () => {
    expect(() => createSecurityHeaders({ csp: { scriptNonce: "bad'nonce; value" } })).toThrow(/Invalid CSP nonce/);
    expect(() => createSecurityHeaders({ csp: { styleNonce: '' } })).toThrow(/Invalid CSP nonce/);
  });
});

describe('FIGATELLULTIMATE_IMAGES', () => {
  it('keeps imageSizes and deviceSizes disjoint and assigns directly to NextConfig.images @allure.label.tag:build', () => {
    const overlap = FIGATELLULTIMATE_IMAGES.imageSizes.filter((size) =>
      FIGATELLULTIMATE_IMAGES.deviceSizes.includes(size),
    );

    const config: NextConfig = { images: FIGATELLULTIMATE_IMAGES };

    expect(overlap).toEqual([]);
    expect(FIGATELLULTIMATE_IMAGES.formats).toEqual(['image/avif', 'image/webp']);
    expect(config.images).toBe(FIGATELLULTIMATE_IMAGES);
  });
});
