/**
 * MDX client component modules checked before code generation: relative paths accept TypeScript and JavaScript
 * extensions and `index` files; package specifiers use Node's own resolver. A missing module is a build diagnostic.
 */
import { stat } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

import { resolve as resolveImport } from 'import-meta-resolve';

import type { Diagnostic, FigatellultimateConfig } from '@figatellultimate/core';

const EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs'] as const;

const TYPESCRIPT_EXTENSIONS: Readonly<Record<string, readonly string[]>> = {
  '.js': ['.ts', '.tsx'],
  '.jsx': ['.tsx'],
  '.mjs': ['.mts'],
  '.cjs': ['.cts'],
};

const KNOWN_EXTENSIONS: ReadonlySet<string> = new Set(EXTENSIONS);

async function exists(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

async function relativeModuleExists(directory: string, from: string): Promise<boolean> {
  const base = resolve(directory, from);

  if (await exists(base)) return true;

  const extension = extname(from);

  if (Object.hasOwn(TYPESCRIPT_EXTENSIONS, extension)) {
    const stem = base.slice(0, -extension.length);

    for (const candidate of TYPESCRIPT_EXTENSIONS[extension] ?? []) {
      if (await exists(`${stem}${candidate}`)) return true;
    }

    return false;
  }

  if (KNOWN_EXTENSIONS.has(extension)) return false;

  for (const candidate of EXTENSIONS) {
    if (await exists(`${base}${candidate}`)) return true;

    if (await exists(resolve(base, `index${candidate}`))) return true;
  }

  return false;
}

async function packageModuleExists(directory: string, from: string): Promise<boolean> {
  try {
    const url = new URL(resolveImport(from, pathToFileURL(resolve(directory, 'package.json')).href));

    return url.protocol === 'file:' && (await exists(fileURLToPath(url)));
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
      : await packageModuleExists(directory, from);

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
