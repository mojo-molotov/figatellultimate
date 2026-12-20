import { describe, expect, it } from 'vitest';

import { contentSecurityPolicyOf, securityHeadersOf } from '../index.js';

describe('contentSecurityPolicyOf', () => {
  it('emits strict default directives when called with no overrides', () => {
    expect(contentSecurityPolicyOf()).toBe(
      "default-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'",
    );
  });

  it('merges custom directives, supports nonces, and omits directives set to an empty array', () => {
    const csp = contentSecurityPolicyOf({
      'object-src': [],
      'script-src': ["'self'", "'nonce-abc123'"],
    });

    expect(csp).toBe("default-src 'self'; base-uri 'self'; frame-ancestors 'none'; script-src 'self' 'nonce-abc123'");
  });

  it('rejects invalid directive names, semicolons and CR/LF characters @allure.label.tag:security', () => {
    expect(() => contentSecurityPolicyOf({ 'bad name': ["'self'"] })).toThrow(RangeError);
    expect(() => contentSecurityPolicyOf({ 'script-src': ["'self'; evil"] })).toThrow(RangeError);
    expect(() => contentSecurityPolicyOf({ 'script-src': ["'self'\r\nX-Injected: 1"] })).toThrow(RangeError);
  });
});

describe('securityHeadersOf', () => {
  it('returns frozen default headers without HSTS unless explicitly enabled', () => {
    const headers = securityHeadersOf();

    expect(Object.isFrozen(headers)).toBe(true);
    expect(headers).toEqual({
      'Content-Security-Policy': "default-src 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    });
  });

  it('supports report-only CSP, HSTS and validated header overrides', () => {
    const headers = securityHeadersOf({
      reportOnly: true,
      hsts: true,
      frameOptions: 'SAMEORIGIN',
      referrerPolicy: 'no-referrer',
      permissionsPolicy: 'geolocation=()',
    });

    expect(headers['Content-Security-Policy']).toBeUndefined();
    expect(headers['Content-Security-Policy-Report-Only']).toContain("default-src 'self'");
    expect(headers['Strict-Transport-Security']).toBe('max-age=63072000; includeSubDomains');
    expect(headers['X-Frame-Options']).toBe('SAMEORIGIN');
    expect(headers['Referrer-Policy']).toBe('no-referrer');
    expect(headers['Permissions-Policy']).toBe('geolocation=()');
    expect(() => securityHeadersOf({ referrerPolicy: 'no-referrer\nX-Bad: 1' })).toThrow(RangeError);
  });
});
