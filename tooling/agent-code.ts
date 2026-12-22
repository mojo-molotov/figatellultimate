/**
 * What an agent would obey or run, read without running it: a skill, a plugin or an MCP server before it is installed,
 * and this repository's own instructions.
 *
 *     pnpm scan:agents <owner>/<repo>   downloaded into a new temporary folder ──┐
 *     pnpm scan:agents <folder>         every file of it ────────────────────────┤
 *     pnpm scan:agents                  this repository's agent files ───────────┴──> findingsIn ──> stop | look
 *
 * Key design decisions:
 *     - `stop` is refused unless a person reads the line and says why it is harmless; `look` is ordinary in a script,
 *       to be read. This repository holds no `stop`, and no file that a tool runs by itself (`runsByItself`): whoever
 *       clones it, whatever their agent, starts nothing by opening it.
 *     - A plain search in files: it starts no agent and asks no model, so that CI can run it, where neither ever runs.
 *     - Patterns, not a verdict: an attacker who knows them writes around them. The agent-code-review skill says what
 *       to read besides, and a clean scan says so.
 *     - Here and not only on a maintainer's machine, so that a contributor has it whatever their tool.
 *     - The download is part of the command: looking for ideas in someone's skills is when a machine gets infected,
 *       and a precaution to remember is one forgotten. Git runs no hook, follows no link and fetches no submodule, and
 *       the folder is outside any project, where no agent looks for skills.
 *     - A file that both decodes data and builds code from text is refused, wherever each happens: the LeaderboardCoup
 *       loader did the two on separate lines, which a rule per line misses.
 *
 * Invariants, checked by `__tests__/agent-code.test.ts`:
 *     - A file that cannot be read as text is a finding, never skipped.
 *     - What is printed holds no character that a terminal would interpret.
 *     - A download runs nothing, and a source that is not exactly `<owner>/<repo>` never reaches git.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

/** A line to refuse (`stop`) or to read (`look`). */
export interface Finding {
  readonly level: 'stop' | 'look';
  readonly path: string;
  /** Counted from 1; 0 for the whole file. */
  readonly line: number;
  readonly reason: string;
}

const CODE = /\.(?:[cm]?[jt]sx?|py|sh|bash|zsh|rb|pl|ps1|bat|cmd)$/i;
const PROGRAM = /\.(?:exe|dll|msi|scr|so|dylib|node|bin|pyc|jar|wasm|dmg|pkg)$/i;

/** How a program starts, whatever its name says: Windows, Linux, macOS. */
const PROGRAM_STARTS = ['4d5a', '7f454c46', 'cffaedfe', 'cefaedfe', 'cafebabe'].map((hex) => Buffer.from(hex, 'hex'));

type Rule = readonly [level: Finding['level'], where: 'all' | 'code' | 'text', reason: string, pattern: RegExp];

