import { join } from 'node:path';

import { ESLint } from 'eslint';
import { parser } from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

import { ownHandlers } from '../own-handlers.ts';

const ROOT = join(import.meta.dirname, '..', '..', '..');

// A real file of a React package, for its types; its text is given.
const FILE = join(ROOT, 'packages', 'ui', 'src', 'accordion.tsx');

const eslint = new ESLint({
  cwd: ROOT,
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['**/*.tsx'],
      languageOptions: { parser, parserOptions: { projectService: true, tsconfigRootDir: ROOT } },
    },
    ownHandlers(['**/*.tsx']),
  ],
});

const reported = async (component: string): Promise<(string | undefined)[]> => {
  const code = `import type { ComponentProps } from 'react';\ndeclare const own: () => void;\n${component}\n`;
  const [result] = await eslint.lintText(code, { filePath: FILE });

  return (result?.messages ?? []).map(({ message }) => /^`(\w+)`/.exec(message)?.[1] ?? message);
};

describe('own handlers', () => {
  it.each([
    ['replaced by the caller’s', '(props: Props) => <button onClick={own} {...props} />', ['onClick']],
    ['hiding the caller’s', '(props: Props) => <button {...props} onClick={own} />', ['onClick']],
    ['a ref', '({ onClick, ...props }: Props) => <button ref={own} {...props}>{String(onClick)}</button>', ['ref']],
    [
      'an optional spread',
      '({ extra }: { readonly extra?: Props }) => <button onClick={own} {...extra} />',
      ['onClick'],
    ],
    [
      'a conditional spread',
      '({ cond, onClick }: { readonly cond: boolean; readonly onClick?: () => void }) => <button onClick={own} {...(cond ? { onClick } : {})} />',
      ['onClick'],
    ],
    ['taken aside', '({ onClick, ...props }: Props) => <button onClick={onClick ?? own} {...props} />', []],
    ['left out of the type', "(props: Omit<Props, 'onClick'>) => <button onClick={own} {...props} />", []],
    ['another attribute', '(props: Props) => <button type="button" aria-label="a" {...props} />', []],
  ])('%s', async (_, component, expected) => {
    expect(await reported(`type Props = ComponentProps<'button'>;\nexport const Part = ${component};`)).toEqual(
      expected,
    );
  });
});
