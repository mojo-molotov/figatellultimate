/**
 * Reads the example site in iOS Safari as a person does, on a simulated iPhone, and checks that each page opens at its
 * top (`pnpm iphone:check`). For a Mac with Xcode, before a release or whenever a phone is in doubt.
 *
 *     what is missing? ──> simulator ──> Reader.swift built ──> a walk per look ──> events ──> the report
 *       (says how to         (booted                            (one swipe down,    (lines
 *        install it)          if needed)                         a tap, back)        of JSON)
 *
 * Key design decisions:
 *     - Real touches through XCTest, Apple's own tool. Rejected: `safaridriver`, which loses the touches of a page once
 *       it is scrolled; Playwright's WebKit, which has neither iOS's bars nor its gliding.
 *     - No Xcode project: the test is one Swift file, compiled and put in a copy of Apple's runner. A project would be
 *       generated files to keep in step with each version of Xcode.
 *     - The walk is drawn at random from a seed, printed with the result: `--seed` plays the same one again.
 *     - A step the simulated finger missed (a link that never showed) is told apart from a page that opened at the
 *       wrong place: only the second is a fault of the site. A walk that opened too few pages proves nothing, and
 *       fails.
 *     - The reader says itself that an option is missing. Rejected: telling it from the options it found, which cannot
 *       tell one it looked for in vain from one that a stopped walk never reached.
 *     - A server on this machine must serve the build of this checkout: one left running, or another checkout's, once
 *       took the port and was walked in its place. Next serves a file under the name of its build and of no other.
 *
 * Invariants, checked by `../__tests__/iphone.test.ts`:
 *     - What is missing on the machine is said all at once, each with its command.
 *     - A walk passes only when it reached its end, opened enough pages and put each at its top.
 *     - An option missing from the appearance dialog is named, even when the walk stops later.
 *     - The labels the reader looks for are the site's.
 *     - A server of this machine that serves another build is refused before the walk.
 *
 * Limitations:
 *     - Safari alone: Brave and Chrome publish no version for the simulator. `record.ts` is for a real phone.
 *     - A site elsewhere is walked whatever its build, and the result says that it was not compared.
 *     - Where Back lands is reported, never judged: the page still glides when it is left. `browse.ts` checks Back.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { hostname, networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { ASYNC_TIMEOUT } from '../timeouts.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const OUT = join(ROOT, '.tmp', 'iphone');
const RUNNER = 'dev.figatellultimate.reader.runner';

/** The words of the site the reader taps, in its default language. */
export const LABELS = {
  site: 'figatellultimate',
  start: 'Créer mon premier site',
  next: 'Suivant',
  previous: 'Précédent',
  home: 'Accueil',
  docs: 'Documentation',
  blog: 'Blog',
  appearance: 'Apparence',
  close: 'Fermer',
  skip: 'Aller',
} as const;

/** The looks walked by default: both layouts, in the dark theme. */
export const LOOKS = ['Centré+Sombre', 'Plein+Sombre'] as const;

/** What the machine answered. */
export interface Machine {
  readonly platform: string;
  /** Xcode's version, `undefined` without Xcode or before its license is accepted. */
  readonly xcode: string | undefined;
  /** `xcrun simctl list devices available --json`. */
  readonly devices: string;
}

/** A simulated iPhone. */
export interface Device {
  readonly udid: string;
  readonly name: string;
  readonly booted: boolean;
}

const Devices = v.object({
  devices: v.record(v.string(), v.array(v.object({ udid: v.string(), name: v.string(), state: v.string() }))),
});

/**
 * The simulated iPhone to use: one already started, else the first of the latest iOS.
 *
 * @param json - What `xcrun simctl list devices available --json` printed.
 * @returns The device, or `undefined` when no iPhone is installed.
 */
