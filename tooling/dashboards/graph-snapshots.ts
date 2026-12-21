import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { arr } from './kit.ts';

/** Capture only raw graphs before the publisher replaces the latest dashboard and SVGs. */
export function graphArchive(
  previous: string,
  assets: string,
  meta: {
    readonly run?: { readonly number: string; readonly url: string } | undefined;
    readonly published?: string | undefined;
    readonly commit?: { readonly url: string } | undefined;
  },
  sha: string | undefined,
  limit: number,
) {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new Error('Invalid graph snapshot limit');

  const source = join(assets, 'graphs.json');

  if (!existsSync(source)) return undefined;

  const path = join(previous, 'graph-history.json');
  const recorded: unknown = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : [];
  const current = meta.run?.number;
  const entries = new Map<string, unknown>();

  if (current !== undefined && /^\d+$/.test(current) && sha !== undefined) {
    entries.set(current, {
      number: current,
      sha,
      published: meta.published,
      url: meta.run?.url,
      commit: meta.commit?.url,
    });
  }

  for (const item of arr(recorded)) {
    if (entries.size >= limit) break;

    if (typeof item !== 'object' || item === null || !('number' in item)) continue;

    const run = item.number;

    if (typeof run !== 'string' || !/^\d+$/.test(run) || entries.has(run)) continue;

    if (existsSync(join(previous, `graph-${run}.json`))) entries.set(run, item);
  }

  const files = Array.from(entries.keys(), (run) => ({
    name: `graph-${run}.json`,
    data: readFileSync(run === current ? source : join(previous, `graph-${run}.json`)),
  }));

  return (destination: string): void => {
    for (const file of files) writeFileSync(join(destination, file.name), file.data);

    writeFileSync(join(destination, 'graph-history.json'), JSON.stringify([...entries.values()]));
  };
}
