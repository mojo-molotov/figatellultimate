/**
 * Same-origin relative URL validation shared by the headless search client and its React UI.
 *
 * Rejects external origins, protocol-relative URLs (`//evil.com`), backslash tricks (`/\evil.com`), and ASCII control
 * characters (`/\t/evil.com`) that browsers normalize into cross-origin URLs.
 */
const SAFE_RELATIVE_URL = /^\/(?![/\\])[^\\]*$/;
const URL_ORIGIN = 'https://figatellultimate.invalid';

/**
 * Checks whether a URL is a safe same-origin relative path (starts with `/`, no backslashes or control characters).
 *
 * @param value - The URL candidate to validate.
 * @returns `true` when `value` stays on the same origin as a relative path.
 */
export function isSafeRelativeUrl(value: string): boolean {
  if (
    !SAFE_RELATIVE_URL.test(value) ||
    Array.from(value).some((character) => {
      const code = character.codePointAt(0) ?? 0;

      return code <= 31 || code === 127;
    })
  ) {
    return false;
  }

  try {
    return new URL(value, URL_ORIGIN).origin === URL_ORIGIN;
  } catch {
    return false;
  }
}
