/**
 * The scaffolder's problems in words: one English template per diagnostic and conflict code, saying what is wrong
 * and how to fix it, for both command lines (`npm create figatellultimate`, `figatellultimate add`).
 *
 * Key design decisions:
 *     - Here rather than in each command line: the two print the same problems, and a code added without its
 *       template fails to compile (an exhaustive `switch`).
 *     - Plain text, no colors nor layout: a command line styles and places it; a conflict's fragment, the code to
 *       add by hand, is printed by the command line after its message.
 *
 * Invariants, checked by `describe.test.ts`:
 *     - Every code has a template naming the values it is about.
 */
import type { ApplyConflict } from './apply/conflicts.js';
import type { ScaffoldDiagnostic } from './plan/diagnostics.js';

const list = (items: readonly string[]): string => items.join(', ');

/**
 * What is wrong with a user's choice, and how to fix it.
 *
 * @param diagnostic - The problem.
 * @returns One or two English sentences, the suggestions included.
 *
 * @example
 * describeDiagnostic({ code: 'invalid-locale', data: { locale: 'EN' }, suggestions: ['en'] });
 * // '"EN" is not a locale code: lowercase, e.g. fr, en or pt-br. Did you mean en?'
 */
export function describeDiagnostic(diagnostic: ScaffoldDiagnostic): string {
  const hint = diagnostic.suggestions.length === 0 ? '' : ` Did you mean ${diagnostic.suggestions.join(' or ')}?`;

  return `${problem(diagnostic)}${hint}`;
}

function problem(diagnostic: ScaffoldDiagnostic): string {
  switch (diagnostic.code) {
    case 'invalid-project-name': {
      return `"${diagnostic.data.name}" cannot name an npm package: lowercase letters, digits, - and _.`;
    }

    case 'unknown-feature': {
      return `Unknown feature "${diagnostic.data.feature}": ${list(diagnostic.data.known)}.`;
    }

    case 'no-section': {
      return `A site needs a section: ${list(diagnostic.data.sections)}.`;
    }

    case 'conflicting-features': {
      return `"${diagnostic.data.feature}" and "${diagnostic.data.other}" cannot be in one project.`;
    }

    case 'no-locale': {
      return 'A site needs a locale, e.g. fr or en.';
    }

    case 'invalid-locale': {
      return `"${diagnostic.data.locale}" is not a locale code: lowercase, e.g. fr, en or pt-br.`;
    }

    case 'unknown-default-locale': {
      return `The default locale "${diagnostic.data.locale}" is not among the locales (${list(diagnostic.data.locales)}).`;
    }

    case 'invalid-origin': {
      return `"${diagnostic.data.origin}" is not a site address: an http or https origin, without a path.`;
    }

    case 'unknown-theme': {
      return `Unknown theme "${diagnostic.data.theme}": ${list(diagnostic.data.known)}.`;
    }

    case 'unknown-palette': {
      return `Unknown palette "${diagnostic.data.palette}": ${list(diagnostic.data.known)}.`;
    }

    case 'unknown-notation': {
      return `Unknown notation "${diagnostic.data.notation}": ${list(diagnostic.data.known)}.`;
    }

    case 'existing-locale': {
      return `The project has the locale "${diagnostic.data.locale}" already (${list(diagnostic.data.locales)}).`;
    }
  }
}

/**
 * Why a plan cannot be applied to a project, and what to do.
 *
 * @param conflict - The conflict.
 * @returns One or two English sentences; the fragment to add by hand is the conflict's own.
 *
 * @example
 * describeConflict({ code: 'file-exists', data: { feature: 'blog', file: 'lib/blog.ts' }, fragment: '…' });
 * // 'blog: lib/blog.ts exists with other content; move it away, or merge the content below by hand.'
 */
export function describeConflict(conflict: ApplyConflict): string {
  switch (conflict.code) {
    case 'file-exists': {
      const { feature, file } = conflict.data;

      return `${feature}: ${file} exists with other content; move it away, or merge the content below by hand.`;
    }

    case 'missing-file': {
      const { feature, file } = conflict.data;

      return `${feature}: ${file} is missing; restore it, or add the code below where it belongs.`;
    }

    case 'missing-root': {
      const { feature, file, root } = conflict.data;

      return `${feature}: ${file} has no ${root}; add the code below where it belongs.`;
    }

    case 'unexpected-shape': {
      const { feature, file, root, path, expected } = conflict.data;

      return `${feature}: in ${file}, ${[root, ...path].join('.')} is not an ${expected}; add the code below by hand.`;
    }

    case 'entry-differs': {
      const { feature, file, root, path, found } = conflict.data;

      return `${feature}: in ${file}, ${[root, ...path].join('.')} has ${found}; make it the code below by hand.`;
    }

    case 'import-clash': {
      const { feature, file, name, from } = conflict.data;

      return `${feature}: ${file} imports ${name} from ${from} already; rename one, then add the import below.`;
    }

    case 'script-differs': {
      const { feature, script, found } = conflict.data;

      return `${feature}: package.json runs "${script}" as "${found}"; merge the script below by hand.`;
    }

    case 'unreadable-package-json': {
      return 'package.json is missing or is not a JSON object; fix it, then run the command again.';
    }

    case 'unreadable-locales': {
      return `${conflict.data.file} does not list its locales as defineLocales({ list, default }); add the locale by hand.`;
    }
  }
}
