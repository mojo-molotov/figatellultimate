#!/usr/bin/env node
/**
 * The `create-figatellultimate` binary, run by `npm create figatellultimate`: runs `main` and sets its exit code.
 */
import { main } from './main.js';

process.exitCode = await main(process.argv.slice(2), { stdout: process.stdout });