export function pickDevice(json: string): Device | undefined {
  let parsed: unknown;

  try {
    parsed = JSON.parse(json);
  } catch {
    return undefined;
  }

  const read = v.safeParse(Devices, parsed);

  if (!read.success) return undefined;

  const iphones = Object.entries(read.output.devices)
    .filter(([runtime]) => runtime.includes('.iOS-'))
    .sort(([a], [b]) => b.localeCompare(a, 'en', { numeric: true }))
    .flatMap(([, devices]) => devices.filter(({ name }) => name.startsWith('iPhone')))
    .map(({ udid, name, state }): Device => ({ udid, name, booted: state === 'Booted' }));

  return iphones.find(({ booted }) => booted) ?? iphones[0];
}

/**
 * What the machine lacks to run the check.
 *
 * @param machine - What the machine answered.
 * @returns A line for each thing missing, with the command that installs it; none when it is ready.
 */
export function missingTools({ platform, xcode, devices }: Machine): string[] {
  if (platform !== 'darwin') return ['The iPhone simulator only runs on a Mac.'];

  const missing: string[] = [];

  if (xcode === undefined)
    missing.push(
      'Xcode is missing, or its license is not accepted. Install it from the App Store, then run:\n' +
        '    sudo xcode-select -s /Applications/Xcode.app/Contents/Developer\n' +
        '    sudo xcodebuild -license accept\n' +
        '    sudo xcodebuild -runFirstLaunch',
    );

  if (pickDevice(devices) === undefined)
    missing.push('No simulated iPhone is installed. Run:\n    xcodebuild -downloadPlatform iOS');

  return missing;
}

const Event = v.variant('kind', [
  v.object({ kind: v.literal('look'), option: v.string(), chosen: v.boolean() }),
  v.object({ kind: v.literal('missing'), option: v.string(), look: v.string() }),
  v.object({
    kind: v.literal('opened'),
    by: v.string(),
    from: v.string(),
    to: v.string(),
    positions: v.array(v.number()),
    good: v.boolean(),
  }),
  v.object({ kind: v.literal('back'), from: v.string(), to: v.string(), position: v.number() }),
  v.object({ kind: v.literal('skipped'), by: v.string(), why: v.string() }),
  v.object({ kind: v.literal('lost'), why: v.string() }),
  v.object({ kind: v.literal('end') }),
]);

/** What a walk found: the lines to print, and why it fails. */
export interface Walk {
  readonly lines: readonly string[];
  /** Why the walk does not pass; empty when it does. */
  readonly problems: readonly string[];
}

const short = (title: string): string => title.split(' · ')[0]?.slice(0, 40) ?? title;

/**
 * Reads what the simulated reader printed.
 *
 * @param output - The output of the whole run, other lines included.
 * @param expected - How many steps were asked for, and which looks.
 * @returns The lines to print, and why the walk does not pass.
 */
export function readWalk(
  output: string,
  expected: { readonly steps: number; readonly looks: readonly string[] },
): Walk {
  const events = [...output.matchAll(/^READER (\{.*\})\r?$/gm)].map(([, json = '']) =>
    v.parse(v.pipe(v.string(), v.parseJson(), Event), json),
  );

  const lines: string[] = [];
  const problems: string[] = [];
  let opened = 0;

  for (const event of events) {
    switch (event.kind) {
      case 'look':
        lines.push(`  ${event.option}`);

        if (!event.chosen) problems.push(`"${event.option}" could not be chosen in the appearance dialog.`);

        break;
      case 'missing':
        problems.push(`"${event.option}" was not found in the appearance dialog, for ${event.look}.`);

        break;
      case 'opened':
        opened += 1;
        lines.push(`${event.good ? '✓' : '✖'} ${event.by}: ${short(event.from)} → ${short(event.to)}`);

        if (!event.good)
          problems.push(
            `"${short(event.to)}", opened by "${event.by}", is not at its top: ${event.positions.map(String).join(', ')} px.`,
          );

        break;
      case 'back':
        lines.push(`  back: ${short(event.from)} → ${short(event.to)}, at ${String(event.position)} px`);

        break;
      case 'skipped':
        lines.push(`  ${event.by}: skipped, ${event.why}`);

        break;
      case 'lost':
        problems.push(`The walk stopped: ${event.why}.`);

        break;
      case 'end':
    }
  }

  if (!events.some(({ kind }) => kind === 'end')) problems.push('The walk did not reach its end.');

  const enough = Math.ceil((expected.steps * expected.looks.length) / 2);

  if (opened < enough)
    problems.push(`Only ${String(opened)} pages opened, ${String(enough)} at least are needed to prove anything.`);

  return { lines, problems };
}

