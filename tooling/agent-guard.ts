/**
 * The guard a contributor puts on their own machine: it stops a coding agent about to install someone's skill, plugin
 * or MCP server, or to run a script nobody read, until a person has looked at the source.
 *
 *     agent ──> shell command ──> the tool's hook (JSON on stdin) ──> textOf ──> RULES ─┬─ none ──> silence, it runs
 *                                                                                      └─ one ───> ask, or refuse
 *
 * Key design decisions:
 *     - Installed by `agent-guard-install.ts` as a copy in the home folder, never run from the repository: a branch
 *       could otherwise rewrite the guard that judges it.
 *     - One file that imports nothing but Node, so that the copy is whole. The copy is JavaScript: the Node of whatever
 *       project the agent works in runs it, which may know neither types nor `import.meta.main`, and would then do
 *       nothing without a word.
 *     - Asks where the tool can ask (Claude Code, Grok through its file, Copilot), refuses where it cannot (Codex runs
 *       a command whose hook asks; Gemini knows no such answer).
 *     - A quoted heredoc written to a file or a message is text: documentation that quotes an install command must not
 *       stop the work, and nor does the message of a `git` or `gh` command. One that a shell or a program runs is read
 *       as what it runs.
 *     - Quotes, comments and continued lines are read before the rules, which are patterns and know none of them: a `|`
 *       in what `grep` looks for starts no command, one given to `sh -c` does.
 *     - An AFK mode, a file beside the copy (`afk`), which only the user switches (`pnpm guard:agents afk on`, or
 *       `/afk on` in Claude Code, a command the copy answers itself): the guard then refuses everywhere, so that no
 *       question waits for someone who is away. Rejected: letting commands through meanwhile, when nobody would see
 *       what was installed.
 *     - Turning it on or off asks for the person, in the system's own window: Touch ID or the session's password on a
 *       Mac, Windows Hello, polkit on Linux. Rejected: `sudo`, which gives far more than a proof, and a lock on the
 *       file's rights, which an agent of the same user can undo.
 *     - What it promises is bounded, for a list of forbidden commands never ends: the install commands of the tools it
 *       knows, and a script fetched and run by the same command, as a page tells one to paste them. A disguise, or a
 *       program it does not know, is out of its reach: such a gap is a limitation, not a fault to chase.
 *
 * Invariants, checked by `__tests__/agent-guard.test.ts`:
 *     - A password is typed in the system's window alone, never in a terminal nor in a conversation: this script
 *       receives one word, and passes on nothing of what the system says.
 *     - A person who was not recognized, or a machine that cannot ask, leaves the mode off.
 *     - What the hook cannot read is asked about, never let through in silence.
 *     - A long command is judged without a search that never ends: a hook that times out lets the command run.
 *
 * Limitations:
 *     - A safety net, not a sandbox: a script, a variable or an encoding can hide an install. The agent-code-review
 *       skill is what protects; this catches the moment it was forgotten.
 *     - An ordinary `npm install` is not judged, in a clone neither: the dependency-gate skill covers packages.
 *     - A tool that edits files without the shell can take the hook out of a settings file, or write the mode's file.
 *     - On Linux the system asks for the password of an administrator, and only where a desktop shows its window.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** The tools whose hook can call the guard. Grok reads Claude Code's. */
export const TOOLS = ['claude', 'codex', 'gemini', 'copilot'] as const;

/** A tool the guard answers. */
export type Tool = (typeof TOOLS)[number];

// An option and its value, which never starts with "-": this is what keeps the search fast.
const FLAGS = String.raw`(?:-\S+\s+(?:[^-\s]\S*\s+)?)*`;
const ASSIGN = String.raw`\w+=(?:"[^"]*"|'[^']*'|[^\s"']*)\s+`;

const WRAPPER =
  '(?:sudo|doas|env|command|exec|time|nohup|nice|ionice|setsid|stdbuf|unbuffer|caffeinate|xargs|rtk|proxy|if|elif|else|then|while|until|do|!)';

