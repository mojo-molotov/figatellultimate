import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Paths resolve from the generated Content Collections directory. Only trusted app code declares imports.
const imports = {
  Faq: '../components/content/faq',
  FaqItem: '../components/content/faq',
} as const;

const directory = '.content-collections';
const clientFile = 'mdx-client-components.tsx';
const registryFile = 'mdx-components.ts';

async function writeIfChanged(name: string, text: string): Promise<void> {
  const file = join(directory, name);

  if ((await readFile(file, 'utf8').catch(() => undefined)) === text) return;

  const temporary = `${file}.${randomUUID()}.tmp`;

  try {
    await writeFile(temporary, text, { flag: 'wx' });
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}

/** Writes the client's literal dynamic imports and a server registry of their component references. */
export async function generateMdxComponents(): Promise<void> {
  const entries = Object.entries(imports);
  const names = Object.keys(imports).join(', ');

  await mkdir(directory, { recursive: true });
  await writeIfChanged(
    clientFile,
    [
      "'use client';",
      "import dynamic from 'next/dynamic';",
      ...entries.map(
        ([name, source]) =>
          `export const ${name} = dynamic(() => import(${JSON.stringify(source)}).then((module) => module.${name}));`,
      ),
      '',
    ].join('\n'),
  );
  await writeIfChanged(
    registryFile,
    [`import { ${names} } from './mdx-client-components';`, `export const lazyMdxComponents = { ${names} };`, ''].join(
      '\n',
    ),
  );
}
