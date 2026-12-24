import { describe, expect, it } from 'vitest';

import { checkEnvironment, formatReport, parseMajor, type EnvironmentRequirements } from '../doctor.ts';

const REQUIREMENTS: EnvironmentRequirements = {
  nodeMinMajor: 24,
  pnpmVersion: '12.18.0',
};

describe('tooling/doctor', () => {
  it('parses major versions with or without a leading v', () => {
    expect(parseMajor('v24.11.0')).toBe(24);
    expect(parseMajor('12.18.0')).toBe(12);
    expect(parseMajor('invalid')).toBeUndefined();
  });

  it('passes when all required and optional tools match', () => {
    const results = checkEnvironment(
      {
        nodeVersion: 'v24.11.0',
        pnpmVersion: '12.18.0',
        gitVersion: 'git version 2.49.0',
        ghVersion: 'gh version 2.74.0',
      },
      REQUIREMENTS,
    );

    expect(results.every((result) => result.status === 'ok')).toBe(true);
    expect(formatReport(results)).toContain('✓ Node.js: v24.11.0');
  });

  it('fails with macOS, Linux, and Windows guidance when Node.js, pnpm, or git are missing or outdated', () => {
    const results = checkEnvironment(
      {
        nodeVersion: 'v20.19.0',
        pnpmVersion: undefined,
        gitVersion: undefined,
        ghVersion: undefined,
      },
      REQUIREMENTS,
    );

    const byName = new Map(results.map((result) => [result.name, result]));

    expect(byName.get('Node.js')?.status).toBe('fail');
    expect(byName.get('pnpm')?.status).toBe('fail');
    expect(byName.get('git')?.status).toBe('fail');
    expect(byName.get('gh')?.status).toBe('warn');

    for (const result of results) {
      // Corepack left Node in version 25: advised there, it is a command not found.
      expect(JSON.stringify(result.fix)).not.toContain('corepack');
      expect(result.fix?.macos).toBeTruthy();
      expect(result.fix?.linux).toBeTruthy();
      expect(result.fix?.windows).toBeTruthy();
    }

    const report = formatReport(results);

    expect(report).toContain('macOS:');
    expect(report).toContain('Linux:');
    expect(report).toContain('Windows:');
  });

  // npm does not write over the `pnpm` that Corepack, part of Node until version 25, left in the same folder.
  it.each([
    ['v26.0.0', '12.17.0', 'warn', false],
    ['v24.11.0', '12.17.0', 'warn', true],
    ['v24.11.0', '10.1.0', 'fail', true],
    ['v24.11.0', undefined, 'fail', false],
  ])('on Node.js %s with pnpm %s: %s, Corepack out of the way first: %s', (nodeVersion, pnpmVersion, status, first) => {
    const pnpm = checkEnvironment(
      { nodeVersion, pnpmVersion, gitVersion: 'git version 2.49.0', ghVersion: 'gh version 2.74.0' },
      REQUIREMENTS,
    ).find((result) => result.name === 'pnpm');

    expect(pnpm?.status).toBe(status);

    for (const command of [pnpm?.fix?.macos, pnpm?.fix?.linux, pnpm?.fix?.windows]) {
      expect(command?.startsWith('corepack disable pnpm')).toBe(first);
      expect(command?.endsWith('npm install --global pnpm@12.18.0')).toBe(true);
    }
  });
});