const WRAP = String.raw`(?:${WRAPPER}\s+${FLAGS}|g?timeout\s+${FLAGS}[\d.]+[smhd]?\s+|${ASSIGN})*`;
// Where a command can start: a line, a separator, a substitution, or the text given to `sh -c` or `eval`.
// The path before a program's name is bounded, or a run of `(` would be read again from each of them.
const START = String.raw`(?:^|[;&|(\x60{]|(?:-\w*c|\beval)\s+['"])\s*${WRAP}(?:[^\s;&|]{0,300}/)?`;
const RUNNER = String.raw`(?:(?:npx|bunx|pnpx|(?:pnpm|yarn)\s+${FLAGS}dlx|(?:npm|pnpm)\s+${FLAGS}exec|(?:npm|bun)\s+${FLAGS}x)\s+${FLAGS})`;
const AGENT = '(?:claude|codex|grok|gemini|agy|kimi|copilot|cursor-agent|opencode)';
const SH = '(?:ba|z|da|k|fi)?sh';
const LANG = String.raw`(?:python[\d.]*|node|bun|deno|perl|ruby|php)`;
const SHELL = String.raw`&?\s*(?:[^\s;&|]*/(?=env\s))?${WRAP}(?:[^\s;&|]*/)?(?:${SH}\b|${LANG}\s*(?:-\s*)?(?:$|[;&|)'"]))`;
const DOWNLOAD = String.raw`${START}(?:curl|wget)\b`;
/** What prints a file from elsewhere. */
const FETCH = String.raw`(?:curl|wget|gh\s+(?:api|gist\s+view|release\s+download))\b`;
/** Where a command starts in PowerShell too, whose names have no case. */
const POWERSHELL = String.raw`(?:^|[;&|({]|\s-[Cc](?:ommand)?\s+['"])\s*`;
const IRM = '[Ii](?:[Rr][Mm]|[Ww][Rr]|nvoke-(?:WebRequest|RestMethod))';
const IEX = '(?:[Ii][Ee][Xx]|[Ii]nvoke-[Ee]xpression)';
const INSTALL = '(?:add|a|install|i|update|upgrade)';
const AGENT_FOLDER = String.raw`\.(?:claude|codex|agents|grok|cursor|gemini|copilot)/(?:skills|plugins|extensions)\b`;
/** What runs a file: a shell, a language, `source`, or the file itself. */
const RUNS = String.raw`${WRAP}(?:(?:\S*/)?(?:${SH}|${LANG})\s+${FLAGS}|source\s+|\.\s+)?(?:\./)?`;
const CLONE = String.raw`${START}(?:git\s+${FLAGS}clone|gh\s+repo\s+clone)\s+${FLAGS}`;
const LATER = String.raw`[\s\S]*?[;&|\n]\s*${RUNS}`;
/** The end of a clone: the options and the redirections that follow the address, then a separator. */
const END = String.raw`(?:\s+(?:-[^\s;&|>]*(?:\s+[^-\s;&|>][^\s;&|>]*)?|\d?>&\d|\d*>{1,2}\s*[^\s;&|>]+))*\s*(?=[;&|\n])`;
/** What starts a file of the current folder, once the command has entered a clone. */
const RUNS_INSIDE = String.raw`${WRAP}(?:(?:(?:\S*/)?(?:${SH}|${LANG})\s+${FLAGS}|source\s+|\.\s+)[^-\s;&|]|\./\S)`;

const entered = (folder: string): string =>
  String.raw`[\s\S]*?[;&|\n]\s*(?:cd|pushd)\s+['"]?${folder}/?['"]?${END}[\s\S]*?[;&|\n]\s*${RUNS_INSIDE}`;

/** A download kept under the name its address ends with, then run from anywhere. */
const REMOTE_NAME = String.raw`[^\n;&|]*?/(?<file>[\w.+-]*\w)(?:[?#][^\s'"]*)?['"]?(?=[\s;&|])${LATER}(?:[^\s;&|'"]*/)?\k<file>(?=$|[\s;&|)'"])`;
/** Below the home folder alone: a project's own skills are updated with the project. */
const HOME_FOLDER = String.raw`(?:~|\$HOME|\$\{HOME\}|/(?:Users|home)/[^\s;&|/]+|/root)/${AGENT_FOLDER}`;
const GUARD = String.raw`\.agent-guard\b`;
const CHANGES = String.raw`(?:rm|rmdir|unlink|touch|mv|cp|ln|tee|dd|chmod|truncate|shred|trash|rsync|sed\s+-\S*i)\b`;

