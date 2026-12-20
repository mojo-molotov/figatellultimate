#!/usr/bin/env node
// Run from the repository root after building the packages and generating the example's types.
// Compile the public README snippets as separate modules in the example project. Virtual files keep the
// check independent of the working tree and let TypeScript resolve the real generated site and peer types.
// The two command-line packages have shell examples, covered by the README and CLI tests.

import console from 'node:console';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import process from 'node:process';

import ts from 'typescript';

const app = resolve('examples/next');
const packages = resolve('packages');
const selected = process.argv.slice(2).map((file) => basename(dirname(file)));
const sources = new Map<string, string>();

// Only the inputs supplied by a consuming project belong here. Unknown identifiers fail compilation.
const context: Readonly<Record<string, string>> = {
  codegen: `declare const { config, assembly, outputDirectory }: Parameters<typeof emit>[0];`,
  facets: `declare const posts: { url: string; tags: string[]; date: string }[];`,
  'fs-node': `declare const projectRoot: string;
    declare const files: Parameters<ReturnType<typeof createNodeFileWriter>['commit']>[0];`,
  messages: `declare const { locales, modules }: Parameters<typeof analyzeMessages>[0];
    declare const input: Parameters<typeof contentMessageTree>[0];`,
  next16: `import { site } from './site';
    import { compiledFor as compileFor } from './i18n/precompiled';`,
  pagefind: `declare const { pages }: Parameters<typeof indexSite>[0];`,
  site: `import { site } from './site';`,
  ui: `declare const locale: 'fr'; declare const url: string; declare const t: (key: string) => string;`,
  'visual-effects': `declare const children: React.ReactNode;`,
};

for (const folder of selected.length > 0 ? selected : readdirSync(packages)) {
  const dir = join(packages, folder);
  const manifest: { private?: boolean } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));

  if (manifest.private) continue;

  const readme = readFileSync(join(dir, 'README.md'), 'utf8');
  const blocks = [...readme.matchAll(/^```(tsx?)\n([\s\S]*?)^```/gm)];

  if (blocks.length === 0) {
    if (!['cli', 'create-figatellultimate'].includes(folder)) throw new Error(`${folder}: missing TypeScript example`);

    continue;
  }

  const extension = blocks.some((match) => match[1] === 'tsx') ? 'tsx' : 'ts';
  const code = blocks.map((match) => match[2]).join('\n');

  sources.set(join(app, `readme-${folder}.${extension}`), `${code}\n${context[folder] ?? ''}\nexport {};`);
}

const options: ts.CompilerOptions = {
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  allowImportingTsExtensions: true,
  paths: { '@figatellultimate/*': [join(packages, '*', 'dist/index.d.ts')] },
};
const host = ts.createCompilerHost(options);
const read = host.readFile.bind(host);

host.readFile = (file) => sources.get(file) ?? read(file);

const program = ts.createProgram([...sources.keys(), join(app, 'next-env.d.ts')], options, host);

for (const file of sources.keys()) {
  const source = program.getSourceFile(file);

  if (!source) throw new Error(`Missing virtual module: ${file}`);

  const errors = [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)];

  if (errors.length > 0) {
    console.error(ts.formatDiagnostics(errors, host));
    process.exitCode = 1;
  } else console.log(`Compiled ${basename(file)}`);
}
