#!/usr/bin/env node
// A throwaway npm registry (Verdaccio) holding the packed tarballs, for a clean install the way users will get it:
// inter-package dependencies resolve from the registry, everything else is proxied from npmjs.org.
//
//   node local-registry.mts <dir-with-.tgz> [--scaffold] [--port 4873] [--verdaccio 7] [-- <command> [args...]]
//
// Starts Verdaccio with a temporary storage and config, creates a throwaway user and publishes every tarball found
// in the directory (recursively). Then:
//   - with a command after `--`: runs it with npm_config_registry pointing at the registry, stops the registry and
//     exits with the command's exit code (the CI form: node local-registry.mts pack -- node smoke-consumer.mts pack);
//   - without: prints the registry URL and stays up until interrupted (Ctrl-C, SIGTERM).
// Its temporary folder is removed on exit. Needs Node >= 24 (Verdaccio 7) and network access to npmjs.org.

import { spawn, spawnSync } from 'node:child_process';
import console from 'node:console';
import { copyFileSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import process from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';

import { NPM_CLI, NPX_CLI } from './npm-cli.mts';

const separator = process.argv.indexOf('--', 2);
const args = separator === -1 ? process.argv.slice(2) : process.argv.slice(2, separator);
const command = separator === -1 ? [] : process.argv.slice(separator + 1);
const option = (name: string, fallback: string): string | undefined => {
  const index = args.indexOf(`--${name}`);

  return index === -1 ? fallback : args[index + 1];
};
const packDir = args.find((arg, index) => !arg.startsWith('--') && !args[index - 1]?.startsWith('--'));

if (packDir === undefined) {
  console.error(
    'Usage: node local-registry.mts <dir-with-.tgz> [--scaffold] [--port 4873] [--verdaccio 7] [-- <command>]',
  );
  process.exit(2);
}

const port = Number(option('port', '4873'));
const registry = `http://localhost:${String(port)}/`;
const tarballs = readdirSync(resolve(packDir), { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.tgz'))
  .map((name) => join(resolve(packDir), name));
const work = mkdtempSync(join(tmpdir(), 'local-registry-'));
const config = join(work, 'config.yaml');

// Scaffolding packs the entire workspace, including versions npm already serves. A release
// plan can contain just one package and still needs its unchanged siblings from npm.
if (args.includes('--scaffold')) {
  copyFileSync(new URL('../../.github/verdaccio.yaml', import.meta.url), config);
} else {
  writeFileSync(
    config,
    [
      `storage: ${JSON.stringify(join(work, 'storage'))}`,
      'auth:',
      '  htpasswd:',
      `    file: ${JSON.stringify(join(work, 'htpasswd'))}`,
      'uplinks:',
      '  npmjs:',
      '    url: https://registry.npmjs.org/',
      'packages:',
      "  '**':",
      '    access: $all',
      '    publish: $authenticated',
      '    proxy: npmjs',
      'log: { type: stdout, format: pretty, level: warn }',
      '',
    ].join('\n'),
  );
}

const server = spawn(
  process.execPath,
  [NPX_CLI, '--yes', `verdaccio@${String(option('verdaccio', '7'))}`, '--config', config, '--listen', String(port)],
  { stdio: ['ignore', 'inherit', 'inherit'] },
);
let stopping = false;
const stop = (code: number): void => {
  if (stopping) return;

  stopping = true;
  server.kill('SIGTERM');
  rmSync(work, { recursive: true, force: true });
  process.exit(code);
};

process.on('SIGINT', () => {
  stop(0);
});
process.on('SIGTERM', () => {
  stop(0);
});
server.on('exit', (code) => {
  if (!stopping) {
    console.error(`Verdaccio exited (${String(code)}).`);
    stop(1);
  }
});

async function waitForServer() {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const response = await globalThis.fetch(`${registry}-/ping`);

      if (response.ok) return;
    } catch {
      // Not up yet.
    }

    await sleep(1000);
  }

  throw new Error(`Verdaccio did not answer on ${registry} within 2 minutes`);
}

try {
  if (tarballs.length === 0) throw new Error(`No .tgz file found in ${resolve(packDir)}`);

  await waitForServer();

  // A throwaway user (CouchDB-style login, which Verdaccio's htpasswd plugin answers with a token).
  const name = `release-check-${String(Date.now())}`;
  const response = await globalThis.fetch(`${registry}-/user/org.couchdb.user:${name}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, password: `pw-${String(Date.now())}`, type: 'user', roles: [] }),
  });
  const answer: unknown = await response.json();
  const token = typeof answer === 'object' && answer !== null && 'token' in answer ? answer.token : undefined;

  if (typeof token !== 'string') throw new Error(`Could not create a user on ${registry} (${String(response.status)})`);

  const auth = `--//localhost:${String(port)}/:_authToken=${token}`;

  for (const tarball of tarballs) {
    const publish = spawnSync(
      process.execPath,
      [NPM_CLI, 'publish', tarball, '--registry', registry, auth, '--access', 'public', '--provenance=false'],
      {
        stdio: ['ignore', 'ignore', 'inherit'],
      },
    );

    // An exec error includes the command line and the local registry token.
    if (publish.status !== 0) throw new Error(`Could not publish ${basename(tarball)} to the temporary registry`);

    console.log(`published ${basename(tarball)}`);
  }

  const [file, ...rest] = command;

  if (file !== undefined) {
    const result = spawnSync(file, rest, {
      stdio: 'inherit',
      env: { ...process.env, npm_config_registry: registry },
    });

    stop(result.status ?? 1);
  } else {
    console.log(`\nRegistry ready: ${registry}\nIn a clean consumer: npm install <packages> --registry ${registry}`);
    console.log('Ctrl-C to stop and remove it.');
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  stop(1);
}
