/**
 * The questions in a terminal: the `Prompts` port through `@clack/prompts`, a cancellation as `CANCELLED`.
 *
 * Key design decision: apart from the questions, whose tests script the answers, so that these prompts have tests of
 * their own, with the keys a person presses. A scripted answer cannot show that a prompt refuses its own default.
 *
 * Invariants, checked by `prompts.test.ts`:
 *     - Enter at every question gives the site `--yes` gives.
 *     - Escape at any of them cancels.
 */
import type { Readable, Writable } from 'node:stream';

import { confirm, isCancel, multiselect, select, text } from '@clack/prompts';

import { CANCELLED, type Choice, type Prompts } from './questions.js';

/**
 * The prompts of a terminal.
 *
 * @param output - Where the questions are printed.
 * @param input - Where the keys are read; default the process's input.
 * @returns The questions, asked with `@clack/prompts`.
 */
export function clackPrompts(output: Writable, input?: Readable): Prompts {
  const streams = input === undefined ? { output } : { input, output };

  // The choices as clack's own options, their values strings; a value answered is found back among the choices.
  const options = (choices: readonly Choice<string>[]): { value: string; label: string; hint?: string }[] =>
    choices.map(({ value, label, hint }) => (hint === undefined ? { value, label } : { value, label, hint }));

  const among = <V extends string>(choices: readonly Choice<V>[], value: unknown): V | typeof CANCELLED =>
    choices.find((choice) => choice.value === value)?.value ?? CANCELLED;

  return {
    text: async ({ message, placeholder, defaultValue, validate }) => {
      const value = await text({
        message,
        ...streams,
        ...(placeholder === undefined ? {} : { placeholder }),
        ...(defaultValue === undefined ? {} : { defaultValue }),
        // Enter alone is the default shown: the library validates what was typed, before it puts the default there.
        ...(validate === undefined
          ? {}
          : {
              validate: (typed: string | undefined) =>
                validate(typed === undefined || typed === '' ? (defaultValue ?? '') : typed),
            }),
      });

      return typeof value === 'string' ? value : CANCELLED;
    },
    select: async ({ message, options: choices, initialValue }) => {
      const value = await select<string>({
        message,
        ...streams,
        options: options(choices),
        ...(initialValue === undefined ? {} : { initialValue }),
      });

      return among(choices, value);
    },
    multiselect: async ({ message, options: choices, initialValues }) => {
      const values = await multiselect<string>({
        message,
        ...streams,
        options: options(choices),
        initialValues: [...initialValues],
        required: false,
      });

      if (isCancel(values)) return CANCELLED;

      return choices.filter((choice) => values.includes(choice.value)).map((choice) => choice.value);
    },
    confirm: async ({ message, initialValue }) => {
      const value = await confirm({ message, initialValue, ...streams });

      return typeof value === 'boolean' ? value : CANCELLED;
    },
  };
}
