/**
 * Pure texts of the home page's prompts (`home-prompts.tsx`).
 *
 *     typed name ──> slugifySiteName ──> the site's folder, accepted by every system
 *     prompt template + typed name ──> renderPrompt ──> text for an AI assistant, the command in it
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
 * slugifySiteName('L’Empire d’Igor!', 'Your site'); // 'l-empire-d-igor'
 * slugifySiteName('Cœur Été', 'Your site'); // 'coeur-ete'
 * slugifySiteName('', 'Your site'); // 'your-site'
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

/**
 * Fills a prompt with the site's name.
 *
 * @param template - Text holding `{command}`, `{folder}` and `{name}`.
 * @param site - The name as typed, the one used when none is, and the site's language.
 * @returns The prompt, the typed name kept on one line.
 *
 * @example
 * renderPrompt('{command}', { name: '', fallbackName: 'Your site', locale: 'en' });
 * // 'npm create -y figatellultimate@latest your-site -- --locales en --yes'
 */
export function renderPrompt(
  template: string,
  { name, fallbackName, locale }: { readonly name: string; readonly fallbackName: string; readonly locale: string },
): string {
  const folder = slugifySiteName(name, fallbackName);

  const values: Readonly<Record<string, string>> = {
    // `-y` answers npm, `--yes` every question of the scaffolder.
    command: `npm create -y figatellultimate@latest ${folder} -- --locales ${locale} --yes`,
    folder,
    name: name.replace(/[\s\p{C}]+/gu, ' ').trim() || fallbackName,
  };

  return template.replace(/\{(command|folder|name)\}/g, (_, key: string) => values[key] ?? '');
}
