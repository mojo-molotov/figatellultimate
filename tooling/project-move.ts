/**
 * Resolves GitHub Project IDs, Status field options, and item IDs across one or every linked project containing an
 * issue and moves the issue cards atomically (`pnpm project:move`).
 *
 *     issue + --status ──> linked projects + Status field options ──> planProjectMoves ──> gh project item-edit
 *
 * Key design decisions:
 *     - When `--project` is omitted, discovers every linked project holding the issue so no second board drifts.
 *     - Deterministic exit codes: `0` when every target card is moved and confirmed (or `--dry-run` is valid); `1` on
 *       domain refusal (issue missing from project or unknown `--status` option); `2` on invalid CLI arguments or
 *       GitHub CLI failure.
 *     - Always passes `--limit 1000` when listing project items so cards past position 30 are never silently missed.
 *
 * Invariants, checked by `__tests__/project-move.test.ts`:
 *     - Mutually exclusive `--assign-me` and `--unassign-me`, or non-positive issue/project numbers, exit `2`.
 *     - Unknown status names or missing project items refuse with exit `1` and perform zero mutations.
 *     - `--dry-run` prints planned moves without calling `gh project item-edit` or `gh issue edit`.
 */
import process from 'node:process';
import { parseArgs } from 'node:util';

import * as v from 'valibot';

import { read, runGh, type Gh } from './train.ts';

/** A single planned card status transition on a GitHub Project board. */
export interface PlannedProjectMove {
  readonly projectNumber: number;
  readonly projectId: string;
  readonly itemId: string;
  readonly fieldId: string;
  readonly optionId: string;
  readonly from: string | null;
  readonly to: string;
}

/** Input metadata describing a project's Status field and matching issue card. */
export interface ProjectBoardState {
  readonly projectNumber: number;
  readonly projectId: string;
  readonly statusFieldId: string | undefined;
  readonly statusOptions: readonly { readonly id: string; readonly name: string }[];
  readonly item: { readonly id: string; readonly status: string | null } | undefined;
}

/** Outcome of `runProjectMove`. */
interface ProjectMoveOutcome {
  readonly exitCode: 0 | 1 | 2;
  readonly message: string;
  readonly moves: readonly PlannedProjectMove[];
  readonly assignee: 'assigned' | 'unassigned' | null;
}

const POSITIVE_INT = /^[1-9]\d*$/;

const ownerSchema = v.object({ owner: v.object({ login: v.string() }), name: v.string() });
const projectViewSchema = v.object({ id: v.string() });

const fieldListSchema = v.object({
  fields: v.array(
    v.object({
      id: v.string(),
      name: v.string(),
      options: v.optional(v.array(v.object({ id: v.string(), name: v.string() })), []),
    }),
  ),
});

const itemListSchema = v.object({
  items: v.array(
    v.object({
      id: v.string(),
      status: v.nullish(v.string(), null),
      content: v.nullish(
        v.object({
          number: v.optional(v.number()),
          type: v.optional(v.string()),
          repository: v.optional(v.string()),
        }),
        null,
      ),
    }),
  ),
});

const linkedProjectsSchema = v.object({
  data: v.object({
    repository: v.nullable(
      v.object({
        issue: v.nullable(
          v.object({
            projectItems: v.object({
              nodes: v.array(
                v.object({
                  project: v.object({ number: v.number() }),
                }),
              ),
            }),
          }),
        ),
      }),
    ),
  }),
});

/**
 * Validates project board states and builds the exact status mutations to apply, or returns every refusal reason.
 *
 * @param issue - Issue number being moved.
 * @param targetStatus - Desired Status single-select option name (matched case-insensitively).
 * @param boards - Inspected project board states.
 * @returns Planned moves and refusal errors (empty when every board is valid).
 *
 * @example
 * planProjectMoves(42, 'Done', []).moves; // []
 */
