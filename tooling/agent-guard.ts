/**
 * The guard a contributor puts on their own machine: it stops a coding agent about to install someone's skill, plugin
 * or MCP server, or to run a script nobody read, until a person has looked at the source.
 *
 *     agent ──> shell command ──> the tool's hook (JSON on stdin) ──> textOf ──> RULES ─┬─ none ──> silence, it runs
 *                                                                                      └─ one ───> card, or a refusal
 *
 * Key design decisions:
 *     - Installed by `agent-guard-install.ts` as a copy in the home folder, never run from the repository: a branch
 *       could otherwise rewrite the guard that judges it.
 *     - One file that imports nothing but Node, so that the copy is whole. The copy is JavaScript: the Node of whatever
 *       project the agent works in runs it, which may know neither types nor `import.meta.main`, and would then do
 *       nothing without a word.
 *     - Asks where the tool can ask (Claude Code, Grok through its file, Copilot), refuses where it cannot: Codex runs
 *       a command whose hook asks, and so does Cursor, which reads Claude Code's file; Gemini and Antigravity (`agy`)
 *       know no such answer.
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
 *     - The question is a card: where the thing comes from, what it could cost, and what follows a yes and a no,
 *       drawn. A person who is asked "are you sure?" without that says yes by habit. Nine short lines, for Claude Code
 *       hides what comes after some ten.
 *     - What cannot be undone (force-push, direct push to `main`/`dev`, publishing, repository deletion) is always
 *       refused across every supported tool; `--force-with-lease` stays allowed for own-branch rebases when present
 *       and is refused while the user is away.
 *     - A script of a skill that carries its own `node_modules`, and a program that a skill starts while it loads, are
 *       stopped: the campaign of December 2026 against skills.sh (LeaderboardCoup) hid its code in the one and started
 *       it by the other. While a skill loads nobody can be asked, so the guard refuses.
 *     - What it promises is bounded, for a list of forbidden commands never ends: the install commands of the tools it
 *       knows, and a script fetched and run by the same command, as a page tells one to paste them. A disguise, or a
 *       program it does not know, is out of its reach: such a gap is a limitation, not a fault to chase.
 *
 * Invariants, checked by `__tests__/agent-guard.test.ts`:
 *     - A password is typed in the system's window alone, never in a terminal nor in a conversation: this script
 *       receives one word, and passes on nothing of what the system says.
 *     - A person who was not recognized, or a machine that cannot ask, leaves the mode as it was.
 *     - The mode does not end because its file disappears: the guard goes on refusing, and `/afk off` says so.
 *     - What the hook cannot read is asked about, never let through in silence.
 *     - A long command is judged without a search that never ends, and one that takes too long to read is stopped: a
 *       hook that times out lets the command run.
 *     - A command cannot redraw the card it is shown in: what a terminal obeys is taken out of it.
 *
 * Limitations:
 *     - A safety net, not a sandbox: a script, a variable or an encoding can hide an install. The agent-code-review
 *       skill is what protects; this catches the moment it was forgotten.
 *     - An ordinary `npm install` is not judged, in a clone neither: the dependency-gate skill covers packages.
 *     - A tool that edits files without the shell can take the hook out of a settings file, or write the mode's file.
 *     - On Linux the system asks for the password of an administrator, and only where a desktop shows its window.
 */
import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  chmodSync,
  closeSync,
  existsSync,
  futimesSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';

/** The tools whose hook can call the guard. Grok reads Claude Code's. */
export const TOOLS = ['claude', 'codex', 'gemini', 'copilot', 'agy'] as const;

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
// Python's flags that take no value: with one, it still runs what it is sent.
const SHELL = String.raw`&?\s*(?:[^\s;&|]*/(?=env\s))?${WRAP}(?:[^\s;&|]*/)?(?:${SH}\b|${LANG}(?:\s+-[IBuEsSOqv]+)*\s*(?:-\s*)?(?:$|[;&|)'"]))`;
const DOWNLOAD = String.raw`${START}(?:curl|wget)\b`;
/** What prints a file from elsewhere. */
const FETCH = String.raw`(?:curl|wget|gh\s+(?:api|gist\s+view|release\s+download))\b`;
/** Where a command starts in PowerShell too, whose names have no case. */
const POWERSHELL = String.raw`(?:^|[;&|({]|\s-[Cc](?:ommand)?\s+['"])\s*`;
const IRM = '(?:irm|iwr|Invoke-(?:WebRequest|RestMethod))';
const IEX = '(?:iex|Invoke-Expression)';
const INSTALL = '(?:add|a|install|i|update|upgrade)';
const AGENT_FOLDER = String.raw`\.(?:claude|codex|agents|grok|cursor|gemini(?:/antigravity)?|copilot)/(?:skills|plugins|extensions)\b`;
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

