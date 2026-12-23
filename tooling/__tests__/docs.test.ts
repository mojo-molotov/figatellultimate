/**
 * Documentation invariants: the code and the tests are the documentation, so its shape is checked like any other
 * invariant.
 *
 *     package sources ──> TypeScript program (parsed, bound, never type-checked)
 *         ├──> every module: a header comment (lines at most 120 columns, intact ASCII diagrams, no process traces)
 *         ├──> every module and stylesheet (the example's too): invariants bulleted under "Invariants, checked by",
 *         │    naming test files that exist
 *         ├──> every export: a JSDoc
 *         ├──> every exported function: one `@param` per parameter, `@returns` unless it returns nothing
 *         ├──> every public function (reachable from a package entry): shown in an `@example` of its module
 *         └──> every example of a universal package that states a result (`f(x); // y`): run, and `y` compared
 *     docs/ ──> its folders, each file linked from its README, each relative link leading to a file
 *     every script, tests and the example included ──> no comment cites an issue or pull request number
 *
 * Key design decisions:
 *     - The compiler API, not regular expressions: overloads are one export documented once, re-exports resolve to
 *       their declaration, and a public function is one a package's `exports` reach, whatever file declares it.
 *     - A function with overloads is documented by its first documented signature, the one editors show.
 *     - Parameters are counted, not matched by name: a destructured parameter is documented under the name the
 *       reader knows it by (e.g. `props`).
 *     - Internal functions need no `@example`: the module header shows how they fit together.
 *     - A compound component's parts are shown in their root's example (`<Pagination>` with `<PaginationLink>`):
 *       a public function counts as shown when any `@example` of its module uses it.
 *
 *     - Only the packages forbidden any I/O have their examples run: one that writes a file would write it here.
 *
 * Limitations: the content of a comment is not judged, only its presence, the result its example states, and the
 * absence of process traces and issue numbers; an example that needs a value it does not declare is not run; the
 * example app's exports are not checked.
 */
import { existsSync, globSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, matchesGlob, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileFunction } from 'node:vm';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import { discoverPackages, UNIVERSAL_ROLES } from '../boundaries/roles.ts';

const ROOT = join(import.meta.dirname, '..', '..');

/** Source files of a folder, tests and declaration files excepted. */
function sourcesUnder(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;

    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : sourcesUnder(path);

    return /\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : [];
  });
}

/** Each result an example states after a call, on its line or the next ones: `tocTree([]); // []`. */
function statedResults(example: string): { readonly before: string; readonly call: string; readonly value: string }[] {
  const source = ts.createSourceFile('example.ts', example, ts.ScriptTarget.Latest, true);
  const { statements } = source;

  return statements.flatMap((statement, index) => {
    if (!ts.isExpressionStatement(statement)) return [];

    const comment = /^\s*?(?:[ \t]*\/\/.*(?:\n|$))+/.exec(
      example.slice(statement.end, statements[index + 1]?.getStart() ?? example.length),
    )?.[0];

    if (comment === undefined) return [];

    const before = statements.slice(0, index).filter((other) => !ts.isImportDeclaration(other));

    return [
      {
        before: ts.transpile(before.map((other) => other.getText()).join('\n'), { target: ts.ScriptTarget.Latest }),
        call: statement.expression.getText(),
        value: comment
          .replaceAll(/^\s*\/\/ ?/gm, '')
          .trim()
          .replace(/\.$/, ''),
      },
    ];
  });
}

/** Every `@figatellultimate/source` entry of a manifest's `exports`. */
function entriesOf(dir: string): string[] {
  const manifest: unknown = JSON.parse(readFileSync(join(ROOT, dir, 'package.json'), 'utf8'));
  const exports = typeof manifest === 'object' && manifest !== null && 'exports' in manifest ? manifest.exports : {};

  return Object.values(typeof exports === 'object' && exports !== null ? exports : {}).flatMap(
    (conditions: unknown) => {
      const source: unknown =
        typeof conditions === 'object' && conditions !== null && '@figatellultimate/source' in conditions
          ? conditions['@figatellultimate/source']
          : undefined;

      return typeof source === 'string' && /\.tsx?$/.test(source) ? [`${dir}/${source.slice(2)}`] : [];
    },
  );
}

const packages = discoverPackages(ROOT);
const files = [...packages.flatMap((pkg) => sourcesUnder(`${pkg.dir}/src`)), ...sourcesUnder('tooling/boundaries')];
const entries = packages.flatMap((pkg) => entriesOf(pkg.dir));

