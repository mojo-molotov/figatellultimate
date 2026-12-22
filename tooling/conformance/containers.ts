/**
 * What the conformance tests check the site with, each in a container: FreshRSS, a feed reader people use; the W3C's
 * feed validator; the official sitemap schema and a sitemap crawler; the JSON Feed schema.
 *
 *     feed-reader.Dockerfile ──> FreshRSS ──> its Google Reader API      ──> subscriptions, articles
 *     validators.Dockerfile  ──> feedvalidator, sitemap.py, json-feed.py ──> errors, pages
 *
 * Key design decisions:
 *     - Free and run here: no online validator, no account. Only building the images downloads something.
 *     - Pinned: the images by digest, the validator by commit, the Python packages by version.
 *     - The site is reached at the machine's IP address: FreshRSS asks the DNS for a name, which on Linux does not know
 *       `host.docker.internal`.
 *     - FreshRSS refuses local addresses, a protection of its own: the site's is the only one allowed.
 *     - Its cache lasts a second, set in its image: otherwise a refresh soon after another never asks the site.
 */
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { text } from 'node:stream/consumers';
import { setTimeout as wait } from 'node:timers/promises';
import { promisify } from 'node:util';

import * as v from 'valibot';

const run = promisify(execFile);
const VALIDATORS = 'figatellultimate-validators';
const READER = 'figatellultimate-feed-reader';
// A throwaway account, in a container only this machine reaches.
const USER = 'reader';
const PASSWORD = 'reader-password';
const APP = '/var/www/FreshRSS';

const docker = async (...args: readonly string[]): Promise<string> =>
  (await run('docker', [...args], { maxBuffer: 2 ** 26 })).stdout.trim();

const Subscribed = v.object({ numResults: v.number(), query: v.optional(v.string()), error: v.optional(v.string()) });

const Articles = v.object({
  items: v.array(
    v.object({
      title: v.string(),
      published: v.number(),
      canonical: v.tuple([v.object({ href: v.string() })]),
      categories: v.array(v.string()),
      summary: v.object({ content: v.string() }),
      author: v.optional(v.string(), ''),
    }),
  ),
});

const Pages = v.array(v.object({ url: v.string(), modified: v.nullable(v.string()) }));

/** An article as the reader shows it. */
interface ReadArticle {
  readonly url: string;
  readonly title: string;
  /** Its summary, as the HTML the reader displays. */
  readonly summary: string;
  readonly author: string;
  /** Its day, `2026-11-12`. */
  readonly date: string;
  readonly categories: readonly string[];
}

/** A running feed reader. */
export interface FeedReader {
  /** Subscribes from any page's address, as a person pastes it. Gives the address of the feed it found. */
  readonly subscribe: (page: string) => Promise<string>;
  /** Asks every feed for its news. Gives what the reader says of it. */
  readonly refresh: () => Promise<string>;
  readonly articles: () => Promise<readonly ReadArticle[]>;
  readonly dispose: () => Promise<void>;
}

/**
 * Builds the images, from Docker's cache once they were.
 *
 * @returns This machine's IP address, as the containers reach it.
 */
export async function buildReaders(): Promise<string> {
  const image = (name: string, file: string): Promise<string> =>
    docker('build', '--quiet', '--tag', name, '--file', `${import.meta.dirname}/${file}`, import.meta.dirname);

  await Promise.all([image(READER, 'feed-reader.Dockerfile'), image(VALIDATORS, 'validators.Dockerfile')]);

  // Docker Desktop names the machine by itself, Docker on Linux through `--add-host`.
  const named = ['--add-host', 'host.docker.internal:host-gateway', VALIDATORS, 'getent', 'ahostsv4'];
  const address = /^[\d.]+/.exec(await docker('run', '--rm', ...named, 'host.docker.internal'))?.[0];

  if (address === undefined) throw new Error('Docker gives its containers no IPv4 address of this machine');

  return address;
}

/**
 * Starts a feed reader with one account and no subscription.
 *
 * @param allowed - The site's `host:port`, the one local address it may read.
 * @returns The reader, ready.
 *
 * @example
 * const reader = await startFeedReader(site.host);
 * await reader.subscribe(site.origin);
 */
