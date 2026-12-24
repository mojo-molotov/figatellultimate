/**
 * Shell completion generators for `figatellultimate`: bash, zsh, fish, and PowerShell, all derived from one command
 * and option specification (`CompletionSpec`) so completions never drift from `args.ts`.
 *
 * Key design decision: a shell reads its script in silence until the first Tab, and only then prints its error on the
 * reader's line. So the test types lines in each shell the machine has, instead of reading the script.
 *
 * Invariants, checked by `completions.test.ts`:
 *     - Every shell offers the same words after the same line: a command, what the command takes, a mode, an option.
 *
 * Limitations: in bash 3.2, the files are also offered for a value no shell can guess. Fish is on none of the
 * machines the tests run on, its script is read and never typed in.
 */

/** Supported shell targets for `figatellultimate completions`. */
export const SHELLS = ['bash', 'zsh', 'fish', 'powershell'] as const;

/** A supported shell target name. */
export type Shell = (typeof SHELLS)[number];

/** One CLI option entry derived from `OPTIONS` in `args.ts`. */
interface CompletionOption {
  readonly long: string;
  readonly short?: string | undefined;
  readonly takesValue: boolean;
  /** Its value is a file or a folder. */
  readonly takesPath: boolean;
  /** It may be given several times. */
  readonly isRepeated: boolean;
}

/** Single source of truth used to emit completions for every shell. */
export interface CompletionSpec {
  readonly program: string;
  readonly commands: readonly string[];
  readonly options: readonly CompletionOption[];
  readonly modes: readonly string[];
  readonly migrations: readonly string[];
  readonly notations: readonly string[];
  readonly shells: readonly string[];
}

const isShell = (value: string): value is Shell => SHELLS.some((shell) => shell === value);

/**
 * Checks whether a string is a supported shell name.
 *
 * @param value - Candidate shell name from CLI arguments.
 * @returns `true` when `value` is one of `bash`, `zsh`, `fish`, or `powershell`.
 *
 * @example
 * isSupportedShell('zsh'); // true
 */
export function isSupportedShell(value: string): value is Shell {
  return isShell(value);
}

/** The options that wait for a value, each with its short form: a path, or something no shell can guess. */
function valued(options: readonly CompletionOption[], takesPath: boolean): readonly string[] {
  return options
    .filter((opt) => opt.takesValue && opt.long !== 'mode' && opt.takesPath === takesPath)
    .flatMap((opt) => (opt.short === undefined ? [`--${opt.long}`] : [`-${opt.short}`, `--${opt.long}`]));
}

function bashScript(spec: CompletionSpec): string {
  const { program, commands, options, modes, migrations, notations, shells } = spec;

  const flags = options.flatMap((opt) =>
    opt.short === undefined ? [`--${opt.long}`] : [`-${opt.short}`, `--${opt.long}`],
  );

  return `# Bash completion for ${program}
_${program}_completions() {
  local cur prev cmd
  cur="\${COMP_WORDS[COMP_CWORD]}"
  prev="\${COMP_WORDS[COMP_CWORD-1]}"
  cmd="\${COMP_WORDS[1]}"

  case "$prev" in
    -m|--mode)
      COMPREPLY=( $(compgen -W "${modes.join(' ')}" -- "$cur") )
      return 0
      ;;
    ${valued(options, true).join('|')})
      # Bash completes the files itself: a folder's slash, a space escaped.
      type compopt >/dev/null 2>&1 && compopt -o default 2>/dev/null
      return 0
      ;;
    ${valued(options, false).join('|')})
      return 0
      ;;
  esac

  if [[ $COMP_CWORD -eq 1 ]]; then
    COMPREPLY=( $(compgen -W "${commands.join(' ')} ${flags.join(' ')}" -- "$cur") )
    return 0
  fi

  case "$cmd" in
    completions)
      if [[ $COMP_CWORD -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "${shells.join(' ')}" -- "$cur") )
        return 0
      fi
      ;;
    migrate)
      if [[ $COMP_CWORD -eq 2 ]]; then
        COMPREPLY=( $(compgen -W "${migrations.join(' ')}" -- "$cur") )
        return 0
      fi
      if [[ $COMP_CWORD -eq 3 && "\${COMP_WORDS[2]}" == "notation" ]]; then
        COMPREPLY=( $(compgen -W "${notations.join(' ')}" -- "$cur") )
        return 0
      fi
      ;;
  esac

  COMPREPLY=( $(compgen -W "${flags.join(' ')}" -- "$cur") )
}
# Bash 3.2, which macOS ships, has no compopt: it offers the files wherever there is nothing else to offer.
if type compopt >/dev/null 2>&1; then complete -F _${program}_completions ${program}
else complete -o default -F _${program}_completions ${program}; fi`;
}

