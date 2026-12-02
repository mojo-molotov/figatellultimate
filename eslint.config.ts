import type { Linter } from 'eslint';

import { createEslintConfig } from './tooling/boundaries/eslint.ts';

const config: Linter.Config[] = createEslintConfig(import.meta.dirname, [
  'tooling/boundaries/__tests__/fixtures/**',
  'playground.*',
  // Disposable test trees, normally removed by the tests that create them.
  '**/.tmp/**',
  // The example app is linted with its own config (`examples/next/eslint.config.ts`).
  'examples/**',
]);

export default config;
