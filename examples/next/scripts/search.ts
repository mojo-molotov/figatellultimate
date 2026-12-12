// The example's search index, after `next build`, through the same recipe as scaffolded applications.
import { join } from 'node:path';
import process, { argv } from 'node:process';

import { indexNextSearch } from '@figatellultimate/cli/next';

process.exitCode = await indexNextSearch({ cwd: join(import.meta.dirname, '..'), argv: argv.slice(2) });
