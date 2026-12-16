import { defineConfig, type UserConfig } from 'tsdown';

const config: UserConfig = defineConfig({
  entry: [
    'src/index.ts',
    'src/facets.ts',
    'src/config.ts',
    'src/listing-index.ts',
    'src/build.ts',
    'src/images.ts',
    'src/pages.ts',
    'src/routes.ts',
    'src/themes.ts',
    'src/kit/index.ts',
    'src/kit/blog.ts',
    'src/kit/mdx.ts',
    'src/kit/header.ts',
    'src/kit/messages.ts',
    'src/kit/sections.ts',
    'src/kit/routes.ts',
    // The two faces of `#kit/lists`, which the package's `imports` choose between.
    'src/kit/lists.ts',
    'src/kit/lazy-lists.ts',
  ],
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  dts: true,
  // One file per module: each keeps its own 'use client', so that an app ships only the client parts it renders.
  unbundle: true,
  deps: {
    neverBundle: [/^node:/, /^#/, 'next/dynamic'],
  },
  inputOptions: {
    checks: {
      moduleLevelDirective: false,
    },
  },
  fixedExtension: false,
});

export default config;
