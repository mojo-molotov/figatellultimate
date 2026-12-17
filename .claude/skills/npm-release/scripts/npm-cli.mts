/**
 * The Node.js entry points of npm and npx, located on PATH for release verification without a command shell.
 *
 * Key design decisions:
 *     - POSIX installations link the command directly to its JavaScript entry; Windows keeps the npm package beside the
 *       `.cmd` launcher. Resolving both forms lets `process.execPath` run them with separate, unconcatenated arguments.
 *
 * Invariants, checked by `../../../../tooling/__tests__/github-actions.test.ts`:
 *     - Both resolved entry points exist on every CI platform, Windows included.
 */
import { existsSync, realpathSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import process from 'node:process';

const entryOf = (command: 'npm' | 'npx'): string => {
  const executable = process.platform === 'win32' ? `${command}.cmd` : command;

  for (const directory of (process.env['PATH'] ?? '').split(delimiter)) {
    const launcher = join(directory, executable);

    if (!existsSync(launcher)) continue;

    const entry =
      process.platform === 'win32'
        ? join(directory, 'node_modules', 'npm', 'bin', `${command}-cli.js`)
        : realpathSync(launcher);

    if (existsSync(entry)) return entry;
  }

  throw new Error(`Could not locate the ${command} Node.js entry point on PATH`);
};

/** The npm CLI, run with `process.execPath` rather than through a shell. */
export const NPM_CLI = entryOf('npm');

/** The npx CLI, run with `process.execPath` rather than through a shell. */
export const NPX_CLI = entryOf('npx');