function zshScript(spec: CompletionSpec): string {
  const { program, commands, options, modes, migrations, notations, shells } = spec;
  const commandList = commands.join(' ');
  const modeList = modes.join(' ');
  const migrationList = migrations.join(' ');
  const notationList = notations.join(' ');
  const shellList = shells.join(' ');

  const optLines = options.flatMap((opt) => {
    const names = [...(opt.short === undefined ? [] : [`-${opt.short}`]), `--${opt.long}`];
    const value = opt.long === 'mode' ? `:mode:(${modeList})` : `:${opt.long}:${opt.takesPath ? '_files' : ''}`;
    // Written once, an option and its short form are no longer offered.
    const once = opt.isRepeated ? '*' : `(${names.join(' ')})`;

    return names.map((name) => `    '${once}${name}[${opt.long}]${opt.takesValue ? value : ''}'`);
  });

  return `#compdef ${program}
_${program}() {
  local curcontext="$curcontext" state line
  typeset -A opt_args

  _arguments -C \\
${optLines.join(' \\\n')} \\
    '1:command:(${commandList})' \\
    '*:arg:->args'

  case "$state" in
    args)
      case "$line[1]" in
        completions)
          (( \${#line} == 2 )) && compadd ${shellList}
          ;;
        migrate)
          if (( \${#line} == 2 )); then
            compadd ${migrationList}
          elif (( \${#line} == 3 )) && [[ "$line[2]" == "notation" ]]; then
            compadd ${notationList}
          fi
          ;;
      esac
      ;;
  esac
}
_${program} "$@"`;
}

function fishScript(spec: CompletionSpec): string {
  const { program, commands, options, modes, migrations, notations, shells } = spec;
  const lines = [`# Fish completion for ${program}`];

  for (const cmd of commands) {
    lines.push(`complete -c ${program} -n '__fish_use_subcommand' -a '${cmd}'`);
  }

  lines.push(
    `complete -c ${program} -n '__fish_seen_subcommand_from completions' -a '${shells.join(' ')}'`,
    `complete -c ${program} -n '__fish_seen_subcommand_from migrate; and not __fish_seen_subcommand_from ${migrations.join(' ')}' -a '${migrations.join(' ')}'`,
    `complete -c ${program} -n '__fish_seen_subcommand_from notation' -a '${notations.join(' ')}'`,
  );

  for (const opt of options) {
    const shortArg = opt.short === undefined ? '' : ` -s ${opt.short}`;
    const valueArg = opt.long === 'mode' ? ` -r -a '${modes.join(' ')}'` : opt.takesValue ? ' -r' : '';

    lines.push(`complete -c ${program}${shortArg} -l ${opt.long}${valueArg}`);
  }

  return lines.join('\n');
}

function powershellScript(spec: CompletionSpec): string {
  const { program, commands, options, modes, migrations, notations, shells } = spec;
  const quote = (items: readonly string[]): string => items.map((item) => `'${item}'`).join(', ');

  const flags = options.flatMap((opt) =>
    opt.short === undefined ? [`--${opt.long}`] : [`-${opt.short}`, `--${opt.long}`],
  );

  return `# PowerShell completion for ${program}
Register-ArgumentCompleter -Native -CommandName '${program}' -ScriptBlock {
  param($wordToComplete, $commandAst, $cursorPosition)
  # The words before the one being written, which is among them only once it has a letter.
  $before = @($commandAst.CommandElements | ForEach-Object { $_.Extent.Text })
  if ($wordToComplete -ne '' -and $before.Count -gt 1) { $before = @($before[0..($before.Count - 2)]) }
  $prev = $before[$before.Count - 1]
  $candidates = @()

  if ($prev -eq '-m' -or $prev -eq '--mode') {
    $candidates = @(${quote(modes)})
  } elseif (@(${quote([...valued(options, true), ...valued(options, false)])}) -contains $prev) {
    # Nothing of ours: PowerShell offers the files itself.
    return
  } elseif ($wordToComplete.StartsWith('-')) {
    $candidates = @(${quote(flags)})
  } elseif ($before.Count -eq 1) {
    $candidates = @(${quote(commands)})
  } elseif ($before.Count -eq 2 -and $prev -eq 'completions') {
    $candidates = @(${quote(shells)})
  } elseif ($before.Count -eq 2 -and $prev -eq 'migrate') {
    $candidates = @(${quote(migrations)})
  } elseif ($before.Count -eq 3 -and $before[1] -eq 'migrate' -and $prev -eq 'notation') {
    $candidates = @(${quote(notations)})
  } else {
    $candidates = @(${quote(flags)})
  }

  $candidates | Where-Object { $_ -like "$wordToComplete*" } | ForEach-Object {
    [System.Management.Automation.CompletionResult]::new($_, $_, 'ParameterValue', $_)
  }
}`;
}

/**
 * Generates a shell completion script from the CLI specification.
 *
 * @param shell - Target shell (`bash`, `zsh`, `fish`, or `powershell`).
 * @param spec - Command and option specification derived from `args.ts`.
 * @returns The completion script text ready to source or save.
 *
 * @example
 * const script = generateCompletions('bash', spec);
 */
export function generateCompletions(shell: Shell, spec: CompletionSpec): string {
  switch (shell) {
    case 'bash':
      return bashScript(spec);
    case 'zsh':
      return zshScript(spec);
    case 'fish':
      return fishScript(spec);
    case 'powershell':
      return powershellScript(spec);
  }
}
