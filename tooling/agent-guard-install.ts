/**
 * Puts the guard (`agent-guard.ts`) on a contributor's machine, for the tools they use:
 *
 *     pnpm guard:agents claude codex           what would change, nothing written
 *     pnpm guard:agents claude codex --write   copies the guard, then adds its hook to each tool's own file
 *     pnpm guard:agents afk on|off|status      switches or reports AFK mode (`On.` / `Off.`)
 *
 * Key design decisions:
 *     - Nothing by default: it changes files outside the repository, which a person decides after reading what.
 *     - A copy in `~/.agent-guard/`, so that switching branch never changes the guard. Run it again to update it. Its
 *       types are removed on the way, its comments kept: any Node of the machine runs it, and a person can read it.
 *     - Claude Code also gets `/afk` (`agent-guard-mod/`), so that the user has nothing long to remember. It is
 *       written beside the guard, and loaded once they typed the line that adds it: Claude Code asks them, not us.
 *     - The tool's file is completed, never replaced: its other hooks and settings stay, a copy of it is kept beside,
 *       and one that is not plain JSON is left alone, with the lines to add by hand.
 *
 * Invariants, checked by `__tests__/agent-guard.test.ts`:
 *     - Nothing the user had in the file is lost, and running it twice adds nothing twice.
 *     - A tool whose folder was moved by its own variable (`CODEX_HOME`…) gets the hook where it reads it.
 *     - A command of the user's own named `afk` is never replaced, and is said to hold the name.
 *     - Only a hook counts as the guard being there, never a line of the file that names it.
 */
import { chmodSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

import ts from 'typescript';

import { switchAfk, TOOLS, type Tool } from './agent-guard.ts';

type Json = Readonly<Record<string, unknown>>;

const COPY = 'agent-guard.mjs';

/**
 * The mod behind `/afk`, by path in its folder: the shape Claude Code installs from. Its version goes up with each
 * change of the mod: Claude Code keeps its own copy of each version, and goes on loading the one it has.
 */
const MOD: Readonly<Record<string, string>> = {
  '.claude-plugin/plugin.json': `${JSON.stringify({
    name: 'afk',
    version: '1.0.0',
    description:
      'AFK mode of the agent guard, switched at once, even while Claude works, and what waits for your return',
    icon: './.claude-plugin/icon.png',
  })}\n`,
  '.claude-plugin/marketplace.json': `${JSON.stringify({
    name: 'agent-guard',
    owner: { name: 'figatellultimate' },
    plugins: [{ name: 'afk', source: './' }],
  })}\n`,
  'hooks/hooks.json': `${JSON.stringify({ modules: ['./register.ts'] })}\n`,
};

/** Its modules, copied as they are, and its icon, by path in its folder. */
const MODULES: Readonly<Record<string, string>> = {
  'hooks/register.ts': 'register.ts',
  'hooks/consider.ts': 'consider.ts',
  'hooks/waiting.ts': 'waiting.ts',
  'hooks/engine.ts': 'engine.ts',
  '.claude-plugin/icon.png': 'icon.png',
};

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
      readonly events: readonly string[];
      readonly hook: (command: string) => Json;
    }
  >
> = {
  claude: {
    folder: '.claude',
    moved: 'CLAUDE_CONFIG_DIR',
    file: 'settings.json',
    // The second one, for the commands that a skill runs while it loads, is known from Claude Code 2.1.332.
    events: ['PreToolUse', 'PreSkillShellCommand'],
    // Every tool that takes a command: `Bash` covers `Monitor` from Claude Code 2.1.314 only.
    // A guard that fails must stop the command, which Claude Code would run otherwise.
    hook: (command) => ({
      matcher: 'Bash|Monitor|PowerShell',
      hooks: [{ type: 'command', command, timeout: 10, onFailure: 'block' }],
    }),
  },
  codex: {
    folder: '.codex',
    moved: 'CODEX_HOME',
    file: 'hooks.json',
    events: ['PreToolUse'],
    hook: (command) => ({ matcher: '^Bash$', hooks: [{ type: 'command', command, timeout: 10 }] }),
  },
  gemini: {
    folder: '.gemini',
    file: 'settings.json',
    events: ['BeforeTool'],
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
    events: ['PreToolUse'],
    hook: (command) => ({ matcher: 'Bash', hooks: [{ type: 'command', command, timeout: 10 }] }),
  },
  agy: {
    folder: join('.gemini', 'antigravity'),
    moved: 'ANTIGRAVITY_HOME',
    file: 'hooks.json',
    events: ['PreToolUse'],
    hook: (command) => ({ matcher: 'run_command', hooks: [{ type: 'command', command, timeout: 10 }] }),
  },
};

