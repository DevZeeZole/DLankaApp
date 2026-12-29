import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
} from '@angular/ssr/node';
import { isDevMode } from '@angular/core';
import compression from 'compression';
import express, { ErrorRequestHandler } from 'express';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { ARTICLE_SECTIONS, MOVED, PAGE_PATHS } from './app/content/catalog';
import { ApiAnswer, ArticleCard, publicApiBase, serverApiBase } from './app/core/api/public-api';
import { parseOrigin } from './app/core/config/site.config';

const browserDistFolder = join(import.meta.dirname, '../browser');
const siteOrigin = parseOrigin(process.env['SITE_URL']);

const app = express();
app.disable('x-powered-by');
app.use(compression());

// Only these host names are rendered; others get HTTP 400. Add more with NG_ALLOWED_HOSTS.
const angularApp = new AngularNodeAppEngine({
  allowedHosts: ['localhost', '127.0.0.1', ...(siteOrigin ? [new URL(siteOrigin).hostname] : [])],
});

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (siteOrigin.startsWith('https:')) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  next();
});

// Until SITE_URL is set there is no public address: crawlers are kept out and there is no sitemap.
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    siteOrigin
      ? `User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin}/sitemap.xml\n`
      : 'User-agent: *\nDisallow: /\n',
  );
});

for (const [from, to] of Object.entries(MOVED)) app.get(`/${from}`, (_req, res) => res.redirect(301, `/${to}`));

type SitemapEntry = { path: string; changed?: string };
// The last good answer per section, used while the API is down so that articles do not drop out of the sitemap.
const publishedArticles = new Map<string, SitemapEntry[]>();

async function articleEntries(section: (typeof ARTICLE_SECTIONS)[number]): Promise<SitemapEntry[]> {
  try {
    const response = await fetch(`${serverApiBase(process.env)}get-articles/${section.kind}`, { signal: AbortSignal.timeout(3_000) });
    const { isSuccessful, data } = (await response.json()) as ApiAnswer<ArticleCard[]>;
    if (isSuccessful && data) {
      const articles = data.map((article) => ({ path: `${section.slug}/${article.slug}`, changed: article.updatedOnUtc }));
      // An empty section is not worth a visit from a search engine.
      publishedArticles.set(section.slug, articles.length ? [{ path: section.slug }, ...articles] : []);
    }
  } catch {
    // Keep the last good answer.
  }
  return publishedArticles.get(section.slug) ?? [];
}

app.get('/sitemap.xml', async (_req, res, next) => {
  if (!siteOrigin) return next();
  const pages: SitemapEntry[] = PAGE_PATHS.map((path) => ({ path }));
  const articles = (await Promise.all(ARTICLE_SECTIONS.map(articleEntries))).flat();
  const urls = [...pages, ...articles]
    .map(({ path, changed }) => `  <url><loc>${siteOrigin}/${path}</loc>${changed ? `<lastmod>${changed.slice(0, 10)}</lastmod>` : ''}</url>`)
    .join('\n');
  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    );
});

// Built files carry a content hash, and the font a version, so they can be cached for a year. Other files from public/ keep
// their name: an hour.
app.use(
  express.static(browserDistFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, path) => {
      const hashed = /-[\w-]{8}\.(js|css)$|\.woff2$/.test(path);
      res.setHeader('Cache-Control', hashed ? 'public, max-age=31536000, immutable' : 'public, max-age=3600');
    },
  }),
);

// Where browsers reach the API: empty when it is on the same address as the website.
const apiOrigin = parseOrigin(publicApiBase(process.env));

/** Only scripts of this site run. A script that somebody manages to put into a page does not know the nonce. */
const contentSecurityPolicy = (nonce: string): string =>
  [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}'`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: https: ${apiOrigin}`,
    `connect-src 'self' ${apiOrigin}`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'self'`,
  ].join('; ');

app.use(async (req, res, next) => {
  const response = await angularApp.handle(req);
  if (!response) return next();
  const nonce = randomBytes(16).toString('base64');
  response.headers.forEach((value, name) => res.setHeader(name, value));
  // The dev server adds scripts of its own.
  if (!isDevMode()) res.setHeader('Content-Security-Policy', contentSecurityPolicy(nonce));
  res.status(response.status).send((await response.text()).replaceAll('__CSP_NONCE__', nonce));
});

// Without this, Express shows file paths and code lines to the visitor.
const onError: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  const isBadAddress = error instanceof URIError || error?.status === 400;
  if (!isBadAddress) console.error(error);
  res.status(isBadAddress ? 400 : 500).type('text/plain').send(isBadAddress ? 'This address is not valid.' : 'Something went wrong. Please try again.');
};
app.use(onError);

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }
    console.log(`Digital Lanka website listening on http://localhost:${port}`);
  });
}

/** Request handler used by the Angular CLI (dev server and build). */
export const reqHandler = createNodeRequestHandler(app);
