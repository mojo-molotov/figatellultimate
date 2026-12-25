import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

import { FULL_MATRIX } from '../ci-matrix.ts';

const ROOT = resolve(import.meta.dirname, '../..');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readJson(relativePath: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(readFileSync(resolve(ROOT, relativePath), 'utf8'));

  if (!isRecord(parsed)) {
    throw new TypeError(`Expected ${relativePath} to be a JSON object.`);
  }

  return parsed;
}

function readRecord(parent: Record<string, unknown>, key: string): Record<string, unknown> {
  const value = parent[key];

  if (!isRecord(value)) {
    throw new TypeError(`Expected "${key}" to be a JSON object.`);
  }

  return value;
}

function readString(parent: Record<string, unknown>, key: string): string {
  const value = parent[key];

  if (typeof value !== 'string') {
    throw new TypeError(`Expected "${key}" to be a string.`);
  }

  return value;
}

describe('docs/guides/supported-versions.md', () => {
  const doc = readFileSync(resolve(ROOT, 'docs/guides/supported-versions.md'), 'utf8');
  const rootPkg = readJson('package.json');
  const examplePkg = readJson('examples/next/package.json');
  const ciWorkflow = readFileSync(resolve(ROOT, '.github/workflows/ci.yml'), 'utf8');
  const macosWorkflow = readFileSync(resolve(ROOT, '.github/workflows/macos.yml'), 'utf8');

  it('matches pinned runtimes and tooling from package.json', () => {
    const engines = readRecord(rootPkg, 'engines');
    const devDeps = readRecord(rootPkg, 'devDependencies');
    const nodeRange = readString(engines, 'node');
    const pnpmVersion = readString(rootPkg, 'packageManager').replace(/^pnpm@/, '');
    const tsVersion = readString(devDeps, 'typescript');

    expect(doc).toContain(`\`${nodeRange}\``);
    expect(doc).toContain(`\`${pnpmVersion}\``);
    expect(doc).toContain(`\`${tsVersion}\``);
  });

  it('matches Next.js and React versions from examples/next/package.json', () => {
    const deps = readRecord(examplePkg, 'dependencies');
    const nextVersion = readString(deps, 'next');
    const reactVersion = readString(deps, 'react');

    expect(doc).toContain(`\`${nextVersion}\``);
    expect(doc).toContain(`\`${reactVersion}\``);
  });

  it('matches Node.js versions and operating systems exercised in CI workflows', () => {
    const ciMatrixOs = [...new Set(FULL_MATRIX.map((cell) => cell.os))];
    const ciMatrixNode = [...new Set(FULL_MATRIX.map((cell) => String(cell.node)))];
    const macMatrixNode = /node:\s*\[([^\]]+)\]/.exec(macosWorkflow)?.[1] ?? '';

    expect(ciWorkflow).toContain('node tooling/ci-matrix.ts');
    expect(ciMatrixOs.length).toBeGreaterThan(0);
    expect(ciMatrixNode.length).toBeGreaterThan(0);

    for (const os of ciMatrixOs) {
      expect(doc).toContain(`\`${os}\``);
    }

    for (const node of ciMatrixNode) {
      expect(doc).toContain(`\`${node}\``);
    }

    expect(macosWorkflow).toContain('macos-latest');
    expect(doc).toContain('.github/workflows/macos.yml');

    for (const node of macMatrixNode.split(',').map((entry) => entry.trim())) {
      expect(node.length).toBeGreaterThan(0);
      expect(doc).toContain(`\`${node}\``);
    }
  });
});
