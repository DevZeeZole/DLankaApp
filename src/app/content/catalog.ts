/**
 * The site map. Routes, server routes (200 or 404), menus, footer and sitemap.xml are all built from these lists.
 * Page text lives next to this file in modules.ts, solutions.ts and services.ts.
 */
export interface CatalogItem {
  slug: string;
  name: string;
  summary: string;
}

// Biz360 features are listed only when the Biz360 code really does them (checked 2026-12-28).
// Left out on purpose, still unfinished there: production progress, material requisition, QA completion,
// bank transfer files, EPF / ETF returns, Help Desk, Live Support, Accounts, Reports.
export const MODULES = [
  { slug: 'point-of-sale', name: 'Point of sale', summary: 'Tills, shifts, returns, loyalty and day-end.' },
  { slug: 'inventory', name: 'Inventory', summary: 'Goods received, transfers, stock counts and wastage.' },
  { slug: 'sales', name: 'Sales', summary: 'Orders, invoices, payments, routes and field visits.' },
  { slug: 'production', name: 'Production', summary: 'Bills of materials, production plans and finished stock.' },
  { slug: 'payroll', name: 'Payroll', summary: 'Attendance, leave, rosters, loans and salary runs.' },
  { slug: 'e-commerce', name: 'E-commerce', summary: 'Your online store, orders, offers and customer reviews.' },
] as const satisfies readonly CatalogItem[];

export const SOLUTIONS = [
  { slug: 'retail', name: 'Retail', summary: 'Shops with one till or many branches.' },
  { slug: 'manufacturing', name: 'Manufacturing', summary: 'Workshops and factories that sell what they make.' },
  { slug: 'distribution', name: 'Distribution', summary: 'Wholesalers with sales reps on the road.' },
  { slug: 'online-stores', name: 'Online stores', summary: 'Shops that sell at the counter and on the web.' },
] as const satisfies readonly CatalogItem[];

export const SERVICES = [
  { slug: 'custom-software', name: 'Custom software', summary: 'Systems built around the way you already work.' },
  { slug: 'web-and-mobile-apps', name: 'Web and mobile apps', summary: 'Apps for your customers, your staff, or both.' },
  { slug: 'integrations', name: 'Integrations', summary: 'Your systems passing data to each other, without retyping.' },
] as const satisfies readonly CatalogItem[];

export type ModuleSlug = (typeof MODULES)[number]['slug'];
export type SolutionSlug = (typeof SOLUTIONS)[number]['slug'];
export type ServiceSlug = (typeof SERVICES)[number]['slug'];

export const moduleName = (slug: ModuleSlug): string => MODULES.find((m) => m.slug === slug)!.name;

/** Written in the admin and read from the API. "kind" is EnumArticleKind in DWings.Api. */
export const ARTICLE_SECTIONS = [
  {
    slug: 'case-studies', kind: 2, name: 'Case studies', heading: 'What we built, and what changed', back: 'All case studies',
    summary: 'Real projects: the situation, what we did, and what is different now.',
    description: 'Case studies from Digital Lanka: how businesses use Biz360 and custom software, what we did for them and what changed.',
    empty: 'Our first case study is on its way.',
  },
  {
    slug: 'blog', kind: 1, name: 'Blog', heading: 'Notes on running a business with software', back: 'All posts',
    summary: 'Practical writing on tills, stock, production, payroll and selling online.',
    description: 'Practical articles from Digital Lanka about tills, stock, production, payroll, online selling and choosing business software.',
    empty: 'Our first post is on its way.',
  },
] as const;

export type ArticleSection = (typeof ARTICLE_SECTIONS)[number];

/** In sitemap.xml only once something is published in them (server.ts). */
export const ARTICLE_PATHS: readonly string[] = ARTICLE_SECTIONS.flatMap((s) => [s.slug, `${s.slug}/:slug`]);

/** Reachable, but kept out of sitemap.xml and search results. */
export const UNLISTED_PATHS: readonly string[] = ['write-a-review'];

/** Every fixed public page, without the leading slash. */
export const PAGE_PATHS: readonly string[] = [
  '',
  'biz360',
  ...MODULES.map((m) => `biz360/${m.slug}`),
  'solutions',
  ...SOLUTIONS.map((s) => `solutions/${s.slug}`),
  'services',
  ...SERVICES.map((s) => `services/${s.slug}`),
  'reviews',
  'book-a-demo',
];
