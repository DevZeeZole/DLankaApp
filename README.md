# Digital Lanka website

Public website: Angular 22 with server rendering, no component library.

## Commands

```bash
npm ci
npm start            # development, http://localhost:4300
npm test -- --watch=false
npm run build
npm run serve:ssr    # runs the production build, http://localhost:4000 (PORT changes it)
```

Angular 22 needs Node 22.22.3 or later. A matching Node is installed in this project (`node` in `devDependencies`), so
these npm scripts work with an older system Node. Do not run `ng` directly unless the system Node is new enough.

## Settings

| Variable | Purpose |
|---|---|
| `SITE_URL` | Public address, for example `https://example.com`. Turns on canonical links, `sitemap.xml` and indexing. **Without it the site tells search engines to stay away.** |
| `API_URL` | Where this server reaches DWings.Api, `http://localhost:1313` by default. Address only, no path and no `/` at the end |
| `PUBLIC_API_URL` | Where visitors' browsers reach the API. Same as `API_URL` when not set. Use `/` when a reverse proxy sends `/api` to the API. For another address, add the website to the API's `Cors:AllowedOrigins` |
| `PORT` | Server port, 4000 by default |
| `NG_ALLOWED_HOSTS` | Extra host names to accept, comma separated. `localhost` and the `SITE_URL` host are always accepted |

## Blog and case studies

Written in the admin (Website → Articles) and read from the API for each request, so a new article needs no build. The two
sections are listed in `ARTICLE_SECTIONS` in `catalog.ts`. A section without articles is kept out of `sitemap.xml` and search
results. An unknown article answers 404, and 503 while the API is down.

## Forms and reviews

`src/app/core/api/public-api.ts` is the only file that calls the API. Reviews are put into the page on the server, so search
engines read them. When the API is down, the site still works: the reviews page says they could not be loaded, and the
forms keep what the visitor typed.

## Security and speed

`src/server.ts` compresses answers, caches built files for a year and sends the security headers. Its Content-Security-Policy
lets only this site's scripts run: an inline script needs `nonce="__CSP_NONCE__"` in `index.html`, and a script, font or
frame from another address (analytics, maps, video) must be added to `contentSecurityPolicy()`. The policy is off in `npm start`,
so check such changes with `npm run build` and `npm run serve:ssr`.

`public/share.png` (1200 × 630) is shown when a page without its own picture is shared.

## Design

Colours, sizes and shared pieces (`.night`, `.page-head`, `.cards`, `.tile`) are in `src/styles.scss`. An area with the `night`
class is navy in both themes: it switches `color-scheme` to dark, and every colour token inside follows.

- `shared/icon.ts`: line icons. A new module, solution or service needs one under its slug.
- `shared/scene.ts`: drawn pictures, one for each solution.
- `pages/home/till-demo.*`: the working till in the hero. It runs in the browser only and calls no API.

## Pages and text

`src/app/content/` holds the text of the site.

- `catalog.ts` lists every module, solution and service. Routes, menus, footer, `sitemap.xml` and the 200 / 404 status
  all come from it. To add one, add it there, then write its text in `modules.ts`, `solutions.ts` or `services.ts`
  (the build fails until you do).
- For any other new page: add its path to `PAGE_PATHS` in `catalog.ts`, its route to `src/app/app.routes.ts`, and call
  `SeoService.apply()` in the component.
- A page that must stay out of search results goes in `UNLISTED_PATHS`, and calls `SeoService.apply()` without `path`.
- Describe a Biz360 feature only when it works in Biz360. `catalog.ts` lists what was left out as unfinished.

Company, product, phone and email are in `src/app/core/config/site.config.ts`. Phone and email
appear in the contact band once they are set. Colours, type and spacing are tokens in `src/styles.scss`.
