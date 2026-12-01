import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AI Support Platform',
    short_name: 'AI Support',
    description:
      'Multi-tenant AI customer support console with document indexing, live agent handoff, and resolution analytics.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f6f6f7',
    theme_color: '#141415',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  };
}