/**
 * The command that plays the same walk again.
 *
 * @param walk - The site, the steps, the seed and the looks of the walk.
 * @returns The command, its looks named when they are not the default ones.
 *
 * @example
 * againOf({ site: 'http://localhost:3000', steps: 6, seed: '42', looks: ['Plein+Clair'] });
 * // "pnpm iphone:check --site http://localhost:3000 --steps 6 --seed 42 --look 'Plein+Clair'"
 */
export function againOf(walk: {
  readonly site: string;
  readonly steps: number;
  readonly seed: string;
  readonly looks: readonly string[];
}): string {
  const { site, steps, seed, looks } = walk;
  const asked = looks.join() === LOOKS.join() ? '' : looks.map((look) => ` --look '${look}'`).join('');

  return `pnpm iphone:check --site ${site} --steps ${String(steps)} --seed ${seed}${asked}`;
}

/**
 * Whether a text is the address of a site. `localhost:3000` is a valid URL, whose scheme is `localhost:`.
 *
 * @param text - What the user typed.
 * @returns `true` for an `http:` or `https:` address.
 *
 * @example
 * isSite('localhost:3000'); // false
 */
export function isSite(text: string): boolean {
  return URL.canParse(text) && /^https?:$/.test(new URL(text).protocol);
}

/** This machine as an address can name it: its name, and the addresses of its network interfaces. */
export interface Host {
  readonly name: string;
  readonly addresses: readonly string[];
}

const thisHost = (): Host => ({
  name: hostname(),
  addresses: Object.values(networkInterfaces()).flatMap((interfaces = []) => interfaces.map(({ address }) => address)),
});

/** A host name without its Bonjour suffix, lowercase: `Studio.local` and `studio` name the same machine. */
const bare = (host: string): string => host.toLowerCase().replace(/\.local$/, '');

/**
 * Whether an address is served by this machine, whose build must then be the one served: its loopback, every address
 * at once (`0.0.0.0`, `[::]`, which a server started with `-H 0.0.0.0` listens on), one of its own addresses (the
 * `Network:` line Next prints), or its name, with or without `.local`.
 *
 * @param site - An address, as `isSite` accepts it.
 * @param host - This machine; the one the command runs on unless a test gives another.
 * @returns `true` when the server runs here.
 *
 * @example
 * isHere('http://0.0.0.0:3000'); // true
 */
export function isHere(site: string, host: Host = thisHost()): boolean {
  const name = new URL(site).hostname.toLowerCase();
  const address = name.replace(/^\[(.*)\]$/, '$1');

  return (
    /^(?:localhost|127\.\d+\.\d+\.\d+|::1|0\.0\.0\.0|::)$/.test(address) ||
    host.addresses.some((own) => own.toLowerCase() === address) ||
    bare(name) === bare(host.name)
  );
}

/**
 * Why a server is not the one to walk.
 *
 * @param site - Its address.
 * @param folder - The example's `.next`, whose build must be the one served.
 * @param wait - How long an answer is waited for, in milliseconds; a seam for the tests, generous by default.
 * @returns What to print, `undefined` when the site serves that build, or is on another machine.
 *
 * @example
 * await wrongServer('http://localhost:3000', 'examples/next/.next'); // undefined
 */
