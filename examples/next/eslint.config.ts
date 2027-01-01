/**
 * The app, components and libraries use type-aware TypeScript and React Hooks checks. Run `pnpm example:typecheck`
 * first so the generated content modules and Next.js route helpers exist. Scripts and configuration share the
 * workspace conventions and unused variable checks. Tailwind rules cover every TSX file.
 */
import { join } from 'node:path';

import { defineConfig } from 'eslint/config';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import reactHooks from 'eslint-plugin-react-hooks';
import { configs, parser, plugin } from 'typescript-eslint';

import { airy } from '../../tooling/boundaries/airy.ts';
import { environment } from '../../tooling/boundaries/environment.ts';
import { fragments } from '../../tooling/boundaries/fragments.ts';

const config = defineConfig([
  // Relative to where ESLint runs (the workspace's root, or here): at any depth.
  {
    ignores: [
      '**/.next/**',
      '**/.figatellultimate/**',
      '**/.content-collections/**',
      '**/public/**',
      '**/ocarina/.venv/**',
      '**/ocarina/.reports/**',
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
    files: ['**/{app,components,lib}/**/*.{ts,tsx}'],
    extends: [configs.recommendedTypeChecked, reactHooks.configs.flat['recommended-latest']],
    languageOptions: { parserOptions: { project: './tsconfig.json', tsconfigRootDir: import.meta.dirname } },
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
  environment(['**/*.{ts,tsx}']),
]);

export default config;
