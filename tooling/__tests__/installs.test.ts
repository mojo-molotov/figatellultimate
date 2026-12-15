/** `installFaults`, on the real manifests: what a package brings, what it requires, what it leaves to choose. */
import { expect, it } from 'vitest';

import { installFaults } from '../installs.ts';

it.each([
  ['npm install @figatellultimate/ui react react-dom', { brought: [], missing: [] }],
  ['npm install @figatellultimate/ui react radix-ui', { brought: ['radix-ui'], missing: ['react-dom'] }],
  ['pnpm add @figatellultimate/facets cmdk', { brought: ['cmdk'], missing: [] }],
  ['npm install radix-ui react', { brought: [], missing: [] }],
])('%s', (command, faults) => {
  expect(installFaults(command)).toEqual(faults);
});
