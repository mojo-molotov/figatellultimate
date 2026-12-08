import { describe, expect, it } from 'vitest';

import { detectPackageManager, runCommand } from '../install.js';

describe('the package manager', () => {
  it.each([
    ['pnpm/10.0.0 npm/? node/v24.0.0 darwin arm64', 'pnpm'],
    ['yarn/4.5.0 npm/? node/v24.0.0 linux x64', 'yarn'],
    ['bun/1.2.0 npm/? node/v24.0.0 linux x64', 'bun'],
    ['npm/11.0.0 node/v24.0.0 win32 x64', 'npm'],
    [undefined, 'npm'],
    ['cnpm/9.0.0', 'npm'],
  ])('is read from the agent %j', (agent, manager) => {
    expect(detectPackageManager(agent)).toBe(manager);
  });

  it.each([
    ['npm', 'npm run dev'],
    ['pnpm', 'pnpm dev'],
    ['yarn', 'yarn dev'],
    ['bun', 'bun run dev'],
  ] as const)('runs a script with %s', (manager, command) => {
    expect(runCommand(manager, 'dev')).toBe(command);
  });
});
