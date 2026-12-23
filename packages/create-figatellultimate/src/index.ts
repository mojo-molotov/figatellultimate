/**
 * `create-figatellultimate`: the command behind `npm create figatellultimate`, exported for tests and for tools
 * creating a site from code.
 *
 *     args.ts       a flag per question                      (parseCreateArgs)
 *     questions.ts  the answers left out, asked or defaulted (gather)
 *     prompts.ts    the questions in a terminal, through @clack/prompts
 *     folder.ts     the folder: free or taken, and the package name it gives
 *     install.ts    the package manager and its install
 *     output.ts     @clack/prompts in a terminal, plain lines elsewhere
 *     main.ts       the run: answers, plan, files, install, next steps
 */
export { main, EXIT, type CreateIo } from './main.js';
export { CANCELLED, type Choice, type Prompts } from './questions.js';
export type { Runner } from './install.js';
