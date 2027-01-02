/**
 * What the commands print with, in three forms: `@clack/prompts` in a terminal, plain lines elsewhere, and one JSON
 * document for a program (`--json`); colors through `util.styleText`, which honors `NO_COLOR`.
 *
 * Key design decisions:
 *     - JSON is one more output, never a path of its own in the commands: a problem is given once, its lines and its
 *       data together, and each output keeps what it shows.
 *     - One document at the end rather than a line per event: a program parses the whole output, and only the commands
 *       that end on a result have it.
 */
import type { Writable } from 'node:stream';
import { styleText } from 'node:util';

import { intro, log, note, outro, spinner } from '@clack/prompts';
import { diagnosticDocUrl } from '@figatellultimate/core';

import { PLAIN, type Problem, type Styler } from './report.js';

/** A title and its lines. */
interface Block {
  readonly title: string;
  readonly lines: readonly string[];
}

/** What the commands print with: the styled terminal UI, or plain lines. */
export interface Ui {
  readonly style: Styler;
  intro(title: string): void;
  /** A phase: a spinner in a terminal, a line in plain output. */
  phase(message: string): { done(message: string): void; failed(message: string): void; cancel(): void };
  block(title: string, lines: readonly string[]): void;
  /** Problems found in the content, already laid out as lines; a program gets them as data. */
  problems(title: string, lines: readonly string[], found: readonly Problem[]): void;
  /** What stops the command itself (its usage, its configuration, a failure): a message and how to fix it. */
  problem(found: Omit<Problem, 'severity'>): void;
  /** What the command was asked for, when it is data. */
  result(value: Readonly<Record<string, unknown>>, blocks: readonly Block[]): void;
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
  outro(message: string): void;
}

/** The text outputs' own part: `text` gives the rest from it. */
type TextUi = Omit<Ui, 'problems' | 'problem' | 'result'>;

/** The text of problems and results, the same lines in a terminal and elsewhere. */
const text = (ui: TextUi): Ui => ({
  ...ui,
  problems: (title, lines) => {
    ui.block(title, lines);
  },
  problem: ({ code, message, hint, docsUrl }) => {
    const url = docsUrl ?? diagnosticDocUrl(code);

    ui.error(message);

    if (hint !== undefined) ui.info(`${ui.style.cyan('→')} ${hint}`);

    ui.info(ui.style.dim(`[${code}] ${url}`));
  },
  result: (_value, blocks) => {
    for (const { title, lines } of blocks) ui.block(title, lines);
  },
});

const COLORS: Styler = {
  bold: (t) => styleText('bold', t),
  dim: (t) => styleText('dim', t),
  red: (t) => styleText('red', t),
  yellow: (t) => styleText('yellow', t),
  cyan: (t) => styleText('cyan', t),
  green: (t) => styleText('green', t),
};

/**
 * `@clack/prompts` in a terminal: intro, spinners, notes, outro.
 *
 * @param output - Where to print.
 * @returns A UI with an intro, spinners, notes and an outro.
 */
export function createFancyUi(output: Writable): Ui {
  return text({
    style: COLORS,
    intro: (title) => {
      intro(styleText(['bgCyan', 'black'], ` ${title} `), { output });
    },
    phase: (message) => {
      const s = spinner({ output });

      s.start(message);

      return {
        done: (m) => {
          s.stop(m);
        },
        failed: (m) => {
          s.error(m);
        },
        cancel: () => {
          s.stop();
        },
      };
    },
    block: (title, lines) => {
      note(lines.join('\n'), title, { output, format: (line) => line });
    },
    info: (message) => {
      log.info(message, { output });
    },
    warn: (message) => {
      log.warn(message, { output });
    },
    error: (message) => {
      log.error(message, { output });
    },
    outro: (message) => {
      outro(message, { output });
    },
  });
}

/**
 * Plain lines without colors or animations: CI, pipes, `NO_COLOR`, tests.
 *
 * @param output - Where to print.
 * @returns A UI of plain lines.
 */
export function createPlainUi(output: Writable): Ui {
  const write = (line: string): void => {
    output.write(`${line}\n`);
  };

  return text({
    style: PLAIN,
    intro: (title) => {
      write(title);
    },
    phase: () => ({
      done: (m) => {
        write(`✓ ${m}`);
      },
      failed: (m) => {
        write(`✖ ${m}`);
      },
      cancel: () => undefined,
    }),
    block: (title, lines) => {
      write('');
      write(title);

      for (const line of lines) write(`  ${line}`);

      write('');
    },
    info: (m) => {
      write(m);
    },
    warn: (m) => {
      write(`▲ ${m}`);
    },
    error: (m) => {
      write(`✖ ${m}`);
    },
    outro: (m) => {
      write(m);
    },
  });
}

/** The document `--json` prints. */
export interface JsonReport {
  /** The command run; `null` when the arguments name none. */
  readonly command: string | null;
  readonly ok: boolean;
  /** The process's exit code. */
  readonly exitCode: number;
  readonly problems: readonly Problem[];
  /** What the command says besides, e.g. a check it skipped and why. */
  readonly notes: readonly string[];
  /** What the command found or did; `null` when it stopped before. */
  readonly result: Readonly<Record<string, unknown>> | null;
}

/**
 * One JSON document for a program, once the command has ended: no line before it nor after it.
 *
 * @returns The UI the command prints with, and the document, to ask for at its end.
 *
 * @example
 * const { ui, report } = createJsonUi();
 * const exitCode = await run(ui);
 * output.write(JSON.stringify(report('check', exitCode)));
 */
export function createJsonUi(): {
  readonly ui: Ui;
  readonly report: (command: string | null, exitCode: number) => JsonReport;
} {
  const problems: Problem[] = [];
  const notes: string[] = [];
  let result: JsonReport['result'] = null;
  const nothing = (): void => undefined;

  const note = (message: string): void => {
    notes.push(message);
  };

  return {
    ui: {
      style: PLAIN,
      intro: nothing,
      phase: () => ({ done: nothing, failed: nothing, cancel: nothing }),
      block: nothing,
      problems: (_title, _lines, found) => {
        problems.push(...found);
      },
      problem: (found) => {
        problems.push({ severity: 'error', docsUrl: diagnosticDocUrl(found.code), ...found });
      },
      result: (value) => {
        result = value;
      },
      info: note,
      warn: note,
      error: note,
      outro: nothing,
    },
    report: (command, exitCode) => ({ command, ok: exitCode === 0, exitCode, problems, notes, result }),
  };
}

/**
 * Wraps a UI so only errors are printed (`-q, --quiet`): progress, info, warnings, blocks, and summaries are omitted.
 *
 * @param ui - The underlying terminal or plain UI.
 * @returns A quiet UI that preserves error reporting and suppresses non-error output.
 *
 * @example
 * const quiet = createQuietUi(createPlainUi(process.stdout));
 */
export function createQuietUi(ui: Ui): Ui {
  const nothing = (): void => undefined;

  return {
    style: ui.style,
    intro: nothing,
    phase: () => ({ done: nothing, failed: nothing, cancel: nothing }),
    block: nothing,
    problems: (title, lines, found) => {
      if (found.some((problem) => problem.severity === 'error')) ui.problems(title, lines, found);
    },
    problem: (found) => {
      ui.problem(found);
    },
    result: nothing,
    info: nothing,
    warn: nothing,
    error: (message) => {
      ui.error(message);
    },
    outro: nothing,
  };
}
