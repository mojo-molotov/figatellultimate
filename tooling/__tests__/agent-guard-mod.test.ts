/** What `/afk` does in Claude Code (`../agent-guard-mod/`), on a machine kept in memory. */
import { describe, expect, it, vi } from 'vitest';

import type { Engine, Question } from '../agent-guard-mod/engine.ts';
import { register } from '../agent-guard-mod/register.ts';
import { ASYNC_TIMEOUT } from '../timeouts.ts';

const REPO = '/home/me/site';
const TODO = `${REPO}/TODO.md`;
const EXCLUDE = `${REPO}/.git/info/exclude`;
const OTHER = '/home/me/notes-repo';
const FLAG = '/home/me/.agent-guard/afk';
const CONFIG = '/home/me/.agent-guard/afk.json';
const EVERYWHERE = '/home/me/.agent-guard/questions.md';

interface World {
  readonly files?: Readonly<Record<string, string>>;
  readonly ignored?: readonly string[];
  readonly tracked?: readonly string[];
  readonly isRepository?: boolean;
  /** What the person picks: the first choice that holds these words. */
  readonly pick?: string;
  /** Whether a turn can start from here. */
  readonly canStart?: boolean;
}

/** What the person and Claude were shown, and what the guard was asked. */
interface Seen {
  readonly guard: string[];
  readonly toasts: string[];
  readonly reminders: (string | undefined)[];
  readonly commands: unknown[];
  readonly choices: (readonly string[])[];
  readonly prompts: string[];
}

/** Claude Code with the mod loaded: its files, a git that knows which are tracked or ignored, and the guard's answers. */
function machine({
  files: held = {},
  ignored = [],
  tracked = [],
  isRepository = true,
  pick = '',
  canStart = true,
}: World = {}) {
  const files = new Map(Object.entries(held));
  const versions = new Map<string, number>();
  const versionOf = (path: string): number => versions.get(path) ?? (files.has(path) ? 1 : 0);

  const seen: Seen = { guard: [], toasts: [], reminders: [], commands: [], choices: [], prompts: [] };

  const hooks = new Map<string, unknown>();

  const git = (folder: string, args: readonly string[]): string | undefined => {
    // Another repository, where one file is tracked.
    if (folder === OTHER) return args.includes('check-ignore') ? undefined : '';

    if (!isRepository || (folder !== REPO && !folder.startsWith(`${REPO}/`))) return undefined;

    if (args.includes('--git-common-dir')) return `${REPO}/.git`;

    if (args.includes('--show-prefix')) return folder === REPO ? '' : undefined;

    if (args.includes('info/exclude')) return EXCLUDE;

    const excluded = (files.get(EXCLUDE) ?? '').split('\n');

    const isIgnored = (name: string) =>
      !tracked.includes(name) && (ignored.includes(name) || excluded.includes(`/${name}`));

    const names = args.slice(args.indexOf('--') + 1);
    const found = names.filter((name) => (args[0] === 'ls-files' ? tracked.includes(name) : isIgnored(name)));

    return found.length > 0 ? found.join('\n') : undefined;
  };

  const guard = (words: readonly string[]): string => {
    seen.guard.push(words.join(' '));

    const before = files.has(FLAG) ? 'on' : 'off';
    const [wanted = before] = words;

    if (wanted === 'on') files.set(FLAG, '');
    else files.delete(FLAG);

    return words.length > 0 && wanted === before ? `Already ${before}.` : wanted === 'on' ? 'On.' : 'Off.';
  };

  const engine: Engine = {
    env: { get: (name) => Promise.resolve(name === 'USERPROFILE' ? String.raw`\home\me` : undefined) },
    clock: { now: () => Promise.resolve(new Date(2026, 11, 23, 22, 31).getTime()) },
    session: { root: () => Promise.resolve(isRepository ? REPO : '/home/me/notes') },
    fs: {
      exists: (path) => Promise.resolve(files.has(path)),
      read: (path) => {
        const text = files.get(path);

        return text === undefined ? Promise.reject(new Error('ENOENT')) : Promise.resolve(text);
      },
      write: (path, text, options) => {
        const isSet = options === undefined || options.ifVersion === versionOf(path);

        if (isSet) {
          files.set(path, text);
          versions.set(path, versionOf(path) + 1);
        }

        return Promise.resolve({ isSet });
      },
      stat: (path) =>
        files.has(path.replaceAll('\\', '/'))
          ? Promise.resolve({
              mtimeMs: new Date(2026, 11, 23, 20, 0).getTime(),
              version: versionOf(path),
              isLink: false,
            })
          : Promise.reject(new Error('ENOENT')),
    },
    process: {
      run: ([program, ...args]) => {
        const said = program === 'git' ? git(args[1] ?? '', args.slice(2)) : guard(args.slice(2));

        return Promise.resolve({ exitCode: said === undefined ? 1 : 0, stdout: `${said ?? ''}\n`, stderr: '' });
      },
    },
    ui: {
      status: (text) => seen.reminders.push(text),
      toast: (text) => seen.toasts.push(text),
      ask: (_, { options }) => {
        seen.choices.push(options);

        return Promise.resolve(options.find((option) => option.includes(pick)) ?? pick);
      },
    },
    prompt: {
      submit: ({ text }) =>
        canStart ? Promise.resolve(seen.prompts.push(text)) : Promise.reject(new Error('no turn')),
    },
    command: { register: (command) => Promise.resolve(seen.commands.push(command)) },
  };

  register((event: string, ...rest: readonly unknown[]) => {
    const [of] = rest;
    const tool = typeof of === 'object' && of !== null && 'tool' in of ? String(of.tool) : event;

    hooks.set(tool, rest.at(-1));
  });

  const call = async (event: string, ...given: readonly unknown[]): Promise<unknown> => {
    const hook = hooks.get(event);

    if (typeof hook !== 'function') throw new TypeError(`a hook expected for ${event}`);

    const answer: unknown = await Reflect.apply(hook, undefined, [engine, ...given]);

    return answer;
  };

  return {
    files,
    seen,
    call,
    type: (args: string, kind = 'composer') => call('command.run', { args, origin: { kind } }),
    ask: (question: Question) => call('AskUserQuestion', { questions: [question] }, () => 'asked'),
  };
}

