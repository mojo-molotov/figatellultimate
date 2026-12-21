/** Static Web App Manifest (`/manifest.webmanifest`) built from the site identity and generated icons. */
import { webManifestOf } from '@figatellultimate/site';

import { site } from '../../site';

export const generateStaticParams = (): Record<string, never>[] => [{}];

export function GET(): Response {
  const manifest = webManifestOf({
    name: site.name ?? 'figatellultimate',
    startUrl: '/',
    display: 'standalone',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  });

  return new Response(JSON.stringify(manifest), {
    headers: { 'content-type': 'application/manifest+json; charset=utf-8' },
  });
}