export async function startFeedReader(allowed: string): Promise<FeedReader> {
  const install = `--api-enabled --default-user=${USER} --auth-type=form --db-type=sqlite --language=en --disable-update`;
  const account = `--user=${USER} --password=${PASSWORD} --api-password=${PASSWORD} --language=en --no-default-feeds`;

  const id = await docker(
    ...['run', '--detach', '--rm', '--publish', '127.0.0.1::80', '--env', 'TZ=UTC'],
    ...['--env', `INTERNAL_HOST_ALLOWLIST=${allowed}`],
    ...['--env', `FRESHRSS_INSTALL=${install}`, '--env', `FRESHRSS_USER=${account}`, READER],
  );

  const api = `http://${await docker('port', id, '80')}/api/greader.php`;

  const deadline = AbortSignal.timeout(90_000);

  const signIn = (): Promise<string | undefined> =>
    fetch(`${api}/accounts/ClientLogin`, {
      signal: deadline,
      method: 'POST',
      body: new URLSearchParams({ Email: USER, Passwd: PASSWORD }),
    })
      .then(async (response) => /^Auth=(.+)$/m.exec(await response.text())?.[1])
      .catch(() => undefined);

  let token = await signIn();

  while (token === undefined) {
    if (deadline.aborted) {
      await docker('stop', '--time', '1', id);
      throw new Error('FreshRSS did not accept a login within 90 seconds');
    }

    await wait(500);
    token = await signIn();
  }

  const headers = { authorization: `GoogleLogin auth=${token}` };

  return {
    subscribe: async (page) => {
      const response = await fetch(`${api}/reader/api/0/subscription/quickadd`, {
        method: 'POST',
        headers,
        body: new URLSearchParams({ quickadd: page }),
      });

      const answer = v.parse(Subscribed, await response.json());

      return answer.query ?? `No feed found: ${answer.error ?? ''}`;
    },
    refresh: async () => {
      const feeds = await docker(
        ...['exec', '--user', 'www-data', id, 'sh', '-c'],
        `sleep 2; for feed in 1 2; do php ${APP}/cli/actualize-user.php --user ${USER} --feed-id $feed || exit 1; done`,
      );

      return feeds;
    },
    articles: async () => {
      const response = await fetch(`${api}/reader/api/0/stream/contents/reading-list?output=json&n=1000`, { headers });
      const { items } = v.parse(Articles, await response.json());

      return items.map((item) => ({
        url: item.canonical[0].href,
        title: item.title,
        summary: item.summary.content,
        author: item.author,
        date: new Date(item.published * 1000).toISOString().slice(0, 10),
        categories: item.categories.filter((category) => !category.startsWith('user/')),
      }));
    },
    dispose: async () => {
      await docker('stop', '--time', '1', id);
    },
  };
}

/**
 * Has the W3C's validator read a feed.
 *
 * @param url - The feed's address, as a container reaches it.
 * @returns What the validator says, its errors and warnings included.
 */
export const validateFeed = (url: string): Promise<string> =>
  docker('run', '--rm', VALIDATORS, 'sh', '-c', 'python demo.py "$1" A || true', 'sh', url);

/** Gives a document to a schema's script, without any network: its errors, empty when there are none. */
async function validateBySchema(document: string, command: readonly string[]): Promise<string> {
  const args = ['run', '--rm', '--interactive', '--network', 'none', VALIDATORS, 'python', ...command];
  const child = spawn('docker', args, { stdio: ['pipe', 'pipe', 'pipe'] });

  const closed = once(child, 'close');

  child.stdin.end(document);

  const [output, errors] = await Promise.all([text(child.stdout), text(child.stderr), closed]);
  const { exitCode: code, signalCode: signal } = child;

  // A schema's script prints the validation errors to stdout and exits with status 1.
  if (code !== 0 && !(code === 1 && output.trim() !== '')) {
    throw new Error(`${command.join(' ')} exited with ${String(code ?? signal)}: ${errors.trim() || output.trim()}`);
  }

  return `${output}${errors}`.trim();
}

/**
 * Validates a sitemap against the official schema, without any network.
 *
 * @param xml - The sitemap.
 * @returns The schema's errors, empty when there are none.
 * @throws If Docker or the validator fails without a schema verdict.
 */
export const validateSitemap = (xml: string): Promise<string> => validateBySchema(xml, ['/sitemap.py', 'schema']);

/**
 * Validates a JSON Feed against SchemaStore's schema of its version 1.1, without any network.
 *
 * @param json - The feed.
 * @returns The schema's errors, empty when there are none.
 * @throws If Docker or the validator fails without a schema verdict.
 */
export const validateJsonFeed = (json: string): Promise<string> => validateBySchema(json, ['/json-feed.py']);

/**
 * Has a crawler find the site's pages from its `robots.txt`.
 *
 * @param origin - The site's address, as a container reaches it.
 * @returns Each page found, with its date when it has one.
 */
export async function crawlSitemap(origin: string): Promise<v.InferOutput<typeof Pages>> {
  return v.parse(Pages, JSON.parse(await docker('run', '--rm', VALIDATORS, 'python', '/sitemap.py', 'crawl', origin)));
}
