/**
 * Pure texts of the home page's prompts (`home-prompts.tsx`).
 *
 *     typed name ──> slugifySiteName ──> the site's folder, accepted by every system
 *     prompt template + typed name ──> renderPromptParts / renderPrompt ──> highlighted parts & plain text for AI
 *
 * Key design decision: the command carries `--yes`, so that an assistant without a keyboard can run it; a test
 * parses it with the scaffolder's own code.
 */

/** Letters Unicode does not split into a base letter and an accent. */
const LETTERS: Readonly<Record<string, string>> = {
  œ: 'oe',
  æ: 'ae',
  ß: 'ss',
  ø: 'o',
  ł: 'l',
  đ: 'd',
  ð: 'd',
  þ: 'th',
  ı: 'i',
};

/** Names Windows keeps for its devices: no folder can have them. */
const WINDOWS_DEVICE = /^(?:con|prn|aux|nul|com\d|lpt\d)$/;

/**
 * Turns a typed site name into a kebab-case folder name that Linux, macOS, Windows and npm all accept.
 *
 * @param name - The name as typed.
 * @param fallbackName - The name used when nothing usable is typed.
 * @returns Lowercase ASCII letters, digits and hyphens.
 *
 * @example
 * slugifySiteName('L’Empire d’Igor!', 'Your website'); // 'l-empire-d-igor'
 * slugifySiteName('Cœur Été', 'Your website'); // 'coeur-ete'
 * slugifySiteName('', 'Your website'); // 'your-website'
 */
export function slugifySiteName(name: string, fallbackName: string): string {
  const slug = (text: string): string =>
    text
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[œæßøłđðþı]/g, (letter) => LETTERS[letter] ?? '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32)
      .replace(/-+$/, '');

  const folder = slug(name) || slug(fallbackName);

  return WINDOWS_DEVICE.test(folder) ? `${folder}-site` : folder;
}

/** One slice of a rendered prompt, flagging values derived from the user's site name. */
export interface PromptPart {
  readonly text: string;
  readonly highlight: boolean;
}

/**
 * Splits a prompt template into plain and site-name-derived parts so the UI can highlight every value filled from the
 * user's site name while keeping copied plain text identical.
 *
 * @param template - Text holding `{command}`, `{folder}` and `{name}`.
 * @param site - The name as typed, the one used when none is, and the site's language.
 * @returns Ordered prompt segments with `highlight: true` on values tied to the site name.
 */
export function renderPromptParts(
  template: string,
  { name, fallbackName, locale }: { readonly name: string; readonly fallbackName: string; readonly locale: string },
): readonly PromptPart[] {
  const folder = slugifySiteName(name, fallbackName);
  const displayName = name.replace(/[\s\p{C}]+/gu, ' ').trim() || fallbackName;
  const parts: PromptPart[] = [];
  const tokenPattern = /\{(command|folder|name)\}/g;
  let cursor = 0;

  for (const match of template.matchAll(tokenPattern)) {
    const start = match.index;

    if (start > cursor) {
      parts.push({ text: template.slice(cursor, start), highlight: false });
    }

    const key = match[1];

    if (key === 'command') {
      // `-y` answers npm, `--yes` every question of the scaffolder.
      parts.push(
        { text: 'npm create -y figatellultimate@latest ', highlight: false },
        { text: folder, highlight: true },
        { text: ` -- --locales ${locale} --yes`, highlight: false },
      );
    } else if (key === 'folder') {
      parts.push({ text: folder, highlight: true });
    } else if (key === 'name') {
      parts.push({ text: displayName, highlight: true });
    }

    cursor = start + match[0].length;
  }

  if (cursor < template.length) {
    parts.push({ text: template.slice(cursor), highlight: false });
  }

  return parts;
}

/**
 * Fills a prompt with the site's name.
 *
 * @param template - Text holding `{command}`, `{folder}` and `{name}`.
 * @param site - The name as typed, the one used when none is, and the site's language.
 * @returns The prompt, the typed name kept on one line.
 *
 * @example
 * renderPrompt('{command}', { name: '', fallbackName: 'Your website', locale: 'en' });
 * // 'npm create -y figatellultimate@latest your-website -- --locales en --yes'
 */
export function renderPrompt(
  template: string,
  site: { readonly name: string; readonly fallbackName: string; readonly locale: string },
): string {
  return renderPromptParts(template, site)
    .map(({ text }) => text)
    .join('');
}