const rule = (
  reason: string,
  ...patterns: readonly string[]
): readonly [reason: string, patterns: readonly RegExp[]] => [
  reason,
  patterns.map((pattern) => new RegExp(pattern, 'm')),
];

const RULES = [
  rule(
    'installs or updates a skill',
    String.raw`${START}${RUNNER}?(?:[a-z+]+:(?://)?[^\s;&|]*/)?(?:[Ss]kills|add-skill)(?:[@#]\S+)?\s+${FLAGS}(?:${INSTALL}|experimental_\w+)\b`,
    String.raw`${START}${RUNNER}add-skill(?:@\S+)?\s`,
    String.raw`${START}gh\s+skills?\s+${FLAGS}(?:add|install|update|upgrade)\b`,
    String.raw`${START}${AGENT}\s+${FLAGS}skills?\s+(?:add|install|i|link|update)\b`,
  ),
  rule(
    'installs or updates a plugin',
    String.raw`${START}gh\s+extensions?\s+(?:install|upgrade)\b`,
    String.raw`${START}${RUNNER}plugins(?:@\S+)?\s+${FLAGS}${INSTALL}\b`,
    String.raw`${START}${AGENT}\s+${FLAGS}(?:plugins?|extensions?)\s+(?:add|install|i|link|update|marketplace\s+(?:add|update|upgrade))\b`,
  ),
  rule(
    'adds an MCP server',
    String.raw`${START}${AGENT}\s+${FLAGS}mcp\s+${FLAGS}add(?:-json|-from-claude-desktop)?\b`,
    String.raw`${START}(?:code|cursor|windsurf)(?:-insiders)?\s[^\n;&|]*--add-mcp\b`,
    String.raw`${START}${RUNNER}?(?:@smithery/cli|smithery|mcp-get)(?:@\S+)?\s+${FLAGS}(?:mcp\s+)?${INSTALL}\b`,
    String.raw`${START}${RUNNER}(?:add-mcp|install-mcp)(?:@\S+)?\s`,
  ),
  rule(
    'downloads into a folder that agents load',
    String.raw`${START}git\s+${FLAGS}clone\b[^\n;&|]*${AGENT_FOLDER}`,
    String.raw`${START}git\s[^\n;&|]*${AGENT_FOLDER}[^\n;&|]*\sclone\b`,
    String.raw`${START}git\s+${FLAGS}submodule\s+${FLAGS}add\b[^\n;&|]*${AGENT_FOLDER}`,
    String.raw`${START}gh\s+repo\s+clone\b[^\n;&|]*${AGENT_FOLDER}`,
    // An update is a new install.
    String.raw`${START}git\s+${FLAGS}-C\s+['"]?${HOME_FOLDER}[^\s;&|]*\s+${FLAGS}(?:pull|merge|rebase|reset)\b`,
    String.raw`${START}(?:cd|pushd)\s+['"]?${HOME_FOLDER}[^\s;&|]*\s*(?:&&|[;\n])[\s\S]*?\bgit\s[^\n;&|]*\b(?:pull|merge|rebase|reset)\b`,
    // Copied there from a clone or a download made by the same command.
    String.raw`(?:${CLONE}|${DOWNLOAD})[\s\S]*?[;&|\n]\s*${WRAP}(?:cp|mv|ln|rsync|unzip|tar)\b[^\n;&|]*${AGENT_FOLDER}`,
    String.raw`${DOWNLOAD}[^\n;&|]*${AGENT_FOLDER}`,
    String.raw`${START}(?:cd|pushd)\s+[^\s;&|]*${AGENT_FOLDER}[^\s;&|]*\s*(?:&&|[;\n])[\s\S]*?\b(?:(?:git\s[^\n;&|]*\bclone|gh\s+repo\s+clone|wget)\b|curl\b[^\n;&|]*(?:\s-\w*[oO]|\s--(?:output|remote-name)|>))`,
  ),
  rule(
    'runs a download nobody has read',
    String.raw`${START}${RUNNER}(?:https?|git\+\w+|git)://`,
    String.raw`${START}${FETCH}[^\n;]*\|\s*${SHELL}`,
    String.raw`${START}${FETCH}[^\n;&|]*\|\s*tee\s+(?:-a\s+)?(?:\./)?(?<file>(?!\./)[\w@~./+-]*\w)${LATER}\k<file>(?=$|[\s;&|)'"])`,
    String.raw`${POWERSHELL}${IRM}\b[^\n;|]*\|\s*${IEX}\b`,
    String.raw`${POWERSHELL}${IEX}\b[^\n;|]*\b(?:${IRM}|DownloadString)\b`,
    String.raw`${START}${FETCH}[^\n;&|]*?(?:\s-\w*o\s*|\s--output[= ]|\s-\w*O\s*|>\s*)(?:\./)?(?<file>(?!\./)[\w@~./+-]*\w)${LATER}\k<file>(?=$|[\s;&|)'"])`,
    String.raw`(?:\b${SH}|\b${LANG}|\bsource|\beval|(?:^|\s)\.)\s+(?:-\w+\s+)*['"]?(?:<\(|\$\(|\x60)\s*${FETCH}`,
    String.raw`${START}curl\b(?=[^\n;&|]*\s(?:-\w*O|--remote-name))${REMOTE_NAME}`,
    String.raw`${START}wget\b${REMOTE_NAME}`,
    // Each in two patterns: in JavaScript, a reference to a folder that was not given would match nothing at all.
    String.raw`${CLONE}[^\s;&|]*/(?<repo>[\w.-]+?)(?:\.git)?/?${END}${LATER}\k<repo>/`,
    String.raw`${CLONE}[^\s;&|]+\s+${FLAGS}(?:\./)?(?<folder>(?!\./)[\w@~./+-]*\w)/?${END}${LATER}\k<folder>/`,
    String.raw`${CLONE}[^\s;&|]*/(?<repo>[\w.-]+?)(?:\.git)?/?${END}${entered(String.raw`(?:\./)?\k<repo>`)}`,
    String.raw`${CLONE}[^\s;&|]+\s+${FLAGS}(?:\./)?(?<folder>(?!\./)[\w@~./+-]*\w)/?${END}${entered(String.raw`(?:\./)?\k<folder>`)}`,
  ),
  rule(
    'changes the guard or its AFK mode, which only the user does',
    String.raw`\bguard:agents\s+${FLAGS}afk\s+(?:on|off)\b`,
    String.raw`\bagent-guard-install\.ts\s+${FLAGS}afk\s+(?:on|off)\b`,
    String.raw`\bagent-guard\.mjs['\"]?\s+afk\s+(?:on|off)\b`,
    // The branch's version would replace the copy that judges it.
    String.raw`\b(?:guard:agents|agent-guard-install\.ts)\b[^\n;&|]*\s--write\b`,
    String.raw`${START}${CHANGES}[^\n;&|]*${GUARD}`,
    String.raw`>\s*['"]?[^\s;&|]*${GUARD}`,
    String.raw`${START}find\b[^\n;&|]*${GUARD}[^\n;&|]*\s-(?:delete|exec)`,
    String.raw`${START}(?:cd|pushd)\s+[^\s;&|]*${GUARD}[\s\S]*?[;&|\n]\s*${WRAP}(?:${CHANGES}|[^\n;&|]*>\s*[^\s&/])`,
  ),
  rule(
    'runs an encoded script',
    String.raw`\b(?:base64\s+(?:-\w*[dD]\w*|--decode)|xxd\s+(?:-\w+\s+)*-\w*r)\b[^\n;]*\|\s*${SHELL}`,
  ),
];

