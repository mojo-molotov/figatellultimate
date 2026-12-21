---
---

Test-only fix moving the static CSS rule assertion for `Pager` out of the browser-run `pager.test.tsx` into `styles.test.ts` so Chromium, Firefox, and WebKit browser tests do not import `node:fs`.
