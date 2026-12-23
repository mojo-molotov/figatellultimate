/**
 * `/afk`, `/afk on` and `/afk off` in Claude Code, answered at once, even while Claude works: a mod, which
 * `agent-guard-install.ts` copies to the machine of a contributor who asks for it. Nothing loads it from here.
 *
 *     Enter ──> command.run ──> agent-guard.mjs afk … ──> On. / Off. ──> a toast, a reminder, a note for Claude
 *
 * Key design decisions:
 *     - A mod rather than a skill: what a skill's command runs waits until Claude's turn ends, a long time for someone
 *       who is leaving, and Claude can start a skill.
 *     - Only the person's own Enter at this terminal switches the mode: a run started by another mod, a schedule or a
 *       distant client is refused.
 *     - The person is recognized by `agent-guard.ts`, in the system's own window: this module sees a word, never a
 *       password.
 *     - Its types are its own, the few it reads: Claude Code gives them where it runs, not to this repository.
 *
 * Invariants, checked by `__tests__/agent-guard.test.ts`:
 *     - Each word typed reaches the guard, and its answer is shown at once.
 *     - Nobody but the person at this terminal reaches the guard.
 *
 * Limitations: a skill of the user's named `afk` holds the name, and this command is then refused. What another
 * session switched shows at the next start only.
 */

/** What the mod uses of Claude Code. */
export interface Engine {
  readonly env: { readonly get: (name: string) => Promise<string | undefined> };
  readonly process: {
    readonly run: (
      argv: readonly string[],
      options: { readonly timeoutMs: number },
    ) => Promise<{ readonly stdout: string; readonly stderr: string }>;
  };
  readonly ui: { readonly status: (text: string | undefined) => void; readonly toast: (text: string) => void };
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

/** How a mod adds its hooks. */
export interface On {
  (event: 'session.start', hook: ($: Engine, event: unknown, next: (event: unknown) => unknown) => unknown): void;
  (event: 'command.run', of: { readonly command: string }, hook: ($: Engine, run: Run) => Promise<Answer>): void;
}

/** Under the prompt while the mode is on, after the `afk:` that Claude Code writes. */
const REMINDER = "ON, type /afk off when you're back";

/** Asks the guard, and shows or removes the reminder. */
async function ask(
  $: Engine,
  words: readonly string[],
): Promise<{ readonly said: string; readonly isOn: boolean; readonly why: string }> {
  const home = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE')) ?? '';

  // Longer than the system's window stays open.
  const { stdout, stderr } = await $.process.run(['node', `${home}/.agent-guard/agent-guard.mjs`, 'afk', ...words], {
    timeoutMs: 100_000,
  });

  const said = stdout.trim();
  // `On.`, `Already on.` or `Still on: …`: whatever was asked, the mode is on.
  const isOn = /^(?:\w+ )?on\b/i.test(said);

  if (said !== '') $.ui.status(isOn ? REMINDER : undefined);

  return { said, isOn, why: stderr.trim() };
}

/**
 * The mod's entry, called by Claude Code when it loads it.
 *
 * @param on - Adds a hook to an event.
 *
 * @example
 * register(on);
 */
export function register(on: On): void {
  on('session.start', async ($, event, next) => {
    await $.command.register({
      name: 'afk',
      description: 'AFK mode, on or off. Alone, says which.',
      argumentHint: '[on | off]',
      immediate: true,
      isTerminalOnly: true,
    });

    // The reminder of a mode left on; the session does not wait for it.
    void ask($, []).catch(() => undefined);

    return next(event);
  });

  on('command.run', { command: 'afk' }, async ($, { args, origin }) => {
    const wanted = args.trim();

    if (!['', 'on', 'off'].includes(wanted)) return { text: '/afk, /afk on or /afk off.' };

    if (origin.kind !== 'composer') return { text: 'Only you can type this, in this terminal.' };

    try {
      const { said, isOn, why } = await ask($, wanted === '' ? [] : [wanted]);

      $.ui.toast(`AFK: ${said || 'no answer'}`);

      if (said === '') return { text: `Not switched: ${why || 'no answer'}` };

      return {
        text: said,
        context: [
          isOn
            ? 'AFK mode is on: the user is away. Ask nothing, run nothing that makes a hook ask, and go on with the work.'
            : 'AFK mode is off.',
        ],
      };
    } catch (error) {
      $.ui.toast('AFK: not switched');

      return { text: `Not switched: ${String(error)}` };
    }
  });
}
