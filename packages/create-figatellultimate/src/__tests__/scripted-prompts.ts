import { CANCELLED, type Prompts } from '../questions.js';

/** An answer to a question, `CANCELLED` to cancel it. */
export type Answer = string | boolean | readonly string[] | typeof CANCELLED;

/**
 * Prompts answering from a script, in order, and recording each question asked; a question beyond the script fails
 * the test, so a flag never asked again is checked by the questions asked.
 */
export function scriptedPrompts(answers: readonly Answer[]): Prompts & { readonly asked: string[] } {
  const asked: string[] = [];
  const queue = [...answers];

  const next = (message: string): Answer => {
    asked.push(message);

    const answer = queue.shift();

    if (answer === undefined) throw new Error(`Unexpected question: ${message}`);

    return answer;
  };

  return {
    asked,
    text: ({ message }) => {
      const answer = next(message);

      return Promise.resolve(typeof answer === 'string' || answer === CANCELLED ? answer : CANCELLED);
    },
    select: ({ message, options }) => {
      const answer = next(message);

      return Promise.resolve(options.find((option) => option.value === answer)?.value ?? CANCELLED);
    },
    multiselect: ({ message, options }) => {
      const answer = next(message);

      return Promise.resolve(
        Array.isArray(answer)
          ? options.filter((option) => answer.includes(option.value)).map(({ value }) => value)
          : CANCELLED,
      );
    },
    confirm: ({ message }) => {
      const answer = next(message);

      return Promise.resolve(typeof answer === 'boolean' ? answer : CANCELLED);
    },
  };
}
