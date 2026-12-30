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

One idea runs through the whole site: **360 glass blades**, shared between the seven Biz360 modules. They stand behind the page and take
the shape of what the page is about: a ring, a shop aisle, a production line, a route, a receipt, a city. They move
because something happened: a sale in the till, a choice, the scroll position, a completed form field.

- `core/scene/looks.ts`: the name and sky of each shape, and which module, solution or service uses which.
- `core/scene/formations.ts`: the shapes. `place()` says where blade `i` stands at time `t`.
- `core/scene/blades.ts`: draws them with WebGL, without a 3D library. Loaded after the page is ready. It draws fewer pixels
  on a slow device, then a still picture, and stops when no scene is on the screen.
- `core/scene/scene.ts`: what sections, menu, till and forms use to tell the picture what to show.
- `appStage="aisle"` on a section shows a shape behind it. A first child with class `pin` stays while the visitor scrolls.
  A section with class `band` is a solid reading area. Without WebGL or scripts each stage has a sky of its own.

A new module, solution or service needs an entry in `looks.ts` (the build fails until it has one).

Rules: vermilion (`--live`) only where something is happening or where you can act. Text never waits for an animation.
Visitors who ask for less motion get still shapes and plain lists. Numbers in the till and the documents are examples and say so.

The font is Mona Sans (`public/fonts`), whose letters can also widen: names stretch when they are chosen.
Colours, type, spacing and shared pieces (`.head`, `.words`, `.band`, `.ledger`, `.split`, `.sheet`, `.btn`) are in `src/styles.scss`.
The home page tells one day from dawn to dusk, so it ignores the light and dark switch. Other pages follow it.

- `pages/home/`: five steps, each for the question a visitor has at that moment: arrive (hero), choose a goal, see the answer
  (both in `journey.ts`), trust, start (the planner). The goal is in the address, `/?goal=idea`, so a campaign can link to it.
  Goals and problems are `GOALS` and `PROBLEMS` in `content/home.ts`. **Keep new content off this page**: put it on the page where
  a visitor would look for it. The five examples and the industries are in `pages/listing/`, the Biz360 day in `pages/product/`,
  the cost guide in `pages/plan/`, the scores in `pages/about/`.
- `shared/planner`: one question and four fields. The rest is under "Add more details", open only on `/plan-a-project`.
- `shared/demos/`: the five working examples. They run in the browser only, call no API and use invented figures.
  `shared/ui-frame.*` is the window they are drawn in.
- `core/plan-store.ts` and `shared/planner.*`: the project brief. It stays while the visitor moves between pages, and is
  sent with `create-demo-request`, so it arrives in the admin under Demo requests, with the brief as its message.
- `core/till-store.ts`, `pages/product/till.ts` and `pages/product/sale-walk.ts`: the till and the sale on the Biz360 page.
- `shared/index-links.ts`: names that change the picture.
- `core/layout/nav.*`: the navigation, which becomes a dock at the bottom on phones.

## Pages and text

`src/app/content/` holds the text of the site.

- `catalog.ts` lists every module, solution and service. Routes, menus, footer, `sitemap.xml` and the 200 / 404 status
  all come from it. To add one, add it there, then write its text in `modules.ts`, `solutions.ts` or `services.ts`
  (the build fails until you do).
- `company.ts` holds the About page and the steps on the Contact page. Add company facts only once they are confirmed.
- A service belongs to one of the four areas in `AREAS` in `catalog.ts`. The menu shows Capabilities (`/services`), Products
  (`/biz360`), Industries (`/solutions`), Our work (`/case-studies`), About and Contact.
- `ENQUIRIES` in `home.ts` are the choices on the Contact page and at the end of pages. `/contact?need=brand` opens the brief
  with that service chosen. `<app-contact-band about="work" />` asks this question, without `about` it asks for a Biz360 demo.
- `home.ts` holds the home page, the examples, the project stages and the planner's answers. `services.ts` holds the service pages.
- To take a service off the site, name it in `NOT_OFFERED` in `catalog.ts`. Its page, menu entries and links go with it.
  An old address that should lead somewhere else goes in `MOVED`.
- The scores in `TRUST` (`home.ts`) were measured with Lighthouse. Measure again after larger changes, and correct them.
- For any other new page: add its path to `PAGE_PATHS` in `catalog.ts`, its route to `src/app/app.routes.ts`, and call
  `SeoService.apply()` in the component.
- A page that must stay out of search results goes in `UNLISTED_PATHS`, and calls `SeoService.apply()` without `path`.
- Describe a Biz360 feature only when it works in Biz360. `catalog.ts` lists what was left out as unfinished.

Company, product and contact details are in `src/app/core/config/site.config.ts`. **Phone, email, WhatsApp, address and opening
hours are still empty.** The Contact page shows an empty one as "To be added", without a link. Phone and email appear in the last
section and the footer once they are set. Colours, type and spacing are tokens in `src/styles.scss`.