const COLOR: Question = {
  question: 'Blue or\ngreen?',
  options: [{ label: 'Blue', description: 'as the logo' }, { label: 'Green' }],
};

describe('/afk', () => {
  it('switches the mode for the person at the terminal alone, and shows it at once', async () => {
    const { seen, call, type } = machine({
      files: { [TODO]: '', [CONFIG]: JSON.stringify({ [REPO]: TODO }) },
      ignored: ['TODO.md'],
    });

    await expect(call('session.start', {}, () => 'started')).resolves.toBe('started');
    expect(seen.commands).toMatchObject([{ name: 'afk', immediate: true }]);
    await vi.waitFor(
      () => {
        expect(seen.reminders).toEqual([undefined]);
      },
      { timeout: ASYNC_TIMEOUT },
    );

    const answers = [await type('on'), await type('on'), await type(''), await type(' off '), await type('off')];
    const said = ['On.', 'Already on.', 'On.', 'Off.', 'Already off.'];

    expect(answers).toMatchObject(said.map((text) => ({ text })));
    expect(seen.toasts).toEqual(said.map((text) => `AFK: ${text}`));
    // The reminder stays as long as the mode is on, whatever was asked.
    expect(seen.reminders.slice(1).map((text) => text?.includes('/afk off'))).toEqual([
      true,
      true,
      true,
      undefined,
      undefined,
      undefined,
    ]);

    // Already off, the guard is asked first: a file that disappeared is put back by it.
    const reached = ['', 'on', 'on', '', 'off', '', 'off'];

    expect(seen.guard).toEqual(reached);

    for (const kind of ['bridge', 'sdk', 'scheduled-trigger', 'peer'])
      for (const words of ['off', 'consider', 'setup'])
        await expect(type(words, kind)).resolves.toEqual({ text: 'Only you can type this, in this terminal.' });

    await expect(type('maybe')).resolves.toHaveProperty('text', expect.stringContaining('/afk consider'));
    expect(seen.guard).toEqual(reached);
  });

  it.each([
    ['the to-do file that git ignores', { files: { [TODO]: '# List\n' }, ignored: ['TODO.md'] }, 'TODO.md', TODO],
    [
      'a new ignored file, where the to-do file is public',
      { files: { [TODO]: '' }, tracked: ['TODO.md'] },
      'AFK.md',
      `${REPO}/AFK.md`,
    ],
    ['one file for all, outside a repository', { isRepository: false }, '~/.agent-guard/questions.md', EVERYWHERE],
  ])('finds %s the first time, and says so once', async (_, world, name, path) => {
    const { files, type } = machine(world);

    await expect(type('on')).resolves.toMatchObject({ text: `On. Questions wait in ${name}, /afk setup to change.` });
    await expect(type('')).resolves.toMatchObject({ text: 'On.' });
    // Kept for this place alone: another folder outside a repository makes its own choice.
    expect(JSON.parse(files.get(CONFIG) ?? '')).toEqual({ ['isRepository' in world ? '/home/me/notes' : REPO]: path });
    expect(files.get(EXCLUDE)).toBe(name === 'AFK.md' ? '/AFK.md\n' : undefined);
  });

  it('keeps for later what was asked and refused while the person was away, and counts it on their return', async () => {
    const log = [
      { at: '2026-12-23T19:00:00', why: 'installs a skill', command: 'an older one' },
      { at: '2026-12-23T20:00:01', mode: 'on' },
      { at: '2026-12-23T21:00:00', why: 'installs a skill', command: 'the refused\none' },
    ];

    // Each cut short by a machine that stopped: neither hides the lines after it.
    const journal = ['cut', ...log.map((line) => JSON.stringify(line)), 'cut'].join('\n');

    const list =
      '# List\n\n## Waiting for CI\n\n- a run\n\n**Waiting for the user**\n\nNothing right now.\n\n## Later\n\n- a task\n';

    const { files, seen, ask, call, type } = machine({
      files: {
        [TODO]: list,
        [FLAG]: '',
        [`${FLAG}.log`]: journal,
      },
      ignored: ['TODO.md'],
    });

    // Twice: a question is written once.
    for (const question of [COLOR, { ...COLOR }])
      await expect(ask(question)).resolves.toHaveProperty('deny', expect.stringContaining(TODO));

    expect(files.get(TODO)).toBe(
      list.replace(
        'Nothing right now.',
        '- When you are back, a question of 2026-12-23 22:31: Blue or green?\n  - Blue: as the logo\n  - Green',
      ),
    );
    await expect(call('ExitPlanMode', {}, () => 'shown')).resolves.toHaveProperty('deny');

    await expect(type('off')).resolves.toMatchObject({ text: 'Off. 3 waiting in TODO.md: type /afk consider.' });
    expect(files.get(TODO)).toContain('a refused command, it installs a skill: the refused one\n');
    expect(files.get(TODO)).not.toContain('an older one');

    // Back: the question reaches them, and Claude is sent to the file.
    await expect(ask(COLOR)).resolves.toBe('asked');
    await type('consider is it safe?');
    expect(seen.prompts.join('')).toMatch(
      /THE DANGER FIRST[\s\S]*proposed one from the internet[\s\S]*Do not run it[\s\S]*THE CHOICES THAT WAIT[\s\S]*site\/TODO\.md[\s\S]*in the left margin[\s\S]*ZOOM IN[\s\S]*where to find it[\s\S]*is it safe\?/,
    );
  });

  it('keeps every question asked at the same moment, and a refused command that starts another', async () => {
    const kept = '- When you are back, a refused command, it does what cannot be undone: npm publish --tag next';
    const line = { at: '2026-12-23T21:00:00', why: 'does what cannot be undone', command: 'npm publish' };

    const { files, ask, type } = machine({
      files: {
        [TODO]: `## Waiting for the user\n\n${kept}\n`,
        [FLAG]: '',
        [`${FLAG}.log`]: JSON.stringify(line),
        [CONFIG]: JSON.stringify({ [REPO]: TODO }),
      },
      ignored: ['TODO.md'],
    });

    const questions = ['One?', 'Two?', 'Three?'];

    await Promise.all(questions.map((question) => ask({ question, options: [] })));

    for (const question of questions) expect(files.get(TODO)).toContain(question);

    await expect(type('off')).resolves.toMatchObject({ text: 'Off. 5 waiting in TODO.md: type /afk consider.' });
    expect(files.get(TODO)).toContain('it does what cannot be undone: npm publish\n');
  });

  it('gives the request to Claude with the next message, where no turn can start', async () => {
    const { type } = machine({ canStart: false });

    const answer = await type('consider');

    expect(answer).toHaveProperty('text', expect.stringContaining('explain'));
    expect(answer).toHaveProperty('context', [expect.stringContaining('THE DANGER FIRST')]);
  });

  it.each([true, false])('tells a new session once whether the person is away: %s', async (isAway) => {
    const { call } = machine({ files: isAway ? { [FLAG]: '' } : {} });
    const send = () => call('prompt.submit', { context: ['before'] }, (event: unknown) => JSON.stringify(event));
    const told = [await send(), await send()].map((note) => String(note).includes('the user is away'));

    expect(told).toEqual([isAway, false]);
  });

  it('shows the choices of files, even while the mode is on, and keeps the one taken', async () => {
    const { files, seen, type } = machine({
      files: { [TODO]: '', [FLAG]: '' },
      ignored: ['TODO.md'],
      pick: 'all projects',
    });

    await expect(type('setup')).resolves.toEqual({ text: 'Questions wait in ~/.agent-guard/questions.md.' });
    expect(seen.choices).toEqual([
      [
        'TODO.md, in this repository, ignored by git',
        'AFK.md, in this repository, ignored by git',
        'One file for all projects, ~/.agent-guard/questions.md',
      ],
    ]);
    expect(files.get(CONFIG)).toContain(EVERYWHERE);
  });

  it.each([
    ['docs/later.md', 'Questions wait in docs/later.md.'],
    [String.raw`docs\later.md`, 'Questions wait in docs/later.md.'],
    ['~/later.txt', 'Questions wait in ~/later.txt.'],
    ['README.md', 'Not changed: git tracks README.md, so the questions would be pushed.'],
    ['~/notes-repo/later.md', 'Not changed: git tracks later.md, so the questions would be pushed.'],
    ['CLAUDE.md', 'Not changed: CLAUDE.md is read by agents as instructions.'],
    ['../elsewhere.md', 'Not changed: the file must be in this project or in your home folder.'],
    ['/etc/later.md', 'Not changed: the file must be in this project or in your home folder.'],
    [String.raw`C:\later.md`, 'Not changed: the file must be in this project or in your home folder.'],
    ['.env', 'Not changed: the file must end with .md or .txt.'],
  ])('answers /afk setup %s: %s', async (file, said) => {
    const { files, type } = machine({ tracked: ['README.md'] });

    await expect(type(`setup ${file}`)).resolves.toEqual({ text: said });
    expect(files.has(CONFIG)).toBe(said.startsWith('Questions'));
  });
});
