/**
 * What identifies the version of figatellultimate's MDX plugins, for the key a compiled page is cached under.
 *
 * Key design decision: Content Collections identifies a cached value by the text of the configuration, in which a
 * package is a name: after an upgrade, a kept cache (a machine's, a host's between two builds) would go on serving the
 * pages the previous version compiled. The code files themselves are read, not the package's version, which does not
 * move while the plugins are worked on.
 *
 * Invariants, checked by `mdx.test.ts`:
 *     - Other code gives another fingerprint, other types do not.
 *
 * Limitations: a plugin of the app's own choice (Shiki, `remark-gfm`) is not covered: after its upgrade, the cache is
 * deleted by hand, as the documentation of the caches says.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** A code file, not its types. */
const CODE = /(?<!\.d)\.[jt]s$/;

/**
 * A digest of a folder's code files, their names included.
 *
 * @param directory - The folder the plugins are run from.
 * @returns The digest, the same for the same code.
 */
export function pluginsFingerprint(directory: string): string {
  const hash = createHash('sha256');

  for (const name of readdirSync(directory)
    .filter((file) => CODE.test(file))
    .sort())
    hash
      .update(`${name}\0`)
      .update(readFileSync(join(directory, name)))
      .update('\0');

  return hash.digest('base64url').slice(0, 16);
}
