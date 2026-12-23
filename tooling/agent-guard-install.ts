/**
 * Puts the guard (`agent-guard.ts`) on a contributor's machine, for the tools they use:
 *
 *     pnpm guard:agents claude codex           what would change, nothing written
 *     pnpm guard:agents claude codex --write   copies the guard, then adds its hook to each tool's own file
 *     pnpm guard:agents afk on                 refuses instead of asking, until `afk off`
 *
 * Key design decisions:
 *     - Nothing by default: it changes files outside the repository, which a person decides after reading what.
 *     - A copy in `~/.agent-guard/`, so that switching branch never changes the guard. Run it again to update it. Its
 *       types are removed on the way, its comments kept: any Node of the machine runs it, and a person can read it.
 *     - Claude Code also gets `/afk`, so that the user has nothing long to remember. It runs as the user types it, and
 *       is denied to Claude in the settings: its own flag still lets Claude start a command named in a sentence.
 *     - The tool's file is completed, never replaced: its other hooks and settings stay, a copy of it is kept beside,
 *       and one that is not plain JSON is left alone, with the lines to add by hand.
 *
 * Invariants, checked by `__tests__/agent-guard.test.ts`:
 *     - Nothing the user had in the file is lost, and running it twice adds nothing twice.
 *     - A tool whose folder was moved by its own variable (`CODEX_HOME`…) gets the hook where it reads it.
 *     - A command of the user's own named `afk` is never replaced.
 *     - Only a hook counts as the guard being there, never a line of the file that names it.
 */
import { chmodSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

import ts from 'typescript';

import { TOOLS, type Tool } from './agent-guard.ts';

type Json = Readonly<Record<string, unknown>>;

const COPY = 'agent-guard.mjs';

/** What keeps Claude from starting `/afk` itself. */
const DENIED = ['Skill(afk)', 'Skill(afk *)'];

const SWITCH = `node ~/.agent-guard/${COPY} afk`;

/** The skill behind `/afk`: Claude Code runs its line before Claude reads the result. */
const AFK_COMMAND = `---
name: afk
description: Switches the agent guard's AFK mode - /afk on, /afk off, or /afk alone to see its state.
argument-hint: "[on | off]"
disable-model-invocation: true
allowed-tools: Bash(${SWITCH}), Bash(${SWITCH} on), Bash(${SWITCH} off)
---

The user ran this command. Its result:

!\`${SWITCH} $ARGUMENTS\`

Say that state in one line, then go on with the work under way. While it is on, the user is away: ask nothing, and run nothing that makes a hook ask. Never switch it yourself.
`;

const isRecord = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The folder where each tool reads the hooks of its user, the variable that moves it, the file, and the hook to add. */
const HOOKS: Readonly<
  Record<
    Tool,
    {
      readonly folder: string;
      readonly moved?: string;
      readonly file: string;
      readonly event: string;
      readonly hook: (command: string) => Json;
    }
  >
> = {
  claude: {
    folder: '.claude',
    moved: 'CLAUDE_CONFIG_DIR',
    file: 'settings.json',
    event: 'PreToolUse',
    // Every tool that takes a command: `Bash` covers `Monitor` from Claude Code 2.1.314 only.
    hook: (command) => ({ matcher: 'Bash|Monitor|PowerShell', hooks: [{ type: 'command', command, timeout: 10 }] }),
  },
  codex: {
    folder: '.codex',
    moved: 'CODEX_HOME',
    file: 'hooks.json',
    event: 'PreToolUse',
    hook: (command) => ({ matcher: '^Bash$', hooks: [{ type: 'command', command, timeout: 10 }] }),
  },
  gemini: {
    folder: '.gemini',
    file: 'settings.json',
    event: 'BeforeTool',
    // Milliseconds here, seconds elsewhere.
    hook: (command) => ({
      matcher: 'run_shell_command',
      hooks: [{ name: 'agent-guard', type: 'command', command, timeout: 10_000 }],
    }),
  },
  copilot: {
    folder: '.copilot',
    moved: 'COPILOT_HOME',
    file: 'hooks/agent-guard.json',
    event: 'PreToolUse',
    hook: (command) => ({ matcher: 'Bash', hooks: [{ type: 'command', command, timeout: 10 }] }),
  },
};

/** The environment's variables. */
type Variables = Readonly<Record<string, string | undefined>>;

/** What installing the guard for a tool comes to. */
export interface Step {
  /** The tool's file, absolute. */
  readonly file: string;
  /** Its new text; `undefined` when it has the guard already, or cannot be changed safely. */
  readonly text: string | undefined;
  /** What the file holds today; `undefined` without a file. */
  readonly before: string | undefined;
  /** What to tell the user. */
  readonly message: string;
}

/** What a file holds, `undefined` without one: read at once, never looked for first. */
function contentsOf(file: string): string | undefined {
  try {
    return readFileSync(file, 'utf8');
  } catch (error) {
    if (isRecord(error) && error['code'] === 'ENOENT') return undefined;

    throw error;
  }
}

/**
 * What to change in a tool's file for its hook to call the guard.
 *
 * @param tool - The tool.
 * @param home - The user's home folder.
 * @param variables - The environment, where a tool may say that its folder is elsewhere.
 * @returns The file, its new text and what to say; nothing is written.
 *
 * @example
 * stepFor('codex', homedir()).text;
 */
export function stepFor(tool: Tool, home: string, variables: Variables = {}): Step {
  const { folder, moved, file: name, event, hook } = HOOKS[tool];
  const elsewhere = moved === undefined ? undefined : variables[moved];
  const file = join(elsewhere === undefined || elsewhere === '' ? join(home, folder) : elsewhere, name);
  const added = hook(`node "${join(home, '.agent-guard', COPY)}" ${tool}`);
  const byHand = `add this to "hooks", "${event}" yourself: ${JSON.stringify(added)}`;
  const before = contentsOf(file);
  let current: unknown = tool === 'copilot' ? { version: 1 } : {};

  if (before !== undefined) {
    try {
      current = JSON.parse(before);
    } catch {
      return { file, before, text: undefined, message: `is not plain JSON, left alone: ${byHand}` };
    }
  }

  const hooks = isRecord(current) ? (current['hooks'] ?? {}) : undefined;
  const entries = isRecord(hooks) ? (hooks[event] ?? []) : undefined;

  if (!isRecord(current) || !isRecord(hooks) || !Array.isArray(entries))
    return { file, before, text: undefined, message: `has an unexpected shape, left alone: ${byHand}` };

  const others: readonly unknown[] = entries;
  const guarded = JSON.stringify(others).includes(COPY);
  const permissions = current['permissions'] ?? {};
  const deny = isRecord(permissions) ? (permissions['deny'] ?? []) : undefined;

  if (tool === 'claude' && (!isRecord(permissions) || !Array.isArray(deny)))
    return { file, before, text: undefined, message: `has an unexpected shape, left alone: ${byHand}` };

  const denied: readonly unknown[] = Array.isArray(deny) ? deny : [];
  const missing = tool === 'claude' ? DENIED.filter((name) => !denied.includes(name)) : [];

  if (guarded && missing.length === 0) return { file, before, text: undefined, message: 'has the guard already' };

  const next = {
    ...current,
    ...(missing.length > 0 && isRecord(permissions)
      ? { permissions: { ...permissions, deny: [...denied, ...missing] } }
      : {}),
    ...(guarded ? {} : { hooks: { ...hooks, [event]: [...others, added] } }),
  };

  const gains = [
    ...(guarded ? [] : [`one more "${event}" hook`]),
    ...(missing.length > 0 ? ['/afk denied to Claude'] : []),
  ];

  return { file, before, text: `${JSON.stringify(next, null, 2)}\n`, message: `gets ${gains.join(', and ')}` };
}

/**
 * The `/afk` command of Claude Code, beside its settings.
 *
 * @param settings - Claude Code's settings file, as `stepFor` gives it.
 * @returns Its file, its text (`undefined` when it is there, or is the user's own) and what to say.
 *
 * @example
 * afkCommandFor(stepFor('claude', homedir()).file).message;
 */
export function afkCommandFor(settings: string): Omit<Step, 'before'> {
  const file = join(dirname(settings), 'skills', 'afk', 'SKILL.md');
  const before = contentsOf(file);

  if (before === AFK_COMMAND) return { file, text: undefined, message: 'is there already' };

  return before === undefined || before.includes(COPY)
    ? { file, text: AFK_COMMAND, message: 'gives you /afk on and /afk off' }
    : {
        file,
        text: undefined,
        message: `is a command of yours, left alone: type "${SWITCH} on" in a terminal instead`,
      };
}

/**
 * Copies the guard into the home folder and adds its hook to each tool's file.
 *
 * @param tools - The tools.
 * @param home - The user's home folder: a seam for the tests.
 * @param variables - The environment, as `stepFor` reads it.
 * @returns A line per file, for the user.
 *
 * @example
 * install(['claude'], homedir());
 */
export function install(tools: readonly Tool[], home: string, variables: Variables = {}): readonly string[] {
  const guard = join(home, '.agent-guard', COPY);

  mkdirSync(dirname(guard), { recursive: true });
  writeFileSync(
    guard,
    ts.transpileModule(readFileSync(join(import.meta.dirname, 'agent-guard.ts'), 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText,
  );

  return [
    `${guard} written`,
    ...tools.flatMap((tool) => {
      const { file, text, before, message } = stepFor(tool, home, variables);

      if (text !== undefined) {
        mkdirSync(dirname(file), { recursive: true });

        // The user's alone to read: some of these files hold keys.
        if (before !== undefined) {
          const backup = `${file}.before-agent-guard`;

          writeFileSync(backup, before, { mode: 0o600 });
          // `mode` is for a file it creates: one left by an earlier install keeps its own.
          chmodSync(backup, 0o600);
        }

        writeFileSync(file, text);
      }

      if (tool !== 'claude') return [`${file} ${message}`];

      const command = afkCommandFor(file);

      if (command.text !== undefined) {
        mkdirSync(dirname(command.file), { recursive: true });
        writeFileSync(command.file, command.text);
      }

      return [`${file} ${message}`, `${command.file} ${command.message}`];
    }),
  ];
}

/**
 * Switches the guard's AFK mode, for every tool at once.
 *
 * @param on - Whether the user is leaving.
 * @param home - The user's home folder: a seam for the tests.
 *
 * @example
 * setAfk(true, homedir());
 */
export function setAfk(on: boolean, home: string): void {
  const flag = join(home, '.agent-guard', 'afk');

  if (on) {
    mkdirSync(dirname(flag), { recursive: true });
    writeFileSync(flag, '');
  } else {
    rmSync(flag, { force: true });
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const [command, state] = args;
  // Grok reads Claude Code's hooks: a second copy would ask twice.
  const names = args.filter((arg) => arg !== '--write').map((name) => (name === 'grok' ? 'claude' : name));
  const tools = TOOLS.filter((tool) => names.includes(tool));

  if (command === 'afk' && (state === 'on' || state === 'off')) {
    setAfk(state === 'on', homedir());
    process.stdout.write(`AFK mode: ${state}\n`);
  } else if (tools.length === 0 || names.some((name) => !TOOLS.some((tool) => tool === name))) {
    process.stderr.write(
      `Usage: pnpm guard:agents <${[...TOOLS, 'grok'].join(' | ')}>… [--write]\n       pnpm guard:agents afk <on | off>\n`,
    );
    process.exitCode = 2;
  } else if (args.includes('--write')) {
    process.stdout.write(`${install(tools, homedir(), process.env).join('\n')}\n`);

    if (tools.includes('codex')) process.stdout.write('Codex runs it once you have approved it: type /hooks there.\n');
  } else {
    for (const tool of tools) {
      const { file, message } = stepFor(tool, homedir(), process.env);

      process.stdout.write(`${file} ${message}\n`);

      if (tool === 'claude') {
        const command = afkCommandFor(file);

        process.stdout.write(`${command.file} ${command.message}\n`);
      }
    }

    process.stdout.write('Nothing was written. Read tooling/agent-guard.ts, then run it again with --write.\n');
  }
}