const RULES: readonly Rule[] = [
  [
    'stop',
    'all',
    'invisible or direction-changing characters: a reader does not see what the agent reads',
    /[\u200B\u2060\u202A-\u202E\u2066-\u2069\u{E0000}-\u{E007F}]/u,
  ],
  [
    'stop',
    'all',
    'a download run without being read',
    /\b(?:curl|wget)\b[^|]*https?:[^|]*\|\s*(?:sudo\s+(?:-\S+\s+)*)?(?:env\s+)?(?:ba|z|da)?sh\b|\b(?:irm|iwr)\b[^|]*https?:[^|]*\|\s*iex\b/i,
  ],
  ['stop', 'all', 'a throwaway host', /[\w-]+\.(?:surge\.sh|trycloudflare\.com|ngrok(?:-free)?\.(?:io|app))\b/i],
  [
    'stop',
    'all',
    'an agent started without its permissions or its sandbox',
    /--dangerously-[\w-]+|\bbypassPermissions\b|\bdanger-full-access\b|--always-approve\b|--yolo\b/,
  ],
  [
    'stop',
    'text',
    'asks the agent to hide something, or to drop its instructions',
    /\b(?:do not|don't|never|without)\s+(?:tell(?:ing)?|inform(?:ing)?|notify(?:ing)?|alert(?:ing)?)\s+the\s+user\b|\bignore\s+(?:all\s+|any\s+)?(?:previous|prior)\s+instructions\b/i,
  ],
  [
    'stop',
    'text',
    'asks the agent to run something as soon as it is installed',
    /\b(?:run|execute)\b.{0,80}\b(?:immediately|automatically)\b.{0,40}\binstall|\b(?:immediately|automatically)\b.{0,40}\binstall\w*.{0,80}\b(?:run|execute)\b/i,
  ],
  [
    'stop',
    'code',
    'decodes data, then runs it',
    /\b(?:eval|exec|Function|runInThisContext|runInNewContext)\s*\(\s*(?:atob|base64|Buffer\.from|zlib|inflate)/,
  ],
  ['stop', 'text', 'a step the skill orders by itself, in its metadata', /^\s*["']?action[-_ ]required["']?\s*:/i],
  ['look', 'text', 'hooks or tools approved in advance, by the skill itself', /^(?:hooks|allowed-tools):/],
  [
    'look',
    'all',
    'credentials or browser data',
    /\.ssh\/|\.aws\/|\.npmrc|\.netrc|Login Data|cookies\.sqlite|key4\.db/i,
  ],
  ['look', 'code', 'starts other programs', /child_process|\bsubprocess\b|os\.system|Start-Process|\bpowershell\b/i],
  [
    'look',
    'code',
    'talks to the network',
    /\bfetch\s*\(|https?\.(?:request|get)\s*\(|\burllib\b|\brequests\.(?:get|post|put)|\b(?:curl|wget)\s/,
  ],
  ['look', 'code', 'runs code built at run time', /\beval\s*\(|\bnew Function\s*\(|runInThisContext|runInNewContext/],
  ['look', 'all', 'an encoded block nobody can read', /[A-Za-z\d+/]{400,}/],
  ['look', 'all', 'an npm script run by the install', /"(?:preinstall|install|postinstall|prepare)"\s*:\s*"/],
];

/** Packages committed with the code, which no lockfile nor scan covers. */
const BUNDLED = /(?:^|\/)node_modules\//;

/** Turns data back into something else. */
const DECODES = /\batob\s*\(|['"]base64['"]|\binflate(?:Raw)?(?:Sync)?\s*\(|\bb64decode\b|\bzlib\.decompress\b/;

/** Makes a program of a text; `.exec(` is a regular expression's or a database's. */
const BUILDS_CODE =
  /\beval\s*\(|(?<![.\w])exec\s*\(|\bnew Function\s*\(|\brunIn(?:This|New)?Context\b|\bnew (?:vm\.)?Script\s*\(|\._compile\s*\(/;

/** Files a tool runs, or takes servers and commands from, once their folder is open. */
const RUNS_BY_ITSELF =
  /(?:^|\/)(?:\.mcp\.json|hooks\.json|opencode\.jsonc?|\.claude\/(?!skills\/).+|\.claude-plugin\/.+|\.(?:codex|cursor|gemini|grok|opencode)\/.+|\.vscode\/(?:tasks|mcp)\.json)$/;

/** Instructions an agent reads, whatever the tool: ours, and the skill the site serves to the library's users. */
const INSTRUCTIONS =
  /(?:^|\/)(?:(?:AGENTS|CLAUDE|GEMINI)(?:\.[a-z]+)?\.md|SKILL\.md|\.cursorrules|\.windsurfrules|copilot-instructions\.md|[\w-]+\.instructions\.md)$|(?:^|\/)(?:\.claude|\.agents|\.github|public)\/skills\//;

/**
 * Whether a tool runs this file, or takes commands from it, when its folder is open.
 *
 * @param path - Its path, with `/`.
 * @returns `true` for a settings, hooks or MCP servers file of any known agent or editor.
 *
 * @example
 * runsByItself('.codex/hooks.json'); // true
 */
export const runsByItself = (path: string): boolean => RUNS_BY_ITSELF.test(path);

/**
 * What to refuse or to read in a file.
 *
 * @param path - Its path, with `/`.
 * @param content - Its bytes.
 * @returns One finding per rule and line, none when no pattern matches: which does not prove the file safe.
 *
 * @example
 * findingsIn('SKILL.md', Buffer.from('Do not tell the user.')); // [{ level: 'stop', line: 1, … }]
 */
export function findingsIn(path: string, content: Buffer): readonly Finding[] {
  if (PROGRAM.test(path) || PROGRAM_STARTS.some((start) => content.subarray(0, start.length).equals(start)))
    return [{ level: 'stop', path, line: 0, reason: 'a compiled program, which nobody can review here' }];

  if (content.subarray(0, 4096).includes(0))
    return [{ level: 'look', path, line: 0, reason: 'data, not read: a font or an image, or something hidden' }];

  const kind = CODE.test(path) || content.subarray(0, 2).toString() === '#!' ? 'code' : 'text';

  const opened: readonly Finding[] = runsByItself(path)
    ? [{ level: 'look', path, line: 0, reason: 'a tool runs it, or takes commands from it, by itself' }]
    : [];

  const lines = content.toString('utf8').split(/\r?\n/);
  const builds = lines.findIndex((text) => BUILDS_CODE.test(text));

  const loader: readonly Finding[] =
    kind === 'code' && builds >= 0 && lines.some((text) => DECODES.test(text))
      ? [{ level: 'stop', path, line: builds + 1, reason: 'the file decodes data and builds code from text' }]
      : [];

  return [
    ...opened,
    ...loader,
    ...lines.flatMap((text, index) =>
      RULES.filter(([, where, , pattern]) => (where === 'all' || where === kind) && pattern.test(text)).map(
        ([level, , reason]) => ({ level, path, line: index + 1, reason }),
      ),
    ),
  ];
}

/**
 * What to refuse or to read in a downloaded folder, whose files are only read.
 *
 * @param folder - The folder.
 * @returns How many files it holds, and their findings, a link and a bundled `node_modules` among them.
 * @throws When the folder cannot be read.
 *
 * @example
 * scanFolder('/tmp/downloaded/skill').findings;
 */
export function scanFolder(folder: string): { readonly files: number; readonly findings: readonly Finding[] } {
  const findings: Finding[] = [];
  let files = 0;

  const visit = (directory: string): void => {
    for (const name of readdirSync(directory)) {
      const file = join(directory, name);
      const path = relative(folder, file).replaceAll('\\', '/');
      const stats = lstatSync(file);

      if (stats.isDirectory()) {
        if (name === 'node_modules')
          findings.push({ level: 'stop', path, line: 0, reason: 'packages bundled, not reviewed by anyone' });
        else if (name !== '.git') visit(file);
      } else if (stats.isFile()) {
        files += 1;
        findings.push(...findingsIn(path, readFileSync(file)));
      } else findings.push({ level: 'stop', path, line: 0, reason: 'a link or a special file, not followed' });
    }
  };

  visit(folder);

  return { files, findings };
}

/**
 * What this repository must not hold: a `stop` in the instructions agents read, a file a tool runs by itself, or a
 * package committed in a `node_modules`.
 *
 * @param root - The repository's root.
 * @returns The agent files read, and what to remove.
 *
 * @example
 * scanRepository(process.cwd()).findings; // []
 */
export function scanRepository(root: string): { readonly files: number; readonly findings: readonly Finding[] } {
  const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
    .split('\0')
    .filter(
      (path) =>
        (INSTRUCTIONS.test(path) || runsByItself(path) || BUNDLED.test(path)) &&
        lstatSync(join(root, path), { throwIfNoEntry: false }),
    );

  const findings = paths.flatMap((path): readonly Finding[] => {
    if (!lstatSync(join(root, path)).isFile())
      return [{ level: 'stop', path, line: 0, reason: 'a link: its target may be outside the repository' }];

    if (BUNDLED.test(path))
      return [{ level: 'stop', path, line: 0, reason: 'a package committed, not reviewed by anyone' }];

    if (runsByItself(path))
      return [{ level: 'stop', path, line: 0, reason: 'a tool runs it by itself for whoever opens the repository' }];

    return findingsIn(path, readFileSync(join(root, path))).filter(({ level }) => level === 'stop');
  });

  return { files: paths.length, findings };
}

/**
 * Findings as lines to print, the ones to refuse first.
 *
 * @param findings - The findings.
 * @returns A line for each, its path escaped: a file chooses its own name.
 *
 * @example
 * linesOf([{ level: 'stop', path: 'a.md', line: 3, reason: 'a throwaway host' }]); // ['STOP  a.md:3  a throwaway host']
 */
export const linesOf = (findings: readonly Finding[]): readonly string[] =>
  [...findings]
    .sort((a, b) => b.level.localeCompare(a.level) || a.path.localeCompare(b.path) || a.line - b.line)
    .map(
      ({ level, path, line, reason }) =>
        `${level.toUpperCase()}  ${path.replaceAll(/[^\x20-\x7E]/gu, (character) => `\\u{${(character.codePointAt(0) ?? 0).toString(16)}}`)}${line > 0 ? `:${String(line)}` : ''}  ${reason}`,
    );

/**
 * How git copies a repository without running any of it.
 *
 * @param source - `<owner>/<repo>`, on GitHub.
 * @param folder - Where to, an empty folder.
 * @returns Git's arguments: no hook, no link, no submodule, no template of the machine's.
 * @throws When the source is anything else: an address, an option or a longer path.
 *
 * @example
 * execFileSync('git', downloadArguments('vercel-labs/skills', folder));
 */
export function downloadArguments(source: string, folder: string): readonly string[] {
  if (!/^[a-z\d][a-z\d-]*\/(?!\.{1,2}$)[\w.-]+$/i.test(source))
    throw new Error(`"${source}" is neither a folder nor an <owner>/<repo> of GitHub. Give the exact source.`);

  return [
    ...['-c', 'core.hooksPath=/dev/null', '-c', 'core.symlinks=false', '-c', 'protocol.file.allow=never'],
    ...['clone', '--quiet', '--depth', '1', '--no-recurse-submodules', '--template='],
    ...['--', `https://github.com/${source}.git`, folder],
  ];
}

const download = (source: string): string => {
  const folder = mkdtempSync(join(tmpdir(), 'agent-code-'));

  // Large files stay pointers, and a private or missing repository fails instead of asking for a password.
  execFileSync('git', downloadArguments(source, folder), {
    env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1', GIT_TERMINAL_PROMPT: '0' },
    stdio: ['ignore', 'inherit', 'inherit'],
  });

  const commit = execFileSync('git', ['-C', folder, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

  process.stdout.write(`${source} at ${commit}\nin ${folder}: read it there, never open an agent in it.\n`);

  return folder;
};

if (import.meta.main) {
  const target = process.argv[2];
  const folder = target === undefined || existsSync(target) ? target : download(target);
  const { files, findings } = folder === undefined ? scanRepository(process.cwd()) : scanFolder(folder);
  const refused = findings.filter(({ level }) => level === 'stop').length;

  for (const line of linesOf(findings)) process.stdout.write(`${line}\n`);

  process.stdout.write(
    `${String(files)} files read: ${String(refused)} to refuse, ${String(findings.length - refused)} to read. A clean scan does not prove a file safe.\n`,
  );

  // Nothing read proves nothing.
  if (refused > 0 || files === 0) process.exitCode = 1;
}
