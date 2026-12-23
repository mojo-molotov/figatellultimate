---
"@figatellultimate/next16": patch
"@figatellultimate/site": patch
---

The security headers say what they were asked to. `securityHeadersOf({ frameOptions: 'SAMEORIGIN' })` allows the site to frame itself in the Content-Security-Policy too, which browsers read before `X-Frame-Options`. A directive of `contentSecurityPolicyOf` is recognized in any case. A source, a nonce or a hash holding a comma or a semicolon throws, in `createSecurityHeaders` too: it silently cut the policy in two.