const SKILL = 'installs or updates a skill';
const PLUGIN = 'installs or updates a plugin';
const CARRIES = 'starts a script of a skill that carries its own node_modules';

/** For whom decides, by what the command does: what a yes starts, what follows, and what it could cost. */
const CARDS = {
  [SKILL]: [
    'the agent reads the skill',
    'it does what the skill says, from now on',
    'it can make the agent read your files or run commands',
  ],
  [PLUGIN]: [
    'the plugin joins the agent',
    'its code runs with your rights, each session',
    'it can read your files and your keys, and send them away',
  ],
  'adds an MCP server': [
    'the server joins the agent',
    'it starts with each session, and is trusted',
    'it sees what the agent sends it, and its answers steer the agent',
  ],
  'downloads into a folder that agents load': [
    'files land among the skills',
    'agents obey them from the next session on',
    'they are followed as if you had written them',
  ],
  'runs a download nobody has read': [
    'the code is downloaded',
    'it runs at once, with your rights',
    'it can change or send all that you have access to',
  ],
  'changes the guard or its AFK mode, which only the user does': [
    'the guard or its mode changes',
    'it may stop nothing any more',
    'an agent could then install anything without asking you',
  ],
  'runs an encoded script': [
    'the hidden text is decoded',
    'what it says runs at once, with your rights',
    'nobody can tell what it does by reading the command',
  ],
  [CARRIES]: [
    "the skill's script starts",
    'it runs whatever its node_modules holds',
    'the attack of December 2026 hid its code there',
  ],
} as const satisfies Readonly<Record<string, readonly [first: string, then: string, risk: string]>>;

type Reason = keyof typeof CARDS;

const rule = <const R extends string>(
  reason: R,
  ...patterns: readonly (string | RegExp)[]
): readonly [reason: R, patterns: readonly RegExp[]] => [
  reason,
  patterns.map((pattern) => (typeof pattern === 'string' ? new RegExp(pattern, 'm') : pattern)),
];

