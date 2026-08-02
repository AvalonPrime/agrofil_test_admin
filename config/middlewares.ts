import type { Core } from '@strapi/strapi';

function hostFromUrl(url?: string) {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/\/$/, '') || null;
  }
}

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Middlewares => {
  const r2PublicHost = hostFromUrl(env('R2_PUBLIC_URL'));
  const r2EndpointHost = hostFromUrl(env('R2_ENDPOINT'));
  const mediaHosts = [r2PublicHost, r2EndpointHost].filter(Boolean) as string[];

  return [
    'strapi::logger',
    'strapi::errors',
    {
      name: 'strapi::security',
      config: {
        contentSecurityPolicy: {
          useDefaults: true,
          directives: {
            'connect-src': ["'self'", 'https:'],
            'img-src': ["'self'", 'data:', 'blob:', 'market-assets.strapi.io', ...mediaHosts],
            'media-src': ["'self'", 'data:', 'blob:', 'market-assets.strapi.io', ...mediaHosts],
            upgradeInsecureRequests: null,
          },
        },
      },
    },
    {
      name: 'strapi::cors',
      config: {
        origin: [
          'http://localhost:3000',
          'http://127.0.0.1:3000',
          'http://localhost:3001',
          'https://agrofiltest-production.up.railway.app',
          // Extra origins: comma-separated full URLs, e.g. https://www.example.com
          ...env('CORS_ORIGINS', '')
            .split(',')
            .map((s: string) => s.trim())
            .filter(Boolean),
        ],
        headers: '*',
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
        credentials: true,
      },
    },
    'strapi::poweredBy',
    'strapi::query',
    'strapi::body',
    'strapi::session',
    'strapi::favicon',
    'strapi::public',
  ];
};

export default config;