export async function wrongServer(site: string, folder: string, wait = ASYNC_TIMEOUT): Promise<string | undefined> {
  const status = (address: URL | string): Promise<number> =>
    // A server that takes the connection and never answers (a process suspended) counts as one that does not answer.
    fetch(address, { signal: AbortSignal.timeout(wait) }).then(
      (response) => response.status,
      () => 0,
    );

  const start = 'In examples/next, run "pnpm example:build", then "pnpm exec next start"';
  const home = await status(site);

  if (home < 200 || home > 299) return `${site} does not answer. ${start}.`;

  if (!isHere(site)) return undefined;

  const file = join(folder, 'BUILD_ID');

  if (!existsSync(file)) return `${site} answers, but this checkout has no build to compare it with. ${start}.`;

  const build = readFileSync(file, 'utf8').trim();

  return (await status(new URL(`/_next/static/${build}/_buildManifest.js`, site))) === 200
    ? undefined
    : `${site} serves another build than ${folder} (${build}): a server left running, or another checkout's. Stop it, or give --site another port. ${start}.`;
}

/** Runs a command; its output, or `undefined` when it failed. */
function output(command: string, args: readonly string[]): string | undefined {
  const { status, stdout } = spawnSync(command, args, { encoding: 'utf8' });

  return status === 0 ? stdout.trim() : undefined;
}

function must(command: string, args: readonly string[]): string {
  const { status, stdout, stderr, error } = spawnSync(command, args, { encoding: 'utf8' });

  if (status !== 0) throw new Error(`${command} ${args[0] ?? ''} failed: ${error?.message ?? stderr.slice(-2000)}`);

  return stdout.trim();
}

function writePlist(path: string, content: unknown): void {
  writeFileSync(path, JSON.stringify(content));
  must('plutil', ['-convert', 'xml1', path]);
}

