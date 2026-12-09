/** The Next.js client wrappers and server registry for the app's custom MDX components. */
import { posix } from 'node:path';

import type { MdxOptions } from '@figatellultimate/core';
import { VariableDeclarationKind, type Project } from 'ts-morph';

import { compareText, literal } from '../model.js';
import { render, type GeneratedFile } from '../render.js';

/**
 * Generates literal dynamic imports in a client module and collects their references in a server module.
 * @param project - The in-memory ts-morph project.
 * @param options - The MDX client components and their runtime.
 * @param output - The output directory relative to the project config.
 * @returns The client module and typed registry in the MDX output directory.
 */
export function mdxFiles(project: Project, options: MdxOptions, output: string): GeneratedFile[] {
  const components = Object.entries(options.clientComponents)
    .sort(([left], [right]) => compareText(left, right))
    .map(([name, component], index) => {
      const {
        from,
        export: exportedName = name,
        ssr = true,
      } = typeof component === 'string' ? { from: component } : component;

      const module = from.startsWith('./') ? posix.relative(`/${output}/mdx`, `/${from}`) : from;
      const specifier = literal(from.startsWith('./') && !module.startsWith('../') ? `./${module}` : module);

      return { name: literal(name), binding: `Client${String(index)}`, specifier, key: literal(exportedName), ssr };
    });

  const client =
    components.length === 0
      ? []
      : render(
          project,
          'mdx/client.ts',
          'data',
          (file) => {
            file.addImportDeclaration({ defaultImport: 'dynamic', moduleSpecifier: 'next/dynamic' });
            file.addVariableStatement({
              declarationKind: VariableDeclarationKind.Const,
              isExported: true,
              declarations: components.map(({ binding, specifier, key, ssr }) => ({
                name: binding,
                initializer: `dynamic(() => import(${specifier}).then((module) => module[${key}])${ssr ? '' : ', { ssr: false }'})`,
              })),
            });
          },
          'use client',
        );

  return [
    ...client,
    ...render(project, 'mdx/index.ts', 'module', (file) => {
      if (components.length > 0) {
        file.addImportDeclaration({
          isTypeOnly: true,
          namedImports: ['ComponentProps', 'ComponentType'],
          moduleSpecifier: 'react',
        });
        file.addImportDeclaration({
          namedImports: components.map(({ binding }) => binding),
          moduleSpecifier: './client.js',
        });
      }

      file.addVariableStatement({
        declarationKind: VariableDeclarationKind.Const,
        isExported: true,
        declarations: [
          {
            name: 'lazyMdxComponents',
            type: `{ ${components
              .map(
                ({ name, specifier, key }) =>
                  `readonly ${name}: ComponentType<ComponentProps<typeof import(${specifier})[${key}]>>;`,
              )
              .join(' ')} }`,
            initializer: `{ ${components.map(({ name, binding }) => `[${name}]: ${binding}`).join(', ')} }`,
          },
        ],
      });
    }),
  ];
}
