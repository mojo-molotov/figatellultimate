import { defineConfig, type UserConfig } from 'tsdown';

const config: UserConfig = defineConfig({
  entry: ['src/index.ts', 'src/react/index.ts', 'src/react/scripts.ts'],
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  dts: true,
  // One file per module: each keeps its own 'use client', so that an app ships only the client parts it renders.
  unbundle: true,
  // Inline the internal private dismissal helper so consumers never install a separate micro-package.
  deps: {
    alwaysBundle: [/^@figatellultimate\/dismiss(?:\/|$)/],
  },
  inputOptions: {
    checks: {
      moduleLevelDirective: false,
    },
  },
  fixedExtension: false,
});

export default config;
