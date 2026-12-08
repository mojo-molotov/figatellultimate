/**
 * What the command prints: `@clack/prompts` in a terminal, plain lines elsewhere (CI, pipes, tests).
 */
import type { Writable } from 'node:stream';

import { intro, log, note, outro } from '@clack/prompts';

/** Where the command prints. */
export interface Output {
  intro(title: string): void;
  info(message: string): void;
  error(message: string): void;
  /** A titled block of lines (the next steps, a conflict's code). */
  block(title: string, lines: readonly string[]): void;
  outro(message: string): void;
}

/**
 * The terminal's output, through `@clack/prompts`.
 *
 * @param output - The stream to print to.
 * @returns The output.
 */
export function fancyOutput(output: Writable): Output {
  return {
    intro: (title) => {
      intro(title, { output });
    },
    info: (message) => {
      log.info(message, { output });
    },
    error: (message) => {
      log.error(message, { output });
    },
    block: (title, lines) => {
      note(lines.join('\n'), title, { output });
    },
    outro: (message) => {
      outro(message, { output });
    },
  };
}

/**
 * Plain lines, for anything but a terminal.
 *
 * @param output - The stream to print to.
 * @returns The output.
 */
export function plainOutput(output: Writable): Output {
  const line = (text: string): void => {
    output.write(`${text}\n`);
  };

  return {
    intro: line,
    info: line,
    error: (message) => {
      line(`Error: ${message}`);
    },
    block: (title, lines) => {
      line(`${title}:`);
      lines.forEach((text) => {
        line(`  ${text}`);
      });
    },
    outro: line,
  };
}