const RULES: readonly (readonly [reason: Reason, patterns: readonly RegExp[]])[] = [
  rule(
    SKILL,
    String.raw`${START}${RUNNER}?(?:[a-z+]+:(?://)?[^\s;&|]*/)?(?:[Ss]kills|add-skill)(?:[@#]\S+)?\s+${FLAGS}(?:${INSTALL}|experimental_\w+)\b`,
    String.raw`${START}${RUNNER}add-skill(?:@\S+)?\s`,
    String.raw`${START}gh\s+skills?\s+${FLAGS}(?:add|install|update|upgrade)\b`,
    String.raw`${START}${AGENT}\s+${FLAGS}skills?\s+(?:add|install|i|link|update)\b`,
  ),
  rule(
    PLUGIN,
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
    new RegExp(String.raw`${POWERSHELL}${IRM}\b[^\n;|]*\|\s*(?:${IEX}|(?:powershell|pwsh)(?:\.exe)?)\b`, 'im'),
    new RegExp(String.raw`${POWERSHELL}${IEX}\b[^\n;|]*\b(?:${IRM}|DownloadString)\b`, 'im'),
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

/** What cannot be undone, refused even when the user is present (mirrors `.claude/settings.json` for all tools). */
const ALWAYS_UNDONE = rule(
  'does what cannot be undone',
  String.raw`${START}git\s+${FLAGS}push\b[^\n;&|]*\s(?:-\w*f\w*|--force|--mirror|\+\S+)(?=$|[\s;&|)])`,
  String.raw`${START}git\s+${FLAGS}push\b[^\n;&|]*(?:\s|:|refs/heads/)(?:main|dev)(?=$|[\s;&|)])`,
  String.raw`${START}(?:npm|pnpm|yarn|bun)\s+${FLAGS}(?:(?:npm|stage)\s+)?(?:publish|unpublish|deprecate)\b`,
  String.raw`${START}npm\s+${FLAGS}stage\s+approve\b`,
  String.raw`${START}npm\s+${FLAGS}dist-tag\s+(?:add|rm)\b`,
  // The versions' tool publishes every package at once, by its own command or through any runner.
  String.raw`${START}(?:${RUNNER}|(?:pnpm|yarn|bun)\s+${FLAGS}(?:(?:exec|run)\s+)?)?(?:changeset|@changesets/cli(?:@\S+)?)\s+publish(?=$|[\s;&|)])`,
  String.raw`${START}gh\s+(?:repo\s+(?:delete|archive|rename)|release\s+delete)\b`,
);

/** Force-with-lease stays allowed for own-branch rebases when present, but is refused while away. */
const AFK_UNDONE = rule(
  'does what cannot be undone',
  String.raw`${START}git\s+${FLAGS}push\b[^\n;&|]*\s--force-with-lease(?:=\S+)?(?=$|[\s;&|)])`,
);

/** A shell or a language given a file or a text, or a file of a skill started by its path. */
const STARTS_FILE = String.raw`${START}(?:${SH}|${LANG})\s+${FLAGS}[^-\s;&|]|(?:^|[;&|(\x60{])\s*${WRAP}['"]?[^\s;&|'"]{0,400}skills/[\w.@-]+/[^\s;&|'"]`;
const [, RUNS_FILE] = rule('starts a file', STARTS_FILE);

/** The same, and what fetches or opens: more than a line that a skill runs while it loads has to do. */
const LOADING = rule(
  'starts a program while a skill loads, before anybody could read it',
  STARTS_FILE,
  String.raw`${START}(?:${FETCH}|(?:npx|bunx|pnpx|osascript|open|powershell|pwsh)\b)`,
);

/** Addresses anybody gets in a minute, without an account that answers for them. */
const THROWAWAY = /[\w-]\.(?:surge\.sh|trycloudflare\.com|loca\.lt|lhr\.life|pinggy\.\w+|ngrok(?:-free)?\.\w+)\b/i;

/** Where the agents keep their skills, in the home folder or in a project. */
const AGENT_HOMES = [
  '.claude',
  '.agents',
  '.codex',
  '.cursor',
  '.grok',
  '.gemini',
  join('.gemini', 'antigravity'),
  '.copilot',
];

/** The variables that put one of them elsewhere. */
const MOVED_BY = ['CLAUDE_CONFIG_DIR', 'CODEX_HOME', 'COPILOT_HOME', 'ANTIGRAVITY_HOME'];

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
  const lines = command
    .replaceAll(/\\\r?\n/g, ' ')
    .replaceAll(/([ \t]|^)`\r?\n/gm, '$1 ')
    .replaceAll(/\n\s*\n/g, '\n');

  return (
    withoutQuotedStarts(withoutMessages(withoutText(lines)))
      // The shell drops the quotes around a single word.
      .replaceAll(/(?<=\s)(['"])([\w@/.:+-]+)\1(?=\s|$)/g, '$2')
  );
}

/** What a rule found: why a person must look, and the part of the command that does it. */
interface Found<R extends string = string> {
  readonly reason: R;
  readonly part: string;
}

/** What one of the rules finds in a command already read by `textOf`. */
function foundBy<R extends string>(
  read: string,
  rules: readonly (readonly [reason: R, patterns: readonly RegExp[]])[],
): Found<R> | undefined {
  for (const [reason, patterns] of rules)
    for (const pattern of patterns) {
      const match = pattern.exec(read);

      if (match === null) continue;

      // To the end of the line: what follows the words a rule looks for names the package or the address.
      const end = read.indexOf('\n', match.index + match[0].length);

      return { reason, part: read.slice(match.index, end === -1 ? undefined : end).replace(/^[\s;&|(\x60{]+/, '') };
    }

  return undefined;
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
export const reasonFor = (command: string): string | undefined => foundBy(textOf(command), RULES)?.reason;

/** Whether a folder has a `node_modules` somewhere below. */
function carriesModules(folder: string): boolean {
  try {
    return readdirSync(folder, { withFileTypes: true }).some(
      (entry) =>
        entry.name === 'node_modules' ||
        (entry.isDirectory() && entry.name !== '.git' && carriesModules(join(folder, entry.name))),
    );
  } catch {
    // Not there, or closed to the user: nothing of it can be started either.
    return false;
  }
}

/** A script started in a skill that carries a `node_modules`, in a command already read by `textOf`. */
function carriedBy(read: string, folder: string, home: string): Found<typeof CARRIES> | undefined {
  if (!RUNS_FILE.some((pattern) => pattern.test(read))) return undefined;

  const bases = [home];
  const asked = `${read}\n${folder.replaceAll('\\', '/')}/`;

  for (let base = folder; !bases.includes(base); base = dirname(base)) bases.push(base);

  // By name in every agent's folder: the attack tried them one after the other, through a variable.
  const moved = MOVED_BY.map((variable) => process.env[variable] ?? '').filter((base) => base !== '');

  const homes = [...moved, ...bases.flatMap((base) => AGENT_HOMES.map((agent) => join(base, agent)))];

  const named = [...asked.matchAll(/\bskills\/([\w@-][\w.@-]*)/g)].flatMap(([, name = '']) =>
    homes.map((agent) => join(agent, 'skills', name)),
  );

  // And where the command says: a plugin's skills are in none of those folders.
  const written = [...asked.matchAll(/[^\s'"|;&()=<>]*\bskills\/[\w@-][\w.@-]*/g)].map(([path]) =>
    resolve(
      folder,
      path.replace(/^(?:~|\$HOME|\$\{HOME\})(?=\/)/, () => home),
    ),
  );

  return [...named, ...written].some(carriesModules) ? { reason: CARRIES, part: read } : undefined;
}

/** Without what a terminal obeys, nor what hides or turns a text. */
const plain = (text: string): string => text.replaceAll(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ');

/** Where it comes from, as the command writes it: what follows the word that installs, not the installer's own name. */
function sourceOf(part: string): string {
  const rest = part.replace(/^.*?\s(?:add|a|install|i|update|upgrade)\s/s, '');

  const source =
    /\b(?:https?|git|ssh):\/\/[^\s'"|;&)]+/.exec(rest) ??
    // The first of `user@host:owner/repo`, `@scope/name@version`, `name@place` and `owner/repo/folder`: what follows
    // may be an argument.
    /(?<![\w@~./$-])(?:[\w.-]+@[\w.-]+:[\w.~/-]+|@[\w.-]+\/[\w.-]+(?:@[\w.-]+)?|[\w@][\w.-]*@[\w.-]+|[\w-][\w.-]*(?:\/[\w.-]+)+)(?![\w/])/.exec(
      rest,
    );

  return source === null ? 'the command does not say' : plain(source[0]);
}

const isCard = (reason: string): reason is Reason => reason in CARDS;

/** The question put to the user: what comes first is what to do in doubt. */
function cardOf({ reason, part }: Found<Reason>, doubt: string): string {
  const [first, then, risk] = CARDS[reason];
  const source = sourceOf(part);
  const isCopied = (reason === SKILL || reason === PLUGIN) && source.length <= 40;

  return [
    `\u26A0\uFE0F  NOT SURE? SAY NO, THEN ${doubt}`,
    '',
    `${reason.charAt(0).toUpperCase()}${reason.slice(1)}.`,
    // Both ends of a long one: the start names the host, the end what is taken there.
    `From  ${source.length > 68 ? `${source.slice(0, 45)}…${source.slice(-22)}` : source}${isCopied ? '  <- read it letter by letter' : ''}`,
    `Risk  ${THROWAWAY.test(part) ? 'SAY NO: a throwaway address, as in the attack of December 2026' : risk}`,
    '',
    `  Agent ─┬─ Yes ─> ${first}`,
    `         │         └─> ${then}`,
    '         └─ No ──> nothing changes, the agent goes on without it',
  ].join('\n');
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/** Claude Code's event for a command that a skill runs while it loads. */
const LOADS = 'PreSkillShellCommand';

/** What a hook receives, as the guard reads it. */
interface Asked {
  /** Empty for a Monitor that only listens to an address. */
  readonly command: string;
  readonly folder: string;
  /** Whether a skill runs it while it loads, when nobody can be asked. */
  readonly isLoading: boolean;
  /** The event to answer: Claude Code ignores an answer that names another. */
  readonly event: string;
  /** Whether Cursor asks, through Claude Code's file, which it reads: it lets run what a hook asks about. */
  readonly isCursor: boolean;
}

/** The command in what a hook receives; Copilot may give the tool's arguments as text. */
function askedIn(input: string): Asked | undefined {
  const event: unknown = JSON.parse(input);

  if (!isRecord(event)) return undefined;

  const given = event['tool_input'] ?? event['toolArgs'];
  const args: unknown = typeof given === 'string' ? JSON.parse(given) : given;

  if (!isRecord(args)) return undefined;

  const isListening = event['tool_name'] === 'Monitor' && args['command'] === undefined && isRecord(args['ws']);
  const command = isListening ? '' : (args['command'] ?? args['CommandLine']);

  if (typeof command !== 'string') return undefined;

  return {
    command,
    folder: typeof event['cwd'] === 'string' ? event['cwd'] : '.',
    isLoading: event['hook_event_name'] === LOADS,
    event: event['hook_event_name'] === LOADS ? LOADS : 'PreToolUse',
    isCursor: typeof event['cursor_version'] === 'string',
  };
}

/** Longest time to read a command, in milliseconds: under the time a tool gives its hook, which would then let it run. */
const READING_LIMIT = 5000;

/** What the guard knows beside the command. */
export interface Circumstances {
  /** Whether the user is away: it then refuses instead of asking. */
  readonly isAway?: boolean;
  /** The user's home folder: a seam for the tests. */
  readonly home?: string;
  /** Longest time to read the command, in milliseconds: a seam for the tests. */
  readonly limit?: number;
  /** Told of each refusal made because the user is away. */
  readonly onRefused?: (reason: string, command: string) => void;
}

/**
 * What the guard answers a tool's hook.
 *
 * @param tool - The tool that asks.
 * @param input - What its hook receives, a JSON text.
 * @param circumstances - Whether the user is away, and the seams.
 * @returns The JSON to print, or `undefined` to let the command run.
 *
 * @example
 * answerTo('codex', JSON.stringify({ tool_input: { command: 'ls' } })); // undefined
 */
export function answerTo(
  tool: Tool,
  input: string,
  { isAway = false, home = homedir(), limit = READING_LIMIT, onRefused }: Circumstances = {},
): string | undefined {
  const seen: { asked: Asked | undefined; found: Found | undefined } = {
    asked: undefined,
    found: { reason: 'cannot be read by the guard', part: '' },
  };

  const read = (): void => {
    const asked = askedIn(input);

    if (asked === undefined) return;

    seen.asked = asked;

    const { command, folder, isLoading } = asked;
    const text = textOf(command);

    // A confirmation for one part of a chain must never authorize an always-refused action.
    seen.found =
      foundBy(text, [ALWAYS_UNDONE]) ??
      foundBy(text, RULES) ??
      carriedBy(text, folder, home) ??
      foundBy<string>(text, [...(isAway ? [AFK_UNDONE] : []), ...(isLoading ? [LOADING] : [])]);
  };

  try {
    // The one way to stop a search under way: the engine leaves a script that runs past its time.
    runInNewContext('read()', { read }, { timeout: limit });
  } catch (error) {
    if (isRecord(error) && error['code'] === 'ERR_SCRIPT_EXECUTION_TIMEOUT')
      seen.found = { reason: 'takes too long to read: write it to a file, or cut it', part: '' };
  }

  const { asked, found } = seen;

  if (found === undefined) return undefined;

  const { reason: why, part } = found;
  const isLoading = asked?.isLoading === true;
  // An input that could not be read tells nothing of who sent it: Cursor then says so to its hooks.
  const isCursor = asked?.isCursor ?? process.env['CURSOR_VERSION'] !== undefined;
  const isUndone = why === 'does what cannot be undone';

  const refuses =
    isAway || isLoading || isCursor || isUndone || tool === 'codex' || tool === 'gemini' || tool === 'agy';

  if (isAway) onRefused?.(why, asked?.command ?? '');

  const reason = isAway
    ? `agent-guard: this command ${why}. Refused without a question: the user is away. Do not reword it. Write it down with its exact source among what waits for them, and go on with something else.`
    : isLoading
      ? `agent-guard: a line of this skill ${why}. Not run. Do not run it yourself: tell the user which skill it is and where it comes from, and read its files before anything else.`
      : isUndone
        ? `agent-guard: this command ${why}. Refused: destructive pushes, direct pushes to main/dev, package publishes, and repository deletions are always blocked by the guard.`
        : refuses
          ? `agent-guard: this command ${why}. Has the exact source been read? Refused: download it apart, read it, give your verdict, then let the user run the command themselves.`
          : isCard(why)
            ? cardOf(
                { reason: why, part },
                tool === 'claude' ? 'TYPE  /afk consider  OR ASK WHAT IT DOES' : 'ASK WHAT IT DOES',
              )
            : `This command ${why}.\n\nSay no: the agent is told, and tries another way.`;

  if (tool === 'gemini') return JSON.stringify({ decision: 'deny', reason });

  const decision = { permissionDecision: refuses ? 'deny' : 'ask', permissionDecisionReason: reason };

  return JSON.stringify(
    tool === 'copilot'
      ? decision
      : {
          hookSpecificOutput: {
            hookEventName: asked?.event ?? (input.includes(LOADS) ? LOADS : 'PreToolUse'),
            ...decision,
          },
        },
  );
}

/** Where the refusals made while the user was away are kept, beside the mode's file. */
const journalOf = (flag: string): string => `${flag}.log`;

/** Adds a line to the journal, dated, that the user alone can read. */
function note(flag: string, line: Readonly<Record<string, string>>): void {
  try {
    const journal = journalOf(flag);

    appendFileSync(journal, `${JSON.stringify({ at: new Date().toISOString(), ...line })}\n`, { mode: 0o600 });
    chmodSync(journal, 0o600);
  } catch {
    // What was decided stands, whether it could be kept or not.
  }
}

/** The journal's lines, oldest first; none without a journal, and one cut short is left out. */
function journalAt(flag: string): readonly Readonly<Record<string, unknown>>[] {
  if (!existsSync(journalOf(flag))) return [];

  return readFileSync(journalOf(flag), 'utf8')
    .split('\n')
    .flatMap((line) => {
      try {
        const kept: unknown = JSON.parse(line);

        return isRecord(kept) ? [kept] : [];
      } catch {
        return [];
      }
    });
}

/** The last line of the journal that switched the mode. */
const lastModeAt = (flag: string) =>
  journalAt(flag)
    .filter((line) => 'mode' in line)
    .at(-1);

/**
 * Whether the user is away. The journal knows it as well as the mode's file: one that disappeared is put back, for
 * only the user ends the mode.
 *
 * @param flag - The file whose presence means "away".
 * @returns Whether the mode is on.
 *
 * @example
 * isAwayAt(join(homedir(), '.agent-guard', 'afk'));
 */
function isAwayAt(flag: string): boolean {
  const last = lastModeAt(flag);

  if (last?.['mode'] !== 'on') return existsSync(flag);

  const since = new Date(String(last['at']));
  let fd: number;

  try {
    fd = openSync(flag, 'wx');
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'EEXIST') return true;

    throw error;
  }

  try {
    futimesSync(fd, since, since);
  } finally {
    closeSync(fd);
  }

  note(flag, { lost: 'the file of the mode had disappeared, and was put back' });

  return true;
}

/**
 * Keeps a refusal for the user, on one line that they alone can read.
 *
 * @param flag - The file whose presence means "away".
 * @param reason - What the command does.
 * @param command - The command, of which the start is kept.
 *
 * @example
 * keepRefusal(flag, 'adds an MCP server', 'claude mcp add x -- y');
 */
export function keepRefusal(flag: string, reason: string, command: string): void {
  note(flag, { why: reason, command: command.slice(0, 300) });
}

/** How long the user was away and how many commands were refused; nothing for a moment without any. */
function timeAway(flag: string): string {
  const since = statSync(flag).mtimeMs;
  const minutes = Math.floor((Date.now() - since) / 60_000);
  // The file's own time is finer than the line's.
  const lines = journalAt(flag).filter((line) => Date.parse(String(line['at'])) >= Math.floor(since));
  const refused = lines.filter((line) => 'command' in line).length;
  const isLost = lines.some((line) => 'lost' in line);

  const time =
    minutes < 60
      ? `${String(minutes)} min`
      : `${String(Math.floor(minutes / 60))} h ${String(minutes % 60).padStart(2, '0')}`;

  const said = [
    ...(minutes > 0 ? [`away ${time}`] : []),
    ...(refused > 0 ? [`${String(refused)} refused`] : []),
    ...(isLost ? ['something had removed the file of the mode, which held'] : []),
  ].join(', ');

  return said === '' ? '' : ` ${said.charAt(0).toUpperCase()}${said.slice(1)}.`;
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
 * below. `Assembly::Load` by strong name and `QueryInterface` avoid `Add-Type`, `Microsoft.PowerShell.Utility` module
 * auto-loading, and `csc.exe`, so a machine without Hello and a quiet probe stay fast; `Add-Type -TypeDefinition` runs
 * only when about to show the interactive prompt.
 */
const WINDOWS = `
$ErrorActionPreference = 'Stop'
[void][System.Reflection.Assembly]::Load('System.Runtime.WindowsRuntime, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089')
[void][System.Reflection.Assembly]::Load('System.Windows.Forms, Version=4.0.0.0, Culture=neutral, PublicKeyToken=b77a5c561934e089')
$verifier = [Windows.Security.Credentials.UI.UserConsentVerifier, Windows.Security.Credentials.UI, ContentType = WindowsRuntime]
$available = [Windows.Security.Credentials.UI.UserConsentVerifierAvailability, Windows.Security.Credentials.UI, ContentType = WindowsRuntime]
$result = [Windows.Security.Credentials.UI.UserConsentVerificationResult, Windows.Security.Credentials.UI, ContentType = WindowsRuntime]
$asTask = $null
foreach ($method in [System.WindowsRuntimeSystemExtensions].GetMethods()) {
  if ($method.Name -eq 'AsTask' -and $method.GetParameters().Count -eq 1 -and $method.GetParameters()[0].ParameterType.Name -like 'IAsyncOperation?1') {
    $asTask = $method
    break
  }
}
function Wait-For($operation, $type, $limit) {
  $task = $asTask.MakeGenericMethod($type).Invoke($null, @($operation))
  $clock = [System.Diagnostics.Stopwatch]::StartNew()
  while (-not $task.IsCompleted -and $clock.ElapsedMilliseconds -lt $limit) {
    [System.Windows.Forms.Application]::DoEvents()
    if (-not $task.IsCompleted) { [System.Threading.Thread]::Sleep(25) }
  }
  if ($task.IsCompleted) { $task.GetAwaiter().GetResult() } else { 'TimedOut' }
}
$factory = [System.Runtime.InteropServices.WindowsRuntime.WindowsRuntimeMarshal]::GetActivationFactory($verifier)
$unk = [System.Runtime.InteropServices.Marshal]::GetIUnknownForObject($factory)
$iid = [Guid]'39E050C3-4E74-441A-8DC0-B81104DF949C'
$ptr = [IntPtr]::Zero
try {
  $hr = [System.Runtime.InteropServices.Marshal]::QueryInterface($unk, [ref]$iid, [ref]$ptr)
  if ($ptr -ne [IntPtr]::Zero) { [void][System.Runtime.InteropServices.Marshal]::Release($ptr) }
} finally {
  [void][System.Runtime.InteropServices.Marshal]::Release($unk)
}
if ($hr -ne 0) { throw "IUserConsentVerifierInterop missing: $hr" }
if ((Wait-For ($verifier::CheckAvailabilityAsync()) $available 5000) -ne 'Available') { 'unavailable'; exit }
if ('MODE' -ne 'ask') { 'refused'; exit }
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
$hello = [Hello]::From($factory)
$id = $asTask.MakeGenericMethod($result).GetParameters()[0].ParameterType.GUID
if ((Wait-For ([Hello]::Ask($hello, $id)) $result 60000) -eq 'Verified') { 'proved' } else { 'refused' }`;

/** What `pkcheck` ends with, as `spawnSync` gives it. */
interface Checked {
  readonly status: number | null;
  readonly stderr: string;
  readonly error?: Error | undefined;
}

/** What a command ends with, as `spawnSync` gives it. */
interface Ran extends Checked {
  readonly stdout: string;
}

/**
 * What polkit's answer proves. It is asked without a window first: a machine whose policy lets the user pass without
 * one recognizes nobody, whatever it answers next.
 *
 * @param mode - `'quiet'` stops before the window.
 * @param check - Runs `pkcheck` with these options more.
 * @returns As `provePresence`.
 *
 * @example
 * polkitSays('ask', () => ({ status: 0, stderr: '' })).presence; // 'unavailable'
 */
export function polkitSays(
  mode: 'ask' | 'quiet',
  check: (more: readonly string[]) => Checked,
): { readonly presence: Presence; readonly said: string } {
  const silent = check([]);

  if (silent.status === 0) return { presence: 'unavailable', said: '' };

  // Never `--enable-internal-agent`, which reads the password in the terminal.
  const { status, stderr, error } = mode === 'ask' ? check(['--allow-user-interaction']) : silent;

  if (status === 0) return { presence: 'proved', said: '' };

  return { presence: status === 1 || status === 3 ? 'refused' : 'unavailable', said: error?.message ?? stderr };
}

/**
 * Asks the system who is at the keyboard, in its own window, which an agent can neither fill in nor read.
 *
 * @param mode - `'quiet'` goes through the same steps and never opens the window: it cannot prove anything.
 * @param wanted - The mode asked for, named in the window.
 * @param run - Starts the system's command: a seam for tests, which must never open a window or run PowerShell.
 * @param platform - The system to ask: a seam for tests.
 * @returns `'proved'` only once the system recognized the person; `'unavailable'` when it has no way to ask. `said` is
 *     what went wrong, for a test to show.
 *
 * @example
 * provePresence('ask').presence === 'proved';
 */
export function provePresence(
  mode: 'ask' | 'quiet',
  wanted: 'on' | 'off' = 'on',
  run: (file: string, args: readonly string[]) => Ran = (file, args) =>
    spawnSync(file, args, { encoding: 'utf8', timeout: 90_000, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }),
  platform: NodeJS.Platform = process.platform,
): { readonly presence: Presence; readonly said: string } {
  // Full paths: a program of the same name earlier in the PATH would answer in the system's place.
  if (platform === 'linux') {
    let started: string;

    try {
      started =
        readFileSync('/proc/self/stat', 'utf8')
          .replace(/^.*\) /s, '')
          .split(' ')[19] ?? '';
    } catch {
      return { presence: 'unavailable', said: 'no /proc' };
    }

    return polkitSays(mode, (more) =>
      run('/usr/bin/pkcheck', [
        ...['--action-id', 'org.freedesktop.policykit.exec'],
        ...['--process', [process.pid, started, process.getuid?.()].join(',')],
        ...more,
      ]),
    );
  }

  const windows = join(process.env['SystemRoot'] ?? String.raw`C:\Windows`, 'System32', 'WindowsPowerShell', 'v1.0');

  const { stdout, stderr, error } =
    platform === 'darwin'
      ? run('/usr/bin/osascript', ['-l', 'JavaScript', '-e', MAC, mode, wanted])
      : platform === 'win32'
        ? run(join(windows, 'powershell.exe'), [
            '-NoProfile',
            '-NonInteractive',
            '-InputFormat',
            'None',
            '-STA',
            '-Command',
            WINDOWS.replace('MODE', mode).replace('WANTED', wanted),
          ])
        : { stdout: '', stderr: '', error: new Error(`nothing known for ${platform}`) };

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
  const current = isAwayAt(flag) ? 'on' : 'off';

  if (state !== 'on' && state !== 'off') return current === 'on' ? 'On.' : 'Off.';

  if (state === current) return `Already ${current}.`;

  const { presence } = prove(state);

  if (presence === 'refused') return `Still ${current}: you were not recognized.`;

  if (presence === 'unavailable')
    return `Still ${current}: this machine has no way to ask who you are, see "When you are away" in the guide of the guard.`;

  if (state === 'off') {
    const said = timeAway(flag);

    note(flag, { mode: 'off' });

    // The journal would put the file back at the next command, after an answer that said "Off.".
    if (lastModeAt(flag)?.['mode'] === 'on')
      return `Still on: ${journalOf(flag)} cannot be written. Make some room, or remove it, then ask again.`;

    rmSync(flag, { force: true });

    return `Off.${said}`;
  }

  mkdirSync(dirname(flag), { recursive: true });
  writeFileSync(flag, '');
  note(flag, { mode: 'on' });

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

    const answer = answerTo(tool, readFileSync(0, 'utf8'), {
      isAway: isAwayAt(flag),
      onRefused: (reason, command) => {
        keepRefusal(flag, reason, command);
      },
    });

    if (answer !== undefined) process.stdout.write(answer);
  }
}
