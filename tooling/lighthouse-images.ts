/** Markdown contract shared by the Lighthouse runner and both report renderers. */
export const LIGHTHOUSE_IMAGES_HEADING = '### Optimized `/_next/image` files';

/** Kept runs before the switch to remote previews used the Downloaded heading. */
export function isLighthouseImagesHeading(line: string): boolean {
  return line === LIGHTHOUSE_IMAGES_HEADING || line === '### Downloaded `/_next/image` files';
}
