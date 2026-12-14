/**
 * The package manager: the one that ran `npm create figatellultimate` (`npm_config_user_agent`), its install, and
 * how to run a script with it, for the next steps.
 *
 * Key design decision: the user's manager, read from the agent string every package manager sets when it runs a
 * package's binary (`pnpm/10.0.0 npm/? node/v24…`), npm when there is none.
 *
 * pnpm's settings are written with the site: it fails an install whose dependencies have build scripts nobody
 * reviewed, so a new site would never install. Only `isolated-vm`, which evaluates the MDX expressions, may run its
 * own; the other ones ship a prebuilt binary. A file for pnpm alone: the other managers read none of it.
 *
 * Invariants, checked by `install.test.ts`:
 *     - The manager read from each agent.
 *     - The run command of each manager.
 */
import { spawn } from 'node:child_process';

/** A package manager a project can be installed with. */
export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

/** The package managers a project can be installed with. */
export const PACKAGE_MANAGERS: readonly PackageManager[] = ['npm', 'pnpm', 'yarn', 'bun'];

/**
 * The package manager that ran the command.
 *
 * @param agent - `npm_config_user_agent`, as the manager set it.
 * @returns Its manager, or `npm`.
 *
 * @example
 * detectPackageManager('pnpm/10.0.0 npm/? node/v24.0.0 darwin arm64'); // 'pnpm'
 */
export function detectPackageManager(agent: string | undefined): PackageManager {
  const name = agent?.split('/')[0];

  return PACKAGE_MANAGERS.find((manager) => manager === name) ?? 'npm';
}

/**
 * Whether a name is a package manager the command installs with.
 *
 * @param name - A name from a flag.
 * @returns Whether it is one.
 */
export function isPackageManager(name: string): name is PackageManager {
  return PACKAGE_MANAGERS.some((manager) => manager === name);
}

/**
 * The command running a `package.json` script with a manager.
 *
 * @param manager - The package manager.
 * @param script - The script's name.
 * @returns The command to type.
 *
 * @example
 * runCommand('npm', 'dev'); // 'npm run dev'
 */
export function runCommand(manager: PackageManager, script: string): string {
  return manager === 'npm' || manager === 'bun' ? `${manager} run ${script}` : `${manager} ${script}`;
}

/** pnpm's settings file, at the root of the site. */
export const PNPM_SETTINGS_FILE = 'pnpm-workspace.yaml';

/** The settings a site needs to install with pnpm; `packages` is required by pnpm 9. */
export const PNPM_SETTINGS = `packages:
  - .

# The dependencies' build scripts: pnpm fails an install while one is not reviewed here.
allowBuilds:
  # Evaluates the MDX expressions in isolation: a native module.
  isolated-vm: true
  # These ship a prebuilt binary, and need no script.
  '@parcel/watcher': false
  '@swc/core': false
  esbuild: false
`;

/** Runs a command in a folder, its output shown to the user; resolves with its exit code. */
export type Runner = (command: string, args: readonly string[], cwd: string) => Promise<number>;

/**
 * Runs a command as a child process sharing the terminal.
 *
 * @param command - The program.
 * @param args - Its arguments.
 * @param cwd - The folder it runs in.
 * @returns Its exit code; 1 when it could not start.
 */
export const runProcess: Runner = (command, args, cwd) =>
  new Promise((resolve) => {
    // A shell on Windows, where the managers are `.cmd` scripts.
    const child = spawn(command, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });

    child.on('error', () => {
      resolve(1);
    });
    child.on('close', (code) => {
      resolve(code ?? 1);
    });
  });
