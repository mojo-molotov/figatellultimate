/**
 * Runs as a JavaScript action so the runner supplies the artifact client with its current-job credentials.
 * The manifest pins the SDK version bundled by deploy-pages v5.0.1 so the steps list artifacts the same way.
 */
import { log } from 'node:console';
import { createRequire } from 'node:module';
import process from 'node:process';

import { waitForPagesArtifact } from './wait.ts';

const load = createRequire(process.env['INPUT_CLIENT-MANIFEST'] ?? '');
const { DefaultArtifactClient } = load('@actions/artifact');
const client = new DefaultArtifactClient();
const artifactId = process.env['INPUT_ARTIFACT-ID'] ?? '';

await waitForPagesArtifact(artifactId, async () => (await client.listArtifacts()).artifacts);
log(`Pages artifact ${artifactId} is visible.`);
