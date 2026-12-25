/**
 * `/afk` in Claude Code, answered at once, even while Claude works: a mod, which `agent-guard-install.ts` copies to the
 * machine of a contributor who asks for it. Nothing loads it from here.
 *
 *     Enter ──> command.run ──┬─ on, off ───> agent-guard.mjs afk … ──> On. / Off., in a toast
 *                             ├─ consider ──> consider.ts ──> Claude talks over what was stopped
 *                             └─ setup ─────> waiting.ts ──> the file where questions wait
 *
 *     a question of Claude's ──> tool.call ──> is the user away? ─┬─ no ──> asked
 *                                                                └─ yes ─> written in that file, and refused
 *
 * Key design decisions:
 *     - A mod rather than a skill: what a skill's command runs waits until Claude's turn ends, a long time for someone
 *       who is leaving, and Claude can start a skill.
 *     - Only the person's own Enter at this terminal switches the mode: a run started by another mod, a schedule or a
 *       distant client is refused.
 *     - The person is recognized by `agent-guard.ts`, in the system's own window: this module sees a word, never a
 *       password.
 *     - While the mode is on, a question or a plan to approve is refused, since nobody is there to answer: Claude takes
 *       the sound default, and the question waits in the person's own file.
 *     - A switch that cannot be read lets the question through: a silent refusal would be worse than a wait.
 *
 * Invariants, checked by `tooling/__tests__/agent-guard-mod.test.ts`:
 *     - Each word typed reaches the guard, and its answer is shown at once.
 *     - Nobody but the person at this terminal reaches the guard.
 *     - A question asked while the person is away is never lost.
 *
 * Limitations: a skill of the user's named `afk` holds the name, and this command is then refused. What another
 * session switched shows at the next start only.
 */
import { considerPrompt } from './consider.ts';
import type { Engine, On } from './engine.ts';
import { left, planEntry, questionEntry, refusedSince, setUp, waitingFile, write } from './waiting.ts';

/** Under the prompt while the mode is on, after the `afk:` that Claude Code writes. */
const REMINDER = "ON, type /afk off when you're back";

const AWAY =
  'AFK mode is on: the user is away. Ask nothing, run nothing that makes a hook ask, and go on with the work.';

/** Of the setup's own question, which the mode lets through: the user has just typed the command. */
const SETUP = 'AFK file';

const BACK =
  'AFK mode is off: the user is back. Say in a few words what still waits for them, and remove from the file what they settle.';

const NOBODY =
  'The user is away (AFK mode): nobody will answer. Take the sound default and say so, leave what is theirs alone to decide, and go on with something else.';

/** The local date and time, to the minute. */
const now = (time: number): string => {
  const date = new Date(time);
  const two = (value: number): string => String(value).padStart(2, '0');
  const day = [String(date.getFullYear()), two(date.getMonth() + 1), two(date.getDate())].join('-');

  return `${day} ${two(date.getHours())}:${two(date.getMinutes())}`;
};

/** What Claude is told of the file; nothing when it cannot be found, which stops nothing else. */
const placeOf = async ($: Engine): Promise<string> =>
  waitingFile($).then(
    ({ path }) => ` What waits for the user goes in ${path}, under "Waiting for the user".`,
    () => '',
  );