/** A hook's entry without the guard; nothing when it held the guard alone. */
function withoutGuard(entry: unknown): readonly unknown[] {
  if (!JSON.stringify(entry).includes(COPY)) return [entry];

  const hooks: unknown = isRecord(entry) ? entry['hooks'] : undefined;
  const others = Array.isArray(hooks) ? hooks.filter((hook) => !JSON.stringify(hook).includes(COPY)) : [];

  return isRecord(entry) && others.length > 0 ? [{ ...entry, hooks: others }] : [];
}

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
  const { folder, moved, file: name, events, hook } = HOOKS[tool];
  const elsewhere = moved === undefined ? undefined : variables[moved];
  const file = join(elsewhere === undefined || elsewhere === '' ? join(home, folder) : elsewhere, name);
  const added = hook(`node "${join(home, '.agent-guard', COPY)}" ${tool}`);
  const byHand = `add this to "hooks", ${events.map((event) => `"${event}"`).join(' and ')} yourself: ${JSON.stringify(added)}`;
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

  if (!isRecord(current) || !isRecord(hooks) || events.some((event) => !Array.isArray(hooks[event] ?? [])))
    return { file, before, text: undefined, message: `has an unexpected shape, left alone: ${byHand}` };

  const heldBy = (event: string): readonly unknown[] => {
    const held = hooks[event];

    return Array.isArray(held) ? held : [];
  };

  // As this version writes it: one left by an older version misses what was added since.
  const missing = events.filter(
    (event) => !heldBy(event).some((held) => JSON.stringify(held) === JSON.stringify(added)),
  );

  if (missing.length === 0) return { file, before, text: undefined, message: 'has the guard already' };

  const completed = missing.map((event) => [event, [...heldBy(event).flatMap(withoutGuard), added]] as const);

  const next = { ...current, hooks: { ...hooks, ...Object.fromEntries(completed) } };

  return {
    file,
    before,
    text: `${JSON.stringify(next, null, 2)}\n`,
    message: `gets the guard in ${missing.map((event) => `"${event}"`).join(' and ')}`,
  };
}

/**
 * What is left for the user to type in Claude Code to have `/afk`.
 *
 * @param settings - Claude Code's settings file, as `stepFor` gives it.
 * @param home - The user's home folder.
 * @returns The line for the user.
 *
 * @example
 * afkStepFor(stepFor('claude', homedir()).file, homedir());
 */
export function afkStepFor(settings: string, home: string): string {
  const own = join(dirname(settings), 'skills', 'afk', 'SKILL.md');

  return contentsOf(own) === undefined
    ? `For /afk, type in Claude Code: /plugin install afk --marketplace ${join(home, '.agent-guard', 'claude')}`
    : `${own} is a command of yours named afk, left alone: rename it to have the guard's.`;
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

      const mod = join(dirname(guard), 'claude');

      for (const [name, contents] of Object.entries(MOD)) {
        mkdirSync(dirname(join(mod, name)), { recursive: true });
        writeFileSync(join(mod, name), contents);
      }

      for (const [name, source] of Object.entries(MODULES))
        copyFileSync(join(import.meta.dirname, 'agent-guard-mod', source), join(mod, name));

      return [`${file} ${message}`, afkStepFor(file, home)];
    }),
  ];
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const [command, state] = args;

  // Grok and Cursor read Claude Code's hooks: a second copy would ask twice.
  const names = args
    .filter((arg) => arg !== '--write')
    .map((name) => (name === 'grok' || name === 'cursor' ? 'claude' : name));

  const tools = TOOLS.filter((tool) => names.includes(tool));

  if (command === 'afk' && (state === 'on' || state === 'off' || state === 'status')) {
    process.stdout.write(
      `${switchAfk(state === 'status' ? undefined : state, join(homedir(), '.agent-guard', 'afk'))}\n`,
    );
  } else if (tools.length === 0 || names.some((name) => !TOOLS.some((tool) => tool === name))) {
    process.stderr.write(
      `Usage: pnpm guard:agents <${[...TOOLS, 'grok', 'cursor'].join(' | ')}>… [--write]\n       pnpm guard:agents afk <on | off | status>\n`,
    );
    process.exitCode = 2;
  } else if (args.includes('--write')) {
    process.stdout.write(`${install(tools, homedir(), process.env).join('\n')}\n`);

    if (tools.includes('codex')) process.stdout.write('Codex runs it once you have approved it: type /hooks there.\n');
  } else {
    for (const tool of tools) {
      const { file, message } = stepFor(tool, homedir(), process.env);

      process.stdout.write(`${file} ${message}\n`);

      if (tool === 'claude')
        process.stdout.write(`${join(homedir(), '.agent-guard', 'claude')} gets the /afk command, to add yourself\n`);
    }

    process.stdout.write(
      [
        '',
        `┌─ \u2139\uFE0F  READ IT FIRST ${'─'.repeat(46)}`,
        '│ cat tooling/agent-guard*.ts tooling/agent-guard-mod/*.ts',
        '│ Too long, or unclear? Ask your agent to review it with you.',
        `└${'─'.repeat(66)}`,
        '',
        'Nothing was written. Once you have read it, run it again with --write.\n',
      ].join('\n'),
    );
  }
}
