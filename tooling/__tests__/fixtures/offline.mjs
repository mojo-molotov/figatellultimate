/**
 * Preload in the CLI test child only. Exit immediately so a best-effort request that catches its own errors
 * still fails the test. Local file access and spawning the fixture's dev command stay available.
 */
import { Socket as Datagram } from 'node:dgram';
import dns from 'node:dns';
import { writeSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { Socket } from 'node:net';
import process from 'node:process';

function offline() {
  writeSync(2, new Error('Unexpected network access in an offline CLI test').stack + '\n');
  process.exit(86);
}

globalThis.fetch = offline;
Socket.prototype.connect = offline;
Datagram.prototype.send = offline;
Datagram.prototype.connect = offline;

for (const api of [dns, dns.promises, dns.Resolver.prototype, dns.promises.Resolver.prototype]) {
  for (const name of Object.getOwnPropertyNames(api)) {
    if (/^(lookup|resolve|reverse)/.test(name)) api[name] = offline;
  }
}

syncBuiltinESMExports();
