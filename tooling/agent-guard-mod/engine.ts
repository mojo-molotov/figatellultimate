/**
 * What the `/afk` mod uses of Claude Code, typed: the few calls and events it reads, and no more. Claude Code gives its
 * own types where the mod runs, not to this repository, and a contributor who uses another tool has none.
 *
 * Limitation: written from Claude Code's reference, so a call it changes is seen when the mod runs, not here.
 */

/** The calls a hook of the mod receives first. */
export interface Engine {
  readonly env: { readonly get: (name: string) => Promise<string | undefined> };
  readonly clock: { readonly now: () => Promise<number> };
  readonly session: { readonly root: () => Promise<string> };
  readonly fs: {
    readonly exists: (path: string) => Promise<boolean>;
    readonly read: (path: string) => Promise<string>;
    /** With `ifVersion`, writes only while the file stands at that version, 0 for one that does not exist. */
    readonly write: (
      path: string,
      text: string,
      options?: { readonly ifVersion: number },
    ) => Promise<{ readonly isSet: boolean } | undefined>;
    /** Follows a link, and says where it leads when asked to resolve it. */
    readonly stat: (
      path: string,
      options?: { readonly resolve: boolean },
    ) => Promise<{
      readonly mtimeMs: number;
      /** Of the name itself: a link's is its own. Absent where Claude Code cannot tell. */
      readonly version?: number;
      readonly isLink: boolean;
      readonly realPath?: string;
    }>;
  };
  readonly process: {
    readonly run: (
      argv: readonly string[],
      options: { readonly timeoutMs: number },
    ) => Promise<{ readonly exitCode: number; readonly stdout: string; readonly stderr: string }>;
  };
  readonly ui: {
    readonly status: (text: string | undefined) => void;
    readonly toast: (text: string) => void;
    readonly ask: (
      question: string,
      choices: { readonly options: readonly string[]; readonly header: string },
    ) => Promise<string>;
  };
  readonly prompt: {
    readonly submit: (prompt: { readonly text: string; readonly consent: string }) => Promise<unknown>;
  };
  readonly command: { readonly register: (command: Readonly<Record<string, unknown>>) => Promise<unknown> };
}

/** A command typed or started: its words, and who started it. */
interface Run {
  readonly args: string;
  readonly origin: { readonly kind: string };
}

/** What the command answers: a line for the person, a note for Claude. */
interface Answer {
  readonly text: string;
  readonly context?: readonly string[];
}

/** A message about to reach Claude, with the notes added to it. */
interface Prompt {
  readonly context?: readonly string[];
}

/** A question of Claude's, with its choices. */
export interface Question {
  readonly question: string;
  readonly header?: string;
  readonly options: readonly { readonly label: string; readonly description?: string }[];
}

/** Hands the event to what comes next, and gives its answer. */
type Next<E> = (event: E) => unknown;

/** How a mod adds its hooks. */
export interface On {
  (event: 'session.start', hook: ($: Engine, event: unknown, next: Next<unknown>) => unknown): void;
  (event: 'prompt.submit', hook: ($: Engine, event: Prompt, next: Next<Prompt>) => unknown): void;
  (event: 'command.run', of: { readonly command: string }, hook: ($: Engine, run: Run) => Promise<Answer>): void;
  (
    event: 'tool.call',
    of: { readonly tool: 'ExitPlanMode' },
    hook: ($: Engine, event: unknown, next: Next<unknown>) => unknown,
  ): void;
  (
    event: 'tool.call',
    of: { readonly tool: 'AskUserQuestion' },
    hook: (
      $: Engine,
      event: { readonly questions: readonly Question[] },
      next: Next<{ readonly questions: readonly Question[] }>,
    ) => unknown,
  ): void;
}
