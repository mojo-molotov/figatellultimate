import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { completionSpec } from '../args.js';
import { SHELLS, generateCompletions, isSupportedShell, type Shell } from '../completions.js';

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

/** Bash calls the function with the words of the line, the one being written last. */
const BASH = `source "$1"
read -r -a COMP_WORDS <<< "$2"
[[ "$2" == *" " ]] && COMP_WORDS+=("")
COMP_CWORD=$(( \${#COMP_WORDS[@]} - 1 ))
_figatellultimate_completions
printf '%s\\n' "\${COMPREPLY[@]}"`;

/** Zsh completes in a terminal only: one is opened, where \`compadd\` prints the words instead of listing them. */
const ZSH = `zmodload zsh/zpty
zpty z zsh -f -i
zpty -w z "PS1=; stty cols 1000; fpath=(\${(q)1} \\$fpath); autoload -Uz compinit; compinit -u -D"
zpty -w z 'compadd() { case " $* " in (*" -"[OAD]" "*) builtin compadd "$@"; return;; esac; local -a hits; builtin compadd -A hits "$@"; print -rl -- "" "hit:"\${^hits}; return 0; }'
zpty -w z 'finish() { local e=END; print -r -- "<$e>" }; zle -N finish; bindkey "^X" finish; bindkey "^I" complete-word'
zpty -w z 'start=READY; print -r -- "<$start>"'
zpty -r -m z out '*<READY>*'
zpty -n -w z "$2"$'\\t\\x18'
zpty -r -m z out '*<END>*'
print -r -- "$out" | tr -d '\\r' | sed -n 's/^hit://p'`;

const POWERSHELL = `param($script, $line)
. $script
(TabExpansion2 -inputScript $line -cursorColumn $line.Length).CompletionMatches | ForEach-Object { $_.CompletionText }`;

const DRIVERS: Partial<Record<Shell, { readonly program: string; readonly extension: string; readonly text: string }>> =
  {
    bash: { program: 'bash', extension: 'sh', text: BASH },
    zsh: { program: 'zsh', extension: 'zsh', text: ZSH },
    powershell: { program: 'pwsh', extension: 'ps1', text: POWERSHELL },
  };

const has = (program: string): boolean => spawnSync(program, ['--version'], { stdio: 'ignore' }).status === 0;

// Fish is on none of the machines the tests run on: its script is the one never typed in.
describe.each(['bash', 'zsh', 'powershell'] as const)('the words %s offers', (shell) => {
  const driver = DRIVERS[shell];
  // Windows' own `bash` opens a Linux system, which cannot read these files.
  const missing = driver === undefined || !has(driver.program) || (shell === 'bash' && process.platform === 'win32');
  let folder = '';

  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), 'figatellultimate-completions-'));

    if (driver === undefined) return;

    // The name zsh looks for; PowerShell wants its extension.
    writeFileSync(
      join(folder, shell === 'powershell' ? 'completions.ps1' : '_figatellultimate'),
      generateCompletions(shell, spec),
    );
    writeFileSync(join(folder, `driver.${driver.extension}`), driver.text);
  });

  afterAll(() => {
    rmSync(folder, { recursive: true, force: true });
  });

  const offered = (line: string): string[] => {
    if (driver === undefined) return [];

    const script = join(folder, `driver.${driver.extension}`);
    const typed = `${spec.program} ${line}`;

    const args = {
      bash: [script, join(folder, '_figatellultimate'), typed],
      zsh: ['-f', script, folder, typed],
      powershell: ['-NoProfile', '-File', script, join(folder, 'completions.ps1'), typed],
    }[shell];

    const words = execFileSync(driver.program, args, { encoding: 'utf8' }).split(/\r?\n/);

    // Options also offered after a command are another row's.
    return [...new Set(words.filter((word) => word !== '' && (line.includes('-') || !word.startsWith('-'))))].sort();
  };

  it.skipIf(missing).each([
    ['', spec.commands],
    ['b', ['build']],
    ['completions ', spec.shells],
    ['migrate ', spec.migrations],
    ['migrate notation ', spec.notations],
    ['build --mode ', spec.modes],
    ['build -m p', ['production']],
    ['build --no-u', ['--no-unused']],
    ['build ', []],
  ])('after "%s"', (line, expected) => {
    expect(offered(line)).toEqual([...expected].sort());
  });
});
