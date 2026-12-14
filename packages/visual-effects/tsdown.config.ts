import { defineConfig, type UserConfig } from 'tsdown';

// One entry, unbundled: each component keeps its own `'use client'` directive (`Backdrop` stays server-safe) and
// `CursorGlow` / `Sparkles` stay separate chunks fetched on demand by `Effects`.
const config: UserConfig = defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  dts: true,
  unbundle: true,
  inputOptions: {
    checks: {
      moduleLevelDirective: false,
    },
  },
  fixedExtension: false,
});

export default config;
