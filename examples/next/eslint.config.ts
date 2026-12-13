/**
 * The example's lint: unused variables, Tailwind v4 canonical/correctness checks, and the workspace's airy-code and
 * no-useless-fragment rules; the rest is checked by its `next build` and `example:verify`.
 */
import { join } from 'node:path';

import type { Linter } from 'eslint';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import { parser, plugin } from 'typescript-eslint';

import { airy } from '../../tooling/boundaries/airy.ts';
import { fragments } from '../../tooling/boundaries/fragments.ts';

const config: Linter.Config[] = [
  // Relative to where ESLint runs (the workspace's root, or here): at any depth.
  {
    ignores: [
      '**/.next/**',
      '**/.figatellultimate/**',
      '**/.content-collections/**',
      '**/public/**',
      '**/next-env.d.ts',
      '**/*.{js,mjs,cjs}',
    ],
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parser },
    plugins: { '@typescript-eslint': plugin },
    rules: { '@typescript-eslint/no-unused-vars': 'error' },
  },
  {
    files: ['**/*.tsx'],
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': {
        cwd: import.meta.dirname,
        entryPoint: join(import.meta.dirname, 'app', 'globals.css'),
      },
    },
    rules: {
      'better-tailwindcss/enforce-canonical-classes': 'error',
      'better-tailwindcss/no-conflicting-classes': 'error',
      'better-tailwindcss/no-deprecated-classes': 'error',
      'better-tailwindcss/no-duplicate-classes': 'error',
      'better-tailwindcss/no-unnecessary-whitespace': 'error',
      'better-tailwindcss/no-unknown-classes': 'error',
    },
  },
  airy(['**/*.{ts,tsx}']),
  fragments(['**/*.tsx']),
];

export default config;
