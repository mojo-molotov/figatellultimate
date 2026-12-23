import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { completionSpec } from '../args.js';
import { SHELLS, generateCompletions, isSupportedShell } from '../completions.js';

const spec = completionSpec();

describe('shell completions', () => {
  it('recognizes every supported shell name', () => {
    for (const shell of SHELLS) {
      expect(isSupportedShell(shell)).toBe(true);
    }

    expect(isSupportedShell('cmd')).toBe(false);
  });

  it.each(SHELLS)('generates %s completions containing every command, option, and shell', (shell) => {
    const script = generateCompletions(shell, spec);

    expect(script).toContain(spec.program);

    for (const command of spec.commands) {
      expect(script, `${shell} missing command ${command}`).toContain(command);
    }

    for (const option of spec.options) {
      const needle = shell === 'fish' ? `-l ${option.long}` : `--${option.long}`;

      expect(script, `${shell} missing ${needle}`).toContain(needle);
    }

    for (const target of spec.shells) {
      expect(script, `${shell} missing shell ${target}`).toContain(target);
    }

    for (const mode of spec.modes) {
      expect(script, `${shell} missing mode ${mode}`).toContain(mode);
    }
  });
});

/** What each driver prints before the words offered for a line: a shell is started once, for every line. */
const NEXT = '== next line';

/** Bash calls the function with the words of the line, the one being written last. */
const BASH = `source "$1"
shift
for typed in "$@"; do
  read -r -a COMP_WORDS <<< "$typed"
  [[ "$typed" == *" " ]] && COMP_WORDS+=("")
  COMP_CWORD=$(( \${#COMP_WORDS[@]} - 1 ))
  COMPREPLY=()
  _figatellultimate_completions
  printf '%s\\n' "${NEXT}" "\${COMPREPLY[@]}"
done`;

/** Zsh completes in a terminal only: one is opened, where \`compadd\` prints the words instead of listing them. */
const ZSH = `zmodload zsh/zpty
zpty z zsh -f -i
zpty -w z "PS1=; stty cols 1000; fpath=(\${(q)1} \\$fpath); autoload -Uz compinit; compinit -u -D"
zpty -w z 'compadd() { case " $* " in (*" -"[OAD]" "*) builtin compadd "$@"; return;; esac; local -a hits; builtin compadd -A hits "$@"; print -rl -- "" "hit:"\${^hits}; return 0; }'
zpty -w z 'finish() { local e=END; print -r -- "<$e>"; BUFFER= }; zle -N finish; bindkey "^X" finish; bindkey "^I" complete-word'
zpty -w z 'start=READY; print -r -- "<$start>"'
zpty -r -m z out '*<READY>*'
shift
for typed in "$@"; do
  zpty -n -w z "$typed"$'\\t\\x18'
  zpty -r -m z out '*<END>*'
  print -r -- "${NEXT}"
  print -r -- "$out" | tr -d '\\r' | sed -n 's/^hit://p'
done`;

const POWERSHELL = `$script, $lines = $args
. $script
foreach ($line in $lines) {
  '${NEXT}'
  (TabExpansion2 -inputScript $line -cursorColumn $line.Length).CompletionMatches | ForEach-Object { $_.CompletionText }
}`;

/** Where a script offers nothing, PowerShell offers the files of the folder; for a path, so does bash. */
const A_VALUE = 'build --workers ';
const A_PATH = 'build --config my';

const LINES: readonly (readonly [string, readonly string[]])[] = [
  ['', spec.commands],
  ['b', ['build']],
  ['completions ', spec.shells],
  ['migrate ', spec.migrations],
  ['migrate notation ', spec.notations],
  ['build --mode ', spec.modes],
  ['build -m p', ['production']],
  ['build --no-u', ['--no-unused']],
  ['build ', []],
  [A_VALUE, []],
  ['search --site a --si', ['--site']],
  [A_PATH, ['my config.ts', 'my-site']],
];

const DRIVERS = {
  bash: { program: 'bash', file: 'driver.sh', text: BASH, script: 'completions.sh', args: [] },
  // The name zsh looks for, in the folder it is given.
  zsh: { program: 'zsh', file: 'driver.zsh', text: ZSH, script: '_figatellultimate', args: ['-f'] },
  powershell: {
    program: 'pwsh',
    file: 'driver.ps1',
    text: POWERSHELL,
    script: 'completions.ps1',
    args: ['-NoProfile', '-File'],
  },
} as const;

const has = (program: string): boolean => spawnSync(program, ['--version'], { stdio: 'ignore' }).status === 0;

// Fish is on none of the machines the tests run on: its script is the one never typed in.
describe.each(['bash', 'zsh', 'powershell'] as const)('the words %s offers', (shell) => {
  const { program, file, text, script, args } = DRIVERS[shell];
  // Windows' own `bash` opens a Linux system, which cannot read these files.
  const missing = !has(program) || (shell === 'bash' && process.platform === 'win32');
  let folder = '';
  let answers: readonly string[] = [];

  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), 'figatellultimate-completions-'));

    if (missing) return;

    writeFileSync(join(folder, 'my config.ts'), '');
    mkdirSync(join(folder, 'my-site'));
    writeFileSync(join(folder, script), generateCompletions(shell, spec));
    writeFileSync(join(folder, file), text);

    const source = shell === 'zsh' ? folder : join(folder, script);
    const typed = LINES.map(([line]) => `${spec.program} ${line}`);

    answers = execFileSync(program, [...args, join(folder, file), source, ...typed], { encoding: 'utf8', cwd: folder })
      .split(NEXT)
      .slice(1);
  });

  afterAll(() => {
    rmSync(folder, { recursive: true, force: true });
  });

  it.skipIf(missing).each(LINES.map(([line, expected], index) => ({ line, expected, index })))(
    'after "$line"',
    ({ line, expected, index }) => {
      expect(answers).toHaveLength(LINES.length);

      if ((shell === 'powershell' && line === A_VALUE) || (shell !== 'zsh' && line === A_PATH)) return;

      const words = new Set(
        (answers[index] ?? '')
          // Zsh escapes a file's spaces itself.
          .replaceAll('\\ ', ' ')
          .split(/\r?\n/)
          .filter((word) => word !== ''),
      );

      // Options also offered after a command are another row's.
      const offered = [...words].filter((word) => line.includes('-') || !word.startsWith('-'));

      expect(offered.sort()).toEqual([...expected].sort());
    },
  );
});