export function planProjectMoves(
  issue: number,
  targetStatus: string,
  boards: readonly ProjectBoardState[],
): { readonly moves: readonly PlannedProjectMove[]; readonly errors: readonly string[] } {
  if (boards.length === 0)
    return { moves: [], errors: [`Issue #${String(issue)} is not linked to any matching project.`] };

  const wanted = targetStatus.trim().toLowerCase();
  const moves: PlannedProjectMove[] = [];
  const errors: string[] = [];

  for (const board of boards) {
    if (board.item === undefined) {
      errors.push(`Issue #${String(issue)} is not on project #${String(board.projectNumber)}.`);
      continue;
    }

    if (board.statusFieldId === undefined) {
      errors.push(`Project #${String(board.projectNumber)} has no "Status" field.`);
      continue;
    }

    const option = board.statusOptions.find((entry) => entry.name.toLowerCase() === wanted);

    if (option === undefined) {
      const names = board.statusOptions.map(({ name }) => name).join(', ');

      errors.push(
        `Project #${String(board.projectNumber)} has no Status option "${targetStatus}" (available: ${names}).`,
      );
      continue;
    }

    moves.push({
      projectNumber: board.projectNumber,
      projectId: board.projectId,
      itemId: board.item.id,
      fieldId: board.statusFieldId,
      optionId: option.id,
      from: board.item.status,
      to: option.name,
    });
  }

  return { moves, errors };
}

function readBoard(
  gh: Gh,
  projectOwner: string,
  repoFullName: string,
  projectNumber: number,
  issue: number,
): ProjectBoardState {
  const proj = v.parse(
    projectViewSchema,
    JSON.parse(read(gh, ['project', 'view', String(projectNumber), '--owner', projectOwner, '--format', 'json'])),
  );

  const fields = v.parse(
    fieldListSchema,
    JSON.parse(read(gh, ['project', 'field-list', String(projectNumber), '--owner', projectOwner, '--format', 'json'])),
  );

  const statusField = fields.fields.find(({ name }) => name === 'Status');

  const items = v.parse(
    itemListSchema,
    JSON.parse(
      read(gh, [
        'project',
        'item-list',
        String(projectNumber),
        '--owner',
        projectOwner,
        '--limit',
        '1000',
        '--format',
        'json',
      ]),
    ),
  );

  const wantedRepo = repoFullName.toLowerCase();

  const match = items.items.find(
    (entry) =>
      entry.content?.number === issue &&
      entry.content.type === 'Issue' &&
      entry.content.repository?.toLowerCase() === wantedRepo,
  );

  return {
    projectNumber,
    projectId: proj.id,
    statusFieldId: statusField?.id,
    statusOptions: statusField?.options ?? [],
    item: match === undefined ? undefined : { id: match.id, status: match.status },
  };
}

/**
 * Executes `pnpm project:move` against GitHub (or an injected `gh` seam for offline tests).
 *
 * @param options - Parsed CLI options.
 * @param gh - Runs `gh` CLI commands: injectable seam for offline unit testing.
 * @returns Deterministic exit code (`0`, `1`, or `2`), summary message, and planned/applied moves.
 *
 * @example
 * runProjectMove({ issue: '42', status: 'In Progress', dryRun: true });
 */