/** Folders a header scan never enters: dependencies, build output, generated code, tests and their fixtures. */
const UNSCANNED = new Set(['node_modules', 'dist', '.next', '.figatellultimate', '.tmp', '__tests__', 'fixtures']);

/** Every module and stylesheet that opens with a header comment: the packages, the tooling and the example. */
function commentedUnder(dir: string, unscanned = UNSCANNED): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;

    if (entry.isDirectory()) return unscanned.has(entry.name) ? [] : commentedUnder(path, unscanned);

    return /\.(?:m?tsx?|mjs|css)$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : [];
  });
}

const commentedFiles = ['packages', 'tooling', 'examples/next'].flatMap((dir) => commentedUnder(dir));

const program = ts.createProgram({
  rootNames: files.map((file) => join(ROOT, file)),
  options: {
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    customConditions: ['@figatellultimate/source'],
    jsx: ts.JsxEmit.ReactJSX,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
  },
});

const checker = program.getTypeChecker();

const sourceOf = (file: string): ts.SourceFile => {
  const source = program.getSourceFile(join(ROOT, file));

  if (source === undefined) throw new Error(`${file} is not in the program`);

  return source;
};

/** A declaration's JSDoc blocks (a variable's are on its statement). */
const docsOf = (node: ts.Node): readonly ts.JSDoc[] =>
  ts.getJSDocCommentsAndTags(node).filter((doc): doc is ts.JSDoc => ts.isJSDoc(doc));

/** What a function declaration or a function-valued variable looks like as a signature, `undefined` otherwise. */
function signatureOf(node: ts.Node): ts.SignatureDeclaration | undefined {
  if (ts.isFunctionDeclaration(node)) return node;

  if (ts.isVariableDeclaration(node) && node.initializer !== undefined) {
    const value = node.initializer;

    if (ts.isArrowFunction(value) || ts.isFunctionExpression(value)) return value;
  }

  return undefined;
}

/** The declarations a statement exports, by name. */
function exportedDeclarations(statement: ts.Statement): (readonly [string, ts.Node])[] {
  const exported = ts.canHaveModifiers(statement)
    ? (ts.getModifiers(statement)?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) ?? false)
    : false;

  if (!exported) return [];

  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.map((declaration) => [declaration.name.getText(), declaration]);
  }

  if (
    (ts.isFunctionDeclaration(statement) ||
      ts.isClassDeclaration(statement) ||
      ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) ||
      ts.isEnumDeclaration(statement)) &&
    statement.name !== undefined
  ) {
    return [[statement.name.text, statement]];
  }

  return [];
}

/** Each exported name of a file with its declarations (overloads together) and the JSDoc that documents it. */
function exportsOf(file: string): { readonly name: string; readonly node: ts.Node; readonly doc?: ts.JSDoc }[] {
  const byName = new Map<string, ts.Node[]>();

  for (const [name, node] of sourceOf(file).statements.flatMap(exportedDeclarations)) {
    byName.set(name, [...(byName.get(name) ?? []), node]);
  }

  return [...byName].map(([name, nodes]) => {
    const documented = nodes.find((node) => docsOf(node).length > 0) ?? nodes[0];
    const doc = documented === undefined ? undefined : docsOf(documented).at(-1);

    return { name, node: documented ?? nodes[0] ?? sourceOf(file), ...(doc === undefined ? {} : { doc }) };
  });
}

const tagsOf = (doc: ts.JSDoc, name: string): readonly ts.JSDocTag[] =>
  (doc.tags ?? []).filter((tag) => tag.tagName.text === name);

/** Whether a signature returns nothing worth a `@returns`: `void`, `Promise<void>` or `never`. */
const returnsNothing = (signature: ts.SignatureDeclaration): boolean =>
  signature.type !== undefined && /^(void|never|Promise<void>)$/.test(signature.type.getText());

