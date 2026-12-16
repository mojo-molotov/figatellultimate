# Sources

- Vitest, "Why browser mode": simulated DOMs lack layout and painting; browser mode runs tests where users run code. https://vitest.dev/guide/browser/why
- web.dev, "The testing environment": what jsdom and happy-dom implement and what they leave out, layout first. https://web.dev/learn/testing/get-started/testing-environment
- Testing Library, guiding principles and queries by priority: test what a user perceives, query by role and accessible name. https://testing-library.com/docs/guiding-principles
- fast-check, `examples` and `seed` in `fc.assert`'s parameters: hand-picked cases checked first, reproducible draws. https://fast-check.dev/docs/configuration/
- cli-testing-library: render a binary in a real process, read its output, send it keys and signals. https://github.com/crutchcorn/cli-testing-library
- Trail of Bits, `property-based-testing` skill: the scale of properties, the two empty ones, what a failure means. https://github.com/trailofbits/skills