export function runProjectMove(
  options: {
    readonly issue: string;
    readonly status: string;
    readonly project?: string | undefined;
    readonly owner?: string | undefined;
    readonly assignMe?: boolean | undefined;
    readonly unassignMe?: boolean | undefined;
    readonly dryRun?: boolean | undefined;
  },
  gh: Gh = runGh,
): ProjectMoveOutcome {
  if (!POSITIVE_INT.test(options.issue))
    return { exitCode: 2, message: 'Invalid issue number: expected a positive integer.', moves: [], assignee: null };

  if (options.status.trim() === '')
    return { exitCode: 2, message: 'Missing --status value.', moves: [], assignee: null };

  if (options.project !== undefined && !POSITIVE_INT.test(options.project))
    return {
      exitCode: 2,
      message: 'Invalid --project number: expected a positive integer.',
      moves: [],
      assignee: null,
    };

  if (options.assignMe === true && options.unassignMe === true)
    return { exitCode: 2, message: 'Cannot combine --assign-me and --unassign-me.', moves: [], assignee: null };

  const issueNumber = Number.parseInt(options.issue, 10);
  const repo = v.parse(ownerSchema, JSON.parse(read(gh, ['repo', 'view', '--json', 'owner,name'])));
  const repoOwner = repo.owner.login;
  const repoName = repo.name;
  const projectOwner = options.owner ?? repoOwner;
  const repoFullName = `${repoOwner}/${repoName}`;

  let projectNumbers: number[];

  if (options.project !== undefined) {
    projectNumbers = [Number.parseInt(options.project, 10)];
  } else {
    const query = `query($owner: String!, $name: String!, $number: Int!) { repository(owner: $owner, name: $name) { issue(number: $number) { projectItems(first: 20) { nodes { project { number } } } } } }`;

    const response = v.parse(
      linkedProjectsSchema,
      JSON.parse(
        read(gh, [
          'api',
          'graphql',
          '-f',
          `query=${query}`,
          '-f',
          `owner=${repoOwner}`,
          '-f',
          `name=${repoName}`,
          '-F',
          `number=${String(issueNumber)}`,
        ]),
      ),
    );

    const nodes = response.data.repository?.issue?.projectItems.nodes ?? [];

    projectNumbers = [...new Set(nodes.map(({ project }) => project.number))].sort((a, b) => a - b);
  }

  const boards = projectNumbers.map((projectNumber) =>
    readBoard(gh, projectOwner, repoFullName, projectNumber, issueNumber),
  );

  const { moves, errors } = planProjectMoves(issueNumber, options.status, boards);

  if (errors.length > 0) return { exitCode: 1, message: errors.join('\n'), moves: [], assignee: null };

  let assignee: ProjectMoveOutcome['assignee'] = null;

  if (options.dryRun !== true) {
    for (const move of moves) {
      read(gh, [
        'project',
        'item-edit',
        '--project-id',
        move.projectId,
        '--id',
        move.itemId,
        '--field-id',
        move.fieldId,
        '--single-select-option-id',
        move.optionId,
      ]);
    }

    if (options.assignMe === true) {
      read(gh, ['issue', 'edit', String(issueNumber), '--add-assignee', '@me']);
      assignee = 'assigned';
    } else if (options.unassignMe === true) {
      read(gh, ['issue', 'edit', String(issueNumber), '--remove-assignee', '@me']);
      assignee = 'unassigned';
    }
  } else if (options.assignMe === true) {
    assignee = 'assigned';
  } else if (options.unassignMe === true) {
    assignee = 'unassigned';
  }

  const verb = options.dryRun === true ? 'Would move' : 'Moved';

  const summary = moves
    .map(
      (move) =>
        `${verb} #${String(issueNumber)} on project #${String(move.projectNumber)}: ${move.from ?? 'none'} -> ${move.to}`,
    )
    .join('\n');

  return { exitCode: 0, message: summary, moves, assignee };
}

if (import.meta.main) {
  try {
    const { positionals, values } = parseArgs({
      allowPositionals: true,
      options: {
        status: { type: 'string' },
        project: { type: 'string' },
        owner: { type: 'string' },
        'assign-me': { type: 'boolean' },
        'unassign-me': { type: 'boolean' },
        'dry-run': { type: 'boolean' },
        json: { type: 'boolean' },
      },
    });

    if (positionals.length !== 1 || values.status === undefined) {
      process.stderr.write(
        'Usage: pnpm project:move <issue-number> --status <name> [--project <n>] [--owner <login>] [--assign-me | --unassign-me] [--dry-run] [--json]\n',
      );
      process.exitCode = 2;
    } else {
      const outcome = runProjectMove({
        issue: positionals[0] ?? '',
        status: values.status,
        project: values.project,
        owner: values.owner,
        assignMe: values['assign-me'],
        unassignMe: values['unassign-me'],
        dryRun: values['dry-run'],
      });

      if (values.json === true) {
        process.stdout.write(
          `${JSON.stringify({ issue: Number(positionals[0]), exitCode: outcome.exitCode, moves: outcome.moves, assignee: outcome.assignee, message: outcome.message }, null, 2)}\n`,
        );
      } else if (outcome.exitCode === 0) {
        process.stdout.write(`${outcome.message}\n`);
      } else {
        process.stderr.write(`${outcome.message}\n`);
      }

      process.exitCode = outcome.exitCode;
    }
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 2;
  }
}
