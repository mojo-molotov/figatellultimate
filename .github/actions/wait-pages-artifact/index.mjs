/**
 * Runs as a JavaScript action so the runner supplies the artifact client with its current-job credentials.
 * Uses `@actions/artifact` to list artifacts visible to `deploy-pages` in the current workflow run.
 */
import { log } from 'node:console';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

import { waitForPagesArtifact } from './wait.ts';

const manifest = process.env['INPUT_CLIENT-MANIFEST'] ?? '';
const artifactPackageDir = join(dirname(manifest), 'node_modules', '@actions', 'artifact');
const artifactManifest = JSON.parse(readFileSync(join(artifactPackageDir, 'package.json'), 'utf8'));
const entry =
  typeof artifactManifest.exports?.['.']?.import === 'string'
    ? artifactManifest.exports['.'].import
    : artifactManifest.main;
const { DefaultArtifactClient } = await import(pathToFileURL(join(artifactPackageDir, entry)).href);
const client = new DefaultArtifactClient();
const artifactId = process.env['INPUT_ARTIFACT-ID'] ?? '';

await waitForPagesArtifact(artifactId, async () => (await client.listArtifacts()).artifacts);
log(`Pages artifact ${artifactId} is visible.`);
