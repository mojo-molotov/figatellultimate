import { defineConfig, type UserConfig } from 'tsdown';

const config: UserConfig = defineConfig({
  entry: ['src/index.ts', 'src/react/index.ts'],
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  dts: true,
  inputOptions: {
    checks: {
      moduleLevelDirective: false,
    },
  },
  fixedExtension: false,
});

export default config;
