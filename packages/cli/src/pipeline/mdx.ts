/**
 * MDX client component modules checked before code generation: relative paths accept TypeScript and JavaScript
 * extensions and `index` files; package specifiers use Node's own resolver. A missing module is a build diagnostic.
 */
import { access } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, resolve } from 'node:path';

import type { Diagnostic, FigatellultimateConfig } from '@figatellultimate/core';

const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'] as const;

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);

    return true;
  } catch {
    return false;
  }
}

async function relativeModuleExists(directory: string, from: string): Promise<boolean> {
  const base = resolve(directory, from);

  if (extname(from) !== '') return exists(base);

  for (const extension of EXTENSIONS) {
    if (await exists(`${base}${extension}`)) return true;

    if (await exists(resolve(base, `index${extension}`))) return true;
  }

  return false;
}

function packageModuleExists(directory: string, from: string): boolean {
  try {
    createRequire(resolve(directory, 'package.json')).resolve(from);

    return true;
  } catch {
    return false;
  }
}

/**
 * Reports every configured MDX component whose module does not exist.
 *
 * @param config - The loaded figatellultimate configuration, with optional MDX components.
 * @param directory - The configuration file's directory, used to resolve relative modules and packages.
 * @returns One `missing-mdx-component` error per missing module, with its tag and `from` path.
 */
export async function missingMdxComponents(config: FigatellultimateConfig, directory: string): Promise<Diagnostic[]> {
  const diagnostics: Diagnostic[] = [];

  for (const [component, declaration] of Object.entries(config.mdx?.clientComponents ?? {})) {
    const from = typeof declaration === 'string' ? declaration : declaration.from;

    const exists = from.startsWith('./')
      ? await relativeModuleExists(directory, from)
      : packageModuleExists(directory, from);

    if (!exists) {
      diagnostics.push({
        code: 'missing-mdx-component',
        severity: 'error',
        collection: 'mdx',
        sourcePath: null,
        data: { component, from },
        suggestions: [],
      });
    }
  }

  return diagnostics;
}