const homeOf = async ($: Engine): Promise<string> =>
  (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE')) ?? '';

/** Runs the switch, and shows or removes the reminder. */
async function ask($: Engine, wanted: 'on' | 'off' | 'status') {
  // Longer than the system's window stays open.
  const { stdout, stderr } = await $.process.run(
    ['node', `${await homeOf($)}/.agent-guard/agent-guard.mjs`, 'afk', ...(wanted === 'status' ? [] : [wanted])],
    { timeoutMs: 100_000 },
  );

  const said = stdout.trim();

  // `On.`, `Already on.` or `Still on: …`: whatever was asked, the mode is on.
  const isOn = /^(?:\w+ )?on\b/i.test(said);

  if (said !== '') $.ui.status(isOn ? REMINDER : undefined);

  return { said, isOn, stderr: stderr.trim() };
}

/** While the setup asks its own question. */
let isSettingUp = false;

const refuse = async ($: Engine, entriesAt: (when: string) => readonly string[]) => {
  try {
    const { path } = await write($, entriesAt(now(await $.clock.now())));

    return { deny: `${NOBODY} It is written in ${path}: add there the default you took.` };
  } catch {
    return { deny: `${NOBODY} It could not be written in the user's file: say it again when they are back.` };
  }
};

const isAwayNow = ($: Engine) =>
  ask($, 'status').then(
    ({ isOn }) => isOn,
    () => false,
  );

const chooseFile = async ($: Engine, typed: string) => {
  isSettingUp = true;

  try {
    return await setUp($, typed, (question, options) => $.ui.ask(question, { options, header: SETUP }));
  } catch {
    return 'Not changed.';
  } finally {
    isSettingUp = false;
  }
};

/** What the file adds to the answer: its name the first time, and what waits in it once the user is back. */
const aboutFile = async ($: Engine, isBack: boolean, since: number | undefined) => {
  try {
    const file = isBack && since !== undefined ? await write($, await refusedSince($, since)) : await waitingFile($);
    const count = isBack ? await left($, file) : 0;

    return [
      ...(count > 0 ? [`${String(count)} waiting in ${file.name}: type /afk consider.`] : []),
      ...(file.isNew ? [`Questions wait in ${file.name}, /afk setup to change.`] : []),
    ];
  } catch {
    return [];
  }
};

/**
 * The mod's entry, called by Claude Code when it loads it.
 *
 * @param on - Adds a hook to an event.
 *
 * @example
 * register(on);
 */
export function register(on: On): void {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'afk',
      description:
        'AFK mode, on or off. Alone, says which. Consider: talks over what was stopped, then what waits for you. Setup: where questions wait.',
      argumentHint: '[on | off | consider | setup]',
      immediate: true,
      isTerminalOnly: true,
    });

    // What another session switched shows here at the next start only.
    void ask($, 'status').catch(() => undefined);

    return next(e);
  });

  // A new session was told nothing yet; one where the mode was switched has read it in the answer.
  let isTold = false;

  on('prompt.submit', async ($, e, next) => {
    if (isTold) return next(e);

    isTold = true;

    return next((await isAwayNow($)) ? { ...e, context: [...(e.context ?? []), AWAY + (await placeOf($))] } : e);
  });

  // Asked each time: another session may have switched it. A switch that cannot be read lets the question through.
  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    if (isSettingUp && e.questions[0]?.header === SETUP) return next(e);

    return (await isAwayNow($))
      ? refuse($, (when) => e.questions.map((question) => questionEntry(question, when)))
      : next(e);
  });

  on('tool.call', { tool: 'ExitPlanMode' }, async ($, e, next) =>
    (await isAwayNow($)) ? refuse($, (when) => [planEntry(when)]) : next(e),
  );

  on('command.run', { command: 'afk' }, async ($, e) => {
    const wanted = e.args.trim();
    const file = /^setup(?:\s+(.*))?$/.exec(wanted);
    const considered = /^consider(?:\s+(.*))?$/s.exec(wanted);

    if (file === null && considered === null && wanted !== '' && wanted !== 'on' && wanted !== 'off')
      return { text: '/afk, /afk on, /afk off, /afk consider or /afk setup.' };

    if (e.origin.kind !== 'composer') return { text: 'Only you can type this, in this terminal.' };

    if (considered !== null) {
      const path = await waitingFile($).then(
        (file) => file.path,
        () => undefined,
      );

      const text = considerPrompt((considered[1] ?? '').trim(), path);

      try {
        // Resolves once queued: the turn starts when the present one is over.
        await $.prompt.submit({ text, consent: 'Typed /afk consider' });

        return { text: 'Claude explains.' };
      } catch {
        // No turn can start from here: Claude reads it with the next message, whatever it says.
        return { text: 'Now write "explain" to Claude.', context: [text] };
      }
    }

    if (file !== null) {
      const said = await chooseFile($, (file[1] ?? '').trim());

      $.ui.toast(`AFK: ${said}`);

      return { text: said };
    }

    try {
      const flag = `${await homeOf($)}/.agent-guard/afk`;

      const startedAt = () =>
        $.fs.stat(flag).then(
          ({ mtimeMs }) => mtimeMs,
          () => undefined,
        );

      // Read before the switch, which removes it. A file that disappeared is put back once the guard is asked.
      const since = wanted === 'off' ? ((await startedAt()) ?? (await ask($, 'status').then(startedAt))) : undefined;

      const { said, isOn, stderr } = await ask($, wanted === 'on' || wanted === 'off' ? wanted : 'status');

      isTold = true;

      if (said === '') {
        $.ui.toast('AFK: no answer');

        return { text: `Not switched: ${stderr || 'no answer'}` };
      }

      const text = [said, ...(await aboutFile($, wanted === 'off' && !isOn, since))].join(' ');

      $.ui.toast(`AFK: ${text}`);

      return { text, context: [(isOn ? AWAY : BACK) + (await placeOf($))] };
    } catch (error) {
      $.ui.toast('AFK: not switched');

      return { text: `Not switched: ${String(error)}` };
    }
  });
}
