import { RenderMode, ServerRoute } from '@angular/ssr';
import { ARTICLE_PATHS, PAGE_PATHS, UNLISTED_PATHS } from './content/catalog';

// Anything not in these lists is answered with a real 404 status.
// An unknown article gets its 404 from articleResolver.
// Rendered per request (not at build time) because canonical URLs depend on SITE_URL.
export const serverRoutes: ServerRoute[] = [
  ...[...PAGE_PATHS, ...UNLISTED_PATHS, ...ARTICLE_PATHS].map((path): ServerRoute => ({ path, renderMode: RenderMode.Server })),
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