/** A heredoc whose tag is quoted: the shell runs nothing inside it, not even a `$(…)`. */
const HEREDOC = /^([^\n]*?)<<-?[ \t]*(['"])(\w+)\2([^\n]*)\n([\s\S]*?)^[ \t]*\3[ \t]*$/gm;
const FIRST_WORD = new RegExp(String.raw`^\s*${WRAP}(?:[^\s;&|]*/)?([\w.+-]+)`);
const PROGRAM = new RegExp(`^${LANG}$`);
const WRITTEN_TO = /(?:>>?|\btee\s+(?:-a\s+)?)\s*(['"]?)([^\s;&|'"]+)\1/g;
const CALLS = /\b(?:system|popen|run|call|check_call|check_output|getoutput|exec\w*|spawn\w*)\s*\(([^)]{0,400})/gi;

/** What a Python or JavaScript program starts, each call as a command line: its other text is only text. */
const callsIn = (program: string): string =>
  [...program.matchAll(CALLS)].map(([, call = '']) => call.replaceAll(/[\s[\](){}'"`,]+/g, ' ')).join('\n');

/** How the end of a command runs a file it has just written, if it does. */
function runLater(path: string, rest: string): 'shell' | 'program' | undefined {
  const name = path.slice(path.lastIndexOf('/') + 1).replaceAll(/[$()*+.?[\\\]^{|}]/g, String.raw`\$&`);

  const how = new RegExp(
    String.raw`(?:^|[;&|\n])\s*${WRAP}(?:(?:\S*/)?(?:${SH}|(?<program>${LANG}))\s+${FLAGS}|source\s+|\.\s+)?(?:[^\s;&|]*/)?${name}(?=$|[\s;&|)'"])`,
  ).exec(rest);

  if (how === null) return undefined;

  return how.groups?.['program'] === undefined ? 'shell' : 'program';
}

const QUOTED = /'[^']*'|"(?:[^"\\]|\\[\s\S])*"/g;
const TOLD_OR_KEPT = /^\s*(?:(?:export|local|readonly|declare)\s+)?\w+=["']?$/;

/** The program a heredoc is given to; none when what `$(…)` prints of it may be run. */
function readerOf(start: string): string {
  const last =
    start
      .replaceAll(QUOTED, "''")
      .split(/[;&|]+/)
      .at(-1) ?? '';

  const opened = last.lastIndexOf('$(');

  if (opened === -1) return FIRST_WORD.exec(last)?.[1] ?? '';

  // The message of a `git` or `gh` command, or a variable: what is written there is text.
  const outer = last.slice(0, opened);
  const inner = FIRST_WORD.exec(last.slice(opened + 2))?.[1];

  return inner === 'cat' && (TOLD_OR_KEPT.test(outer) || /^g(?:it|h)$/.test(FIRST_WORD.exec(outer)?.[1] ?? ''))
    ? inner
    : '';
}

/** The command without the heredocs that nothing runs: a page or a message may quote an install command. */
const withoutText = (command: string): string =>
  command.replaceAll(HEREDOC, (...match: readonly unknown[]) => {
    const [whole = '', before = '', , , after = '', body = ''] = match.map((part) =>
      typeof part === 'string' ? part : '',
    );

    const [start, end] = [before.replaceAll('>|', '>'), after.replaceAll('>|', '>')];
    const head = `${before}${after}\n`;
    const word = readerOf(start);

    if (/(?<!\|)\|(?!\|)/.test(end)) return whole;

    if (PROGRAM.test(word)) return head + callsIn(body);

    if (word === 'git' || word === 'gh') return head;

    if (word !== 'cat' && word !== 'tee') return whole;

    // Run on the line that opens the heredoc, or after it.
    const rest = `${end}\n${command.slice(command.indexOf(whole) + whole.length)}`;

    for (const [, , path = ''] of `${start}${end}`.matchAll(WRITTEN_TO)) {
      const how = runLater(path, rest);

      if (how !== undefined) return how === 'shell' ? whole : head + callsIn(body);
    }

    return head;
  });

/** The arguments of a `git` or `gh` command, `clone` aside, whose folder may hold a space. */
const TOLD = new RegExp(
  String.raw`(${START}(?:git|gh)\s)(?![^\n]*\bclone\b)((?:[^\n;&|'"\\]|\\[\s\S]|'[^']*'|"(?:[^"\\]|\\[\s\S])*")*)`,
  'gm',
);

/** The command without the messages given to `git` and `gh`, unless the shell runs something in them. */
const withoutMessages = (command: string): string =>
  command.replaceAll(TOLD, (_, start: string, args: string) => {
    const kept = args.replaceAll(/'[^']*'|"(?:[^"\\]|\\[\s\S])*"/g, (text) =>
      /\s/.test(text) && (text.startsWith("'") || !/\$\(|\x60/.test(text)) ? "''" : text,
    );

    return `${start}${kept}`;
  });

/** What runs the text it is given in quotes. */
const RUNS_TEXT = new RegExp(
  String.raw`(?:^|[\s/])(?:${SH}|${LANG}|eval|pwsh|powershell|cmd|su|ssh|script|flock|watch|parallel|npx|npm)(?![\w-])`,
  'i',
);

// A comment, an escaped character, a quoted text, a separator: whichever comes first.
const TOKENS = /(?<![^\s])#[^\n]*|\\[\s\S]|'[^']*'|"(?:[^"\\]|\\[\s\S])*"|[;&|\n]/g;

/** The command, where a quoted text that no shell runs holds nothing that looks like the start of a command. */
function withoutQuotedStarts(command: string): string {
  let since = 0;

  return command.replaceAll(TOKENS, (token, at: number) => {
    if (/^[;&|\n]$/.test(token)) since = at + 1;

    // A quote that opens follows no word (`don't`), and one over several lines may be an apostrophe's.
    if (!/^['"]/.test(token) || token.includes('\n') || /[\w.]/.test(command.charAt(at - 1))) return token;

    if (token.startsWith('"') && /\$\(|\x60/.test(token)) return token;

    if (!/[\s;&|(){}\x60]/.test(token) || RUNS_TEXT.test(command.slice(since, at))) return token;

    const text = token.slice(1, -1).replaceAll(/[;&|(){}\x60]/g, '_');

    return `${token.charAt(0)}${/\s/.test(text) ? '_' : ''}${text}${token.charAt(0)}`;
  });
}

/** What the rules read of a command: what it runs, and no text it only carries. */
function textOf(command: string): string {
  const lines = command.replaceAll(/\\\r?\n/g, ' ').replaceAll(/\n\s*\n/g, '\n');

  return (
    withoutQuotedStarts(withoutMessages(withoutText(lines)))
      // The shell drops the quotes around a single word.
      .replaceAll(/(?<=\s)(['"])([\w@/.:+-]+)\1(?=\s|$)/g, '$2')
  );
}

/**
 * Why a person must look before a command runs.
 *
 * @param command - The shell command an agent is about to run.
 * @returns What it does that nobody has reviewed, or `undefined`.
 *
 * @example
 * reasonFor('claude mcp add x -- y'); // 'adds an MCP server'
 */
export function reasonFor(command: string): string | undefined {
  const read = textOf(command);

  return RULES.find(([, patterns]) => patterns.some((pattern) => pattern.test(read)))?.[0];
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/** The command in what a hook receives, empty for a Monitor that only listens to an address; Copilot may give the tool's arguments as text. */
function commandOf(input: string): string | undefined {
  const event: unknown = JSON.parse(input);

  if (!isRecord(event)) return undefined;

  const given = event['tool_input'] ?? event['toolArgs'];
  const args: unknown = typeof given === 'string' ? JSON.parse(given) : given;

  if (!isRecord(args)) return undefined;

  if (event['tool_name'] === 'Monitor' && args['command'] === undefined && isRecord(args['ws'])) return '';

  return typeof args['command'] === 'string' ? args['command'] : undefined;
}

/**
 * What the guard answers a tool's hook.
 *
 * @param tool - The tool that asks.
 * @param input - What its hook receives, a JSON text.
 * @param afk - Whether the user is away: it then refuses instead of asking.
 * @returns The JSON to print, or `undefined` to let the command run.
 *
 * @example
 * answerTo('codex', JSON.stringify({ tool_input: { command: 'ls' } })); // undefined
 */
export function answerTo(tool: Tool, input: string, afk = false): string | undefined {
  let found: string | undefined;

  try {
    const command = commandOf(input);

    found = command === undefined ? 'cannot be read by the guard' : reasonFor(command);
  } catch {
    found = 'cannot be read by the guard';
  }

  if (found === undefined) return undefined;

  const refuses = afk || tool === 'codex' || tool === 'gemini';
  const review = `This command ${found}. Has the exact source been read?`;

  const reason = afk
    ? `${review} Refused without a question: the user is away. Do not reword it. Write it down with its exact source among what waits for them, and go on with something else.`
    : refuses
      ? `${review} Refused: download it apart, read it, give your verdict, then let the user run the command themselves.`
      : review;

  if (tool === 'gemini') return JSON.stringify({ decision: 'deny', reason });

  const decision = { permissionDecision: refuses ? 'deny' : 'ask', permissionDecisionReason: `agent-guard: ${reason}` };

  return JSON.stringify(
    tool === 'copilot' ? decision : { hookSpecificOutput: { hookEventName: 'PreToolUse', ...decision } },
  );
}

/** What asking for the person at the keyboard gave. */
export type Presence = 'proved' | 'refused' | 'unavailable';

/** Touch ID or the session's password, by the Mac itself: the password never reaches this script. */
const MAC = `
ObjC.import('LocalAuthentication');
ObjC.import('Foundation');
function run(args) {
  const context = $.LAContext.alloc.init;
  let answer;
  if (!context.canEvaluatePolicyError(2, null)) return 'unavailable';
  context.interactionNotAllowed = args[0] !== 'ask';
  context.evaluatePolicyLocalizedReasonReply(2, 'turn AFK mode ' + args[1], (ok) => { answer = ok ? 'proved' : 'refused'; });
  const end = Date.now() + 60000;
  while (answer === undefined && Date.now() < end)
    $.NSRunLoop.currentRunLoop.runUntilDate($.NSDate.dateWithTimeIntervalSinceNow(0.05));
  return answer || 'refused';
}`;

/**
 * Windows Hello: a face, a fingerprint or the PIN. A program without a window of its own must go through the interface
 * below, which is reached before anything is asked: a machine without Hello still proves that this part works.
 */
const WINDOWS = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -TypeDefinition '
using System;
using System.Runtime.InteropServices;
[ComImport, Guid("39E050C3-4E74-441A-8DC0-B81104DF949C"), InterfaceType(ComInterfaceType.InterfaceIsIInspectable)]
public interface IHello {
  [return: MarshalAs(UnmanagedType.IInspectable)]
  object RequestVerificationForWindowAsync(IntPtr window, [MarshalAs(UnmanagedType.HString)] string message, [In] ref Guid id);
}
public static class Hello {
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  public static IHello From(object factory) { return (IHello)factory; }
  public static object Ask(IHello hello, Guid id) {
    return hello.RequestVerificationForWindowAsync(GetForegroundWindow(), "Turn AFK mode WANTED", ref id);
  }
}'
$verifier = [Windows.Security.Credentials.UI.UserConsentVerifier, Windows.Security.Credentials.UI, ContentType = WindowsRuntime]
$available = [Windows.Security.Credentials.UI.UserConsentVerifierAvailability, Windows.Security.Credentials.UI, ContentType = WindowsRuntime]
$result = [Windows.Security.Credentials.UI.UserConsentVerificationResult, Windows.Security.Credentials.UI, ContentType = WindowsRuntime]
$asTask = @([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -like 'IAsyncOperation?1'
})[0]
function Wait-For($operation, $type) {
  $task = $asTask.MakeGenericMethod($type).Invoke($null, @($operation))
  if ($task.Wait(60000)) { $task.Result } else { 'TimedOut' }
}
$hello = [Hello]::From([System.Runtime.InteropServices.WindowsRuntime.WindowsRuntimeMarshal]::GetActivationFactory($verifier))
if ((Wait-For ($verifier::CheckAvailabilityAsync()) $available) -ne 'Available') { 'unavailable'; exit }
if ('MODE' -ne 'ask') { 'refused'; exit }
$id = $asTask.MakeGenericMethod($result).GetParameters()[0].ParameterType.GUID
if ((Wait-For ([Hello]::Ask($hello, $id)) $result) -eq 'Verified') { 'proved' } else { 'refused' }`;

/**
 * Asks the system who is at the keyboard, in its own window, which an agent can neither fill in nor read.
 *
 * @param wanted - The mode asked for, named in the window.
 * @param mode - `'quiet'` goes through the same steps and never opens the window: it cannot prove anything.
 * @returns `'proved'` only once the system recognized the person; `'unavailable'` when it has no way to ask. `said` is
 *     what went wrong, for a test to show.
 *
 * @example
 * provePresence('ask').presence === 'proved';
 */
export function provePresence(
  mode: 'ask' | 'quiet',
  wanted: 'on' | 'off' = 'on',
): { readonly presence: Presence; readonly said: string } {
  const start = (file: string, args: readonly string[]) =>
    spawnSync(file, args, { encoding: 'utf8', timeout: 90_000, windowsHide: true });

  // Full paths: a program of the same name earlier in the PATH would answer in the system's place.
  if (process.platform === 'linux') {
    let started: string;

    try {
      started =
        readFileSync('/proc/self/stat', 'utf8')
          .replace(/^.*\) /s, '')
          .split(' ')[19] ?? '';
    } catch {
      return { presence: 'unavailable', said: 'no /proc' };
    }

    const { status, error, stderr } = start('/usr/bin/pkcheck', [
      ...['--action-id', 'org.freedesktop.policykit.exec'],
      ...['--process', [process.pid, started, process.getuid?.()].join(',')],
      // Never `--enable-internal-agent`, which reads the password in the terminal.
      ...(mode === 'ask' ? ['--allow-user-interaction'] : []),
    ]);

    // Asked again each time by the system's own policy; a machine whose policy asks nothing proves nothing.
    if (status === 0) return { presence: mode === 'ask' ? 'proved' : 'refused', said: '' };

    return { presence: status === 1 || status === 3 ? 'refused' : 'unavailable', said: error?.message ?? stderr };
  }

  const windows = join(process.env['SystemRoot'] ?? String.raw`C:\Windows`, 'System32', 'WindowsPowerShell', 'v1.0');

  const { stdout, stderr, error } =
    process.platform === 'darwin'
      ? start('/usr/bin/osascript', ['-l', 'JavaScript', '-e', MAC, mode, wanted])
      : process.platform === 'win32'
        ? start(join(windows, 'powershell.exe'), [
            '-NoProfile',
            '-Command',
            WINDOWS.replace('MODE', mode).replace('WANTED', wanted),
          ])
        : { stdout: '', stderr: '', error: new Error(`nothing known for ${process.platform}`) };

  // Without its program, `spawnSync` gives no text at all.
  const word = error === undefined ? stdout.trim() : '';
  const presence = word === 'proved' || word === 'refused' ? word : 'unavailable';

  return { presence, said: error?.message ?? stderr };
}

/**
 * Switches the guard's AFK mode, for every tool at once. Each change asks for the person first; asked for the mode it
 * is already in, it says so and opens no window.
 *
 * @param state - `'on'`, `'off'`, or anything else to only read it.
 * @param flag - The file whose presence means "away".
 * @param prove - What asks for the person: a seam for the tests, which must never open the system's window.
 * @returns What to tell the user, in a few words that always name the mode it is in.
 *
 * @example
 * switchAfk('on', join(homedir(), '.agent-guard', 'afk')); // 'On.', or 'Already on.'
 */
export function switchAfk(
  state: string | undefined,
  flag: string,
  prove: (wanted: 'on' | 'off') => { readonly presence: Presence } = (wanted) => provePresence('ask', wanted),
): string {
  const current = existsSync(flag) ? 'on' : 'off';

  if (state !== 'on' && state !== 'off') return current === 'on' ? 'On.' : 'Off.';

  if (state === current) return `Already ${current}.`;

  const { presence } = prove(state);

  if (presence === 'refused') return `Still ${current}: you were not recognized.`;

  if (presence === 'unavailable')
    return `Still ${current}: this machine has no way to ask who you are, see "When you are away" in the guide of the guard.`;

  if (state === 'off') {
    rmSync(flag, { force: true });

    return 'Off.';
  }

  mkdirSync(dirname(flag), { recursive: true });
  writeFileSync(flag, '');

  return 'On.';
}

const [, script = ''] = process.argv;

// Only the copy runs, known by its name: `import.meta.main` is missing from the Node of many projects.
if (/[\\/]agent-guard\.mjs$/.test(script)) {
  const [, , asked, state] = process.argv;
  const flag = join(dirname(script), 'afk');

  if (asked === 'afk') {
    // `/afk` of Claude Code, which only the user can type.
    process.stdout.write(`${switchAfk(state, flag)}\n`);
  } else {
    const tool = TOOLS.find((name) => name === asked) ?? 'claude';
    const answer = answerTo(tool, readFileSync(0, 'utf8'), existsSync(flag));

    if (answer !== undefined) process.stdout.write(answer);
  }
}