/** Compiles the reader and puts it in a copy of Apple's runner; the path of the run's description. */
function build(environment: Readonly<Record<string, string>>): string {
  const sdk = ['--sdk', 'iphonesimulator'];
  const platform = join(must('xcrun', [...sdk, '--show-sdk-platform-path']), 'Developer');
  const app = join(OUT, 'Reader-Runner.app');
  const bundle = join(app, 'PlugIns', 'Reader.xctest');
  const target = `${process.arch === 'arm64' ? 'arm64' : 'x86_64'}-apple-ios17.0-simulator`;

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  cpSync(join(platform, 'Library', 'Xcode', 'Agents', 'XCTRunner.app'), app, { recursive: true });
  renameSync(join(app, 'XCTRunner'), join(app, 'Reader-Runner'));

  for (const [key, value] of [
    ['CFBundleExecutable', 'Reader-Runner'],
    ['CFBundleName', 'Reader-Runner'],
    ['CFBundleIdentifier', RUNNER],
  ] as const)
    must('plutil', ['-replace', key, '-string', value, join(app, 'Info.plist')]);

  mkdirSync(bundle, { recursive: true });
  must('xcrun', [
    ...sdk,
    'swiftc',
    ...['-parse-as-library', '-module-name', 'Reader', '-target', target],
    ...['-F', join(platform, 'Library', 'Frameworks'), '-I', join(platform, 'usr', 'lib')],
    ...['-L', join(platform, 'usr', 'lib'), '-framework', 'XCTest', '-framework', 'XCUIAutomation'],
    ...['-emit-library', '-Xlinker', '-bundle', '-o', join(bundle, 'Reader')],
    join(import.meta.dirname, 'Reader.swift'),
  ]);
  writePlist(join(bundle, 'Info.plist'), {
    CFBundleExecutable: 'Reader',
    CFBundleIdentifier: 'dev.figatellultimate.reader',
    CFBundleName: 'Reader',
    CFBundlePackageType: 'BNDL',
    CFBundleShortVersionString: '1.0',
    CFBundleVersion: '1',
  });

  for (const signed of [bundle, app]) must('codesign', ['--force', '--sign', '-', signed]);

  const run = join(OUT, 'Reader.xctestrun');
  const frameworks = '__PLATFORMS__/iPhoneSimulator.platform/Developer';

  writePlist(run, {
    __xctestrun_metadata__: { FormatVersion: 1 },
    Reader: {
      IsUITestBundle: true,
      IsXCTRunnerHostedTestBundle: true,
      ProductModuleName: 'Reader',
      TestHostPath: '__TESTROOT__/Reader-Runner.app',
      // XCTest asks for an app under test. Safari is the one driven, and it is already on the phone.
      UITargetAppPath: '__TESTROOT__/Reader-Runner.app',
      TestBundlePath: '__TESTHOST__/PlugIns/Reader.xctest',
      TestHostBundleIdentifier: RUNNER,
      EnvironmentVariables: environment,
      TestingEnvironmentVariables: {
        DYLD_FRAMEWORK_PATH: `__TESTROOT__:${frameworks}/Library/Frameworks`,
        DYLD_LIBRARY_PATH: `__TESTROOT__:${frameworks}/usr/lib`,
      },
    },
  });

  return run;
}

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      site: { type: 'string', default: 'http://localhost:3000' },
      steps: { type: 'string', default: '6' },
      seed: { type: 'string', default: String(Math.ceil(Math.random() * 99_999)) },
      look: { type: 'string', multiple: true, default: [...LOOKS] },
    },
  });

  const { site, seed, look: looks } = values;
  const steps = Number(values.steps);

  if (!isSite(site) || !/^\d+$/.test(seed) || !Number.isInteger(steps) || steps < 2) {
    process.stderr.write(
      'Usage: pnpm iphone:check [--site <http://…>] [--steps <2 or more>] [--seed <number>] [--look Plein+Clair]\n',
    );

    return 2;
  }

  const devices = output('xcrun', ['simctl', 'list', 'devices', 'available', '--json']) ?? '';
  const missing = missingTools({ platform: process.platform, xcode: output('xcodebuild', ['-version']), devices });
  const device = pickDevice(devices);

  if (missing.length > 0 || device === undefined) {
    process.stderr.write(`${missing.join('\n\n')}\n`);

    return 2;
  }

  const wrong = await wrongServer(site, join(ROOT, 'examples', 'next', '.next'));

  if (wrong !== undefined) {
    process.stderr.write(`${wrong}\n`);

    return 2;
  }

  process.stdout.write(`${device.name}, ${site}, seed ${seed}: some 40 seconds per look\n`);

  if (!isHere(site)) process.stdout.write('Not compared with the build of this checkout: the site is elsewhere.\n');

  try {
    must('xcrun', ['simctl', 'bootstatus', device.udid, '-b']);

    const run = build({
      READER_SITE: site.replace(/\/$/, ''),
      READER_STEPS: String(steps),
      READER_SEED: seed,
      READER_LOOKS: looks.join('|'),
      READER_LABELS: JSON.stringify(LABELS),
    });

    const result = join(OUT, 'result.xcresult');

    const walked = spawnSync(
      'xcodebuild',
      [
        'test-without-building',
        ...['-xctestrun', run, '-destination', `id=${device.udid}`, '-resultBundlePath', result],
      ],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );

    writeFileSync(join(OUT, 'walk.log'), walked.stdout + walked.stderr);

    const { lines, problems } = readWalk(walked.stdout, { steps, looks });

    process.stdout.write(`${lines.join('\n')}\n`);

    if (problems.length === 0) {
      process.stdout.write('Every page opened at its top.\n');

      return 0;
    }

    process.stderr.write(`\n${problems.join('\n')}\n`);
    process.stderr.write(`Again: ${againOf({ site, steps, seed, looks })}\n`);

    if (existsSync(result)) process.stderr.write(`Screenshots and log: ${OUT}\n`);

    return 1;
  } finally {
    // One that was already started is someone's.
    if (!device.booted) output('xcrun', ['simctl', 'shutdown', device.udid]);
  }
}

if (import.meta.main) {
  try {
    process.exitCode = await main();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