function headerOf(file: string): string | undefined {
  const afterDirectives = readFileSync(join(ROOT, file), 'utf8')
    .replace(/^#!.*\n/, '')
    .replace(/^\s*['"]use client['"];?\s*/, '')
    .trimStart();

  const match = /^\/\*[\s\S]*?\*\//.exec(afterDirectives);

  return match === null ? undefined : match[0];
}

/** Whether a line is part of an indented ASCII diagram. */
const isDiagramLine = (line: string): boolean => /^ \* {4,}.*(?:──>|└─|├─|┌─)/.test(line);

/** Process-trace phrases that belong to conversation history, not code comments. */
const PROCESS_TRACE = /\b(?:as\s+)?(?:chosen|asked|requested|decided|agreed)\s+(?:with|by)\s+the\s+user\b/i;

/**
 * An issue or pull request number in a comment (`#222`), outside inline code: the code says what it does and why, a
 * ticket number says where the conversation was. Hex colors (`#fff`, `#1e1e1e`) do not match.
 */
const ISSUE_NUMBER = /(?:^|[\s(,[])#\d{1,5}(?![\w-])/;

/** Folders an issue-number scan never enters: dependencies, build output, generated code and disposable trees. */
const UNREAD = new Set(['node_modules', 'dist', '.next', '.figatellultimate', '.tmp', 'fixtures']);

/** Every script of the packages, the tooling and the example, tests included. */
function scriptsUnder(dir: string): string[] {
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;

    if (entry.isDirectory()) return UNREAD.has(entry.name) ? [] : scriptsUnder(path);

    return /\.(?:tsx?|mts|mjs)$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : [];
  });
}

/** The comment part of a line (`//` or a block comment's `*` line), its inline code removed. */
function commentOf(line: string): string | undefined {
  const block = /^\s*(?:\/\*+|\*)(.*)$/.exec(line);
  const trailing = /(?:^|\s)\/\/(.*)$/.exec(line);
  const comment = block?.[1] ?? trailing?.[1];

  return comment?.replaceAll(/`[^`]*`/g, '');
}

/** Maximum column width for module header lines (matches `printWidth` in `prettier.config.js`). */
const HEADER_MAX_COLUMNS = 120;

describe('documentation', () => {
  it('docs/ keeps to its folders, its README links every file, and no relative link is broken @allure.label.tag:docs', () => {
    const pages = globSync('docs/**/*', { cwd: ROOT, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)).replaceAll('\\', '/'));

    const linksOf = (page: string): string[] =>
      [...readFileSync(join(ROOT, page), 'utf8').matchAll(/\]\(([^)#\s:]+)(?:#[^)]*)?\)/g)].map(([, link = '']) =>
        relative(ROOT, resolve(ROOT, dirname(page), link)).replaceAll('\\', '/'),
      );

    const index = new Set(linksOf('docs/README.md'));

    expect(pages.length).toBeGreaterThan(1);
    expect(
      pages.filter((page) => !/^docs\/(?:README|(?:contributing|operations|guides)\/[\w-]+)\.md$/.test(page)),
    ).toEqual([]);
    expect(pages.filter((page) => page !== 'docs/README.md' && !index.has(page))).toEqual([]);
    expect(pages.flatMap((page) => linksOf(page).filter((link) => !existsSync(join(ROOT, link))))).toEqual([]);
  });

  it('every module opens with a header comment @allure.label.tag:docs', () => {
    const missing = files.filter((file) => headerOf(file) === undefined);

    expect(missing, `missing:\n${missing.join('\n')}`).toEqual([]);
  });

  it('every module header fits within 120 columns, a test’s included @allure.label.tag:docs', () => {
    const scanned = new Set([...UNSCANNED].filter((folder) => folder !== '__tests__'));
    const all = ['packages', 'tooling', 'examples/next'].flatMap((dir) => commentedUnder(dir, scanned));

    // Precondition: the tests are among them.
    expect(all.filter((file) => file.includes('/__tests__/')).length).toBeGreaterThan(100);

    const overflow = all.flatMap((file) => {
      const header = headerOf(file);

      if (header === undefined) return [];

      return header
        .split(/\r?\n/)
        .flatMap((line, index) =>
          line.length > HEADER_MAX_COLUMNS ? [`${file}:${String(index + 1)} (${String(line.length)} cols)`] : [],
        );
    });

    expect(overflow, `over ${String(HEADER_MAX_COLUMNS)} columns:\n${overflow.join('\n')}`).toEqual([]);
  });

  it('no ASCII diagram line wraps back to the left margin @allure.label.tag:docs', () => {
    const broken = files.flatMap((file) => {
      const header = headerOf(file);

      if (header === undefined) return [];

      const lines = header.split(/\r?\n/);

      return lines.flatMap((line, index) => {
        const next = lines[index + 1] ?? '';

        return isDiagramLine(line) && /^ \* [a-z]/.test(next) ? [`${file}:${String(index + 2)}`] : [];
      });
    });

    expect(broken, `broken diagrams:\n${broken.join('\n')}`).toEqual([]);
  });

  it('every module header writes its invariants as bullets under "Invariants, checked by", naming tests that exist @allure.label.tag:docs', () => {
    const scripts = globSync('{packages,tooling,examples}/**/*.{ts,tsx}', {
      cwd: ROOT,
      exclude: (path) => /(?:^|[\\/])(?:node_modules|dist|\.[^\\/]+)$/.test(path),
    }).map((path) => path.replaceAll('\\', '/'));

    // A header names a test by its file, a path that ends with it, or a pattern (`*.test-d.ts`).
    const exists = (name: string): boolean =>
      scripts.some((script) => matchesGlob(script, `**/${name.replace(/^(?:\.\.?\/)+/, '')}`));

    const headers = commentedFiles.flatMap((file) => {
      const header = /^(?:#!.*\n)?(?:\s*['"]use client['"];?\s*)?(\/\*[\s\S]*?\*\/)/.exec(
        readFileSync(join(ROOT, file), 'utf8'),
      )?.[1];

      return header === undefined ? [] : [{ file, lines: header.split(/\r?\n/) }];
    });

    const wrong = headers.flatMap(({ file, lines }) => {
      const start = lines.findIndex((line) => /^ \* Invariants\b/.test(line));

      if (start === -1) return [];

      // The lead-in runs to the line ending with a colon; the bullets follow, each with its continuation lines.
      const end = lines.findIndex((line, index) => index >= start && line.endsWith(':'));
      const leadIn = lines.slice(start, end + 1).join(' ');

      const bullets = lines
        .slice(end + 1)
        .filter((line) => line.startsWith(' *     '))
        .join('\n')
        .split(/\n(?= \* {5}- )/);

      const names = (text: string): boolean => /`[^`]*(?:\.test|verify|browse)[^`]*`|test|lab|boundary/.test(text);

      const problems = [
        ...(end === -1 || !leadIn.startsWith(' * Invariants, checked by ') ? ['not "Invariants, checked by …:"'] : []),
        ...(/^ \* {5}- /.test(lines[end + 1] ?? '') ? [] : ['no bullet after the lead-in']),
        ...(names(leadIn) || bullets.every(names) ? [] : ['no test named, in the lead-in or in each bullet']),
        ...[
          ...lines
            .slice(start)
            .join('\n')
            .matchAll(/`([^`\s]*(?:\.test(?:-d)?|verify|browse[\w-]*)\.tsx?)`/g),
        ].flatMap(([, name = '']) => (exists(name) ? [] : [`names ${name}, which does not exist`])),
      ];

      return problems.map((problem) => `${file}:${String(start + 1)}: ${problem}`);
    });

    // Precondition: headers were read, many of them with invariants, so that an empty scan cannot pass.
    expect(
      headers.filter(({ lines }) => lines.some((line) => line.startsWith(' * Invariants'))).length,
    ).toBeGreaterThan(100);
    expect(wrong).toEqual([]);
  });

  it('no module comment contains process traces ("chosen with the user", "asked by the user") @allure.label.tag:docs', () => {
    const traces = files.flatMap((file) =>
      sourceOf(file)
        .text.split(/\r?\n/)
        .flatMap((line, index) => (PROCESS_TRACE.test(line) ? [`${file}:${String(index + 1)}`] : [])),
    );

    expect(traces, `process traces:\n${traces.join('\n')}`).toEqual([]);
  });

  it('no comment cites an issue or pull request number @allure.label.tag:docs', () => {
    const scripts = ['packages', 'tooling', 'examples/next'].flatMap(scriptsUnder);

    const numbers = scripts.flatMap((file) =>
      readFileSync(join(ROOT, file), 'utf8')
        .split(/\r?\n/)
        .flatMap((line, index) => {
          const comment = commentOf(line);

          return comment !== undefined && ISSUE_NUMBER.test(comment) ? [`${file}:${String(index + 1)}`] : [];
        }),
    );

    // Precondition: the scan reads tests and the example's scripts, where such comments were found.
    expect(scripts).toContain('examples/next/scripts/browse.ts');
    expect(scripts.some((file) => file.includes('/__tests__/'))).toBe(true);
    expect(numbers, `issue numbers in comments:\n${numbers.join('\n')}`).toEqual([]);
  });

  it('every export carries a JSDoc @allure.label.tag:docs', () => {
    const missing = files.flatMap((file) =>
      exportsOf(file).flatMap(({ name, doc }) => (doc === undefined ? [`${file}: ${name}`] : [])),
    );

    expect(missing, `missing:\n${missing.join('\n')}`).toEqual([]);
  });

  it('every exported function documents each parameter and what it returns @allure.label.tag:docs', () => {
    const missing = files.flatMap((file) =>
      exportsOf(file).flatMap(({ name, node, doc }) => {
        const signature = signatureOf(node);

        if (signature === undefined || doc === undefined) return [];

        const params = tagsOf(doc, 'param').filter((tag) => ts.isJSDocParameterTag(tag) && ts.isIdentifier(tag.name));

        const problems = [
          ...(params.length < signature.parameters.length ? ['@param'] : []),
          ...(tagsOf(doc, 'returns').length === 0 && !returnsNothing(signature) ? ['@returns'] : []),
        ];

        return problems.length === 0 ? [] : [`${file}: ${name} (${problems.join(', ')})`];
      }),
    );

    expect(missing, `missing:\n${missing.join('\n')}`).toEqual([]);
  });

  it('every public function shows an example @allure.label.tag:docs', () => {
    const publicFunctions = new Set<string>();

    for (const entry of entries) {
      const module = checker.getSymbolAtLocation(sourceOf(entry));

      for (const exported of module === undefined ? [] : checker.getExportsOfModule(module)) {
        const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
        const declaration = symbol.declarations?.[0];

        if (declaration === undefined || signatureOf(declaration) === undefined) continue;

        const file = declaration.getSourceFile().fileName.slice(ROOT.length + 1);

        publicFunctions.add(`${file}: ${symbol.name}`);
      }
    }

    const missing = files.flatMap((file) => {
      const declared = exportsOf(file);

      const examples = declared
        .flatMap(({ doc }) => (doc === undefined ? [] : tagsOf(doc, 'example')))
        .map((tag) => tag.getText());

      return declared.flatMap(({ name }) =>
        publicFunctions.has(`${file}: ${name}`) &&
        !examples.some((example) => new RegExp(`\\b${name}\\b`).test(example))
          ? [`${file}: ${name}`]
          : [],
      );
    });

    expect(missing, `missing:\n${missing.join('\n')}`).toEqual([]);
  });

  it('every example gives the result it states @allure.label.tag:docs', async () => {
    const universal = packages.filter(({ role }) => UNIVERSAL_ROLES.includes(role)).map(({ dir }) => `${dir}/`);
    const wrong: string[] = [];
    let run = 0;

    for (const file of files.filter((path) => universal.some((dir) => path.startsWith(dir)))) {
      const stated = exportsOf(file)
        .flatMap(({ doc }) => (doc === undefined ? [] : tagsOf(doc, 'example')))
        .flatMap((tag) => statedResults(ts.getTextOfJSDocComment(tag.comment) ?? ''));

      if (stated.length === 0) continue;

      const module: unknown = await import(pathToFileURL(join(ROOT, file)).href);
      const names: [string, unknown][] = Object.entries(typeof module === 'object' && module !== null ? module : {});

      for (const { before, call, value } of stated) {
        let results: unknown;

        try {
          results = Reflect.apply(
            compileFunction(
              `{ ${before}\nreturn [(${call}\n), (${value}\n)]; }`,
              names.map(([name]) => name),
            ),
            undefined,
            names.map(([, exported]) => exported),
          );
        } catch (error) {
          // Words instead of a value, or a value the example does not declare: nothing to compare.
          if (error instanceof SyntaxError || error instanceof ReferenceError) continue;

          wrong.push(`${file}: ${call} throws ${String(error)}`);
          continue;
        }

        const both: readonly unknown[] = Array.isArray(results) ? results : [];
        const [promised, expected] = both;

        run += 1;

        const [answer] = await Promise.allSettled([promised]);

        if (answer.status === 'rejected') {
          wrong.push(`${file}: ${call} rejects with ${String(answer.reason)}`);
          continue;
        }

        try {
          expect(answer.value).toEqual(expected);
        } catch {
          wrong.push(`${file}: ${call} gives ${JSON.stringify(answer.value)}, not ${value}`);
        }
      }
    }

    // Precondition: the examples are read and run, not all left aside.
    expect(run).toBeGreaterThan(60);
    expect(wrong, wrong.join('\n')).toEqual([]);
  });
});
