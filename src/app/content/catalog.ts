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
// bank transfer files, EPF / ETF returns, Help Desk, Live Support, Reports.
// Accounts covers cheques and the parties they go to. Ledgers, journals, trial balance and profit and loss were not found there.
export const MODULES = [
  { slug: 'point-of-sale', name: 'Point of sale', summary: 'Tills, shifts, returns, loyalty and day-end.' },
  { slug: 'inventory', name: 'Inventory', summary: 'Goods received, transfers, stock counts and wastage.' },
  { slug: 'sales', name: 'Sales', summary: 'Orders, invoices, payments, routes and field visits.' },
  { slug: 'production', name: 'Production', summary: 'Bills of materials, production plans and finished stock.' },
  { slug: 'payroll', name: 'Payroll', summary: 'Attendance, leave, rosters, loans and salary runs.' },
  { slug: 'accounts', name: 'Accounts', summary: 'Cheques in hand, deposits, returns and release dates.' },
  { slug: 'e-commerce', name: 'E-commerce', summary: 'Your online store, orders, offers and customer reviews.' },
] as const satisfies readonly CatalogItem[];

export const SOLUTIONS = [
  { slug: 'retail', name: 'Retail', summary: 'Shops with one till or many branches.' },
  { slug: 'manufacturing', name: 'Manufacturing', summary: 'Workshops and factories that sell what they make.' },
  { slug: 'distribution', name: 'Distribution', summary: 'Wholesalers with sales reps on the road.' },
  { slug: 'online-stores', name: 'Online stores', summary: 'Shops that sell at the counter and on the web.' },
] as const satisfies readonly CatalogItem[];

/** In the order of the four areas below. */
const ALL_SERVICES = [
  { slug: 'custom-software', name: 'Custom software', summary: 'A system built around the way you work.' },
  { slug: 'business-systems', name: 'Business systems and ERP', summary: 'One system for the whole business.' },
  { slug: 'saas-products', name: 'SaaS product development', summary: 'From product idea to software your customers subscribe to.' },
  { slug: 'digital-marketing', name: 'Digital marketing and growth', summary: 'Reach the right people and learn what brings them in.' },
  { slug: 'brand-identity', name: 'Brand identity', summary: 'A name, look and voice people recognise.' },
  { slug: 'creative-campaigns', name: 'Creative campaigns', summary: 'One clear idea, carried across your channels.' },
  { slug: 'websites-and-stores', name: 'Websites and online stores', summary: 'Found by the right people, easy to buy from.' },
  { slug: 'mobile-apps', name: 'Mobile apps', summary: 'For your customers, your staff, or both.' },
  { slug: 'ui-ux-design', name: 'UI and UX design', summary: 'Tested with people before it is built.' },
  { slug: 'integrations-and-automation', name: 'Integrations and automation', summary: 'Enter it once, use it everywhere.' },
  { slug: 'technology-consulting', name: 'Technology consulting', summary: 'Decide what to buy, build, connect or replace.' },
  { slug: 'ai-and-data', name: 'AI and data', summary: 'Dashboards, document reading and assistants.' },
  { slug: 'cloud-and-security', name: 'Cloud, hosting and security', summary: 'Set up around what you run.' },
  { slug: 'support-and-care', name: 'Support and care', summary: 'Fixes, updates and improvements after launch.' },
] as const satisfies readonly CatalogItem[];
export type ServiceSlug = (typeof ALL_SERVICES)[number]['slug'];

/** A service named here disappears from the whole site: its page, the menus, the sitemap and the links to it. */
const NOT_OFFERED: readonly ServiceSlug[] = [];
export const SERVICES = ALL_SERVICES.filter((service) => !NOT_OFFERED.includes(service.slug));

const AREAS: readonly { name: string; text: string; services: readonly ServiceSlug[] }[] = [
  {
    name: 'Software and SaaS',
    text: 'Systems built around the way your business works.',
    services: ['custom-software', 'business-systems', 'saas-products'],
  },
  {
    name: 'Marketing and creative',
    text: 'A clear brand, and marketing that gives people a reason to choose you.',
    services: ['digital-marketing', 'brand-identity', 'creative-campaigns'],
  },
  {
    name: 'Web and mobile',
    text: 'The places where customers find you, buy from you and come back.',
    services: ['websites-and-stores', 'mobile-apps', 'ui-ux-design'],
  },
  {
    name: 'Automation and technology',
    text: 'Connected systems, less retyping, and advice you can act on.',
    services: ['integrations-and-automation', 'technology-consulting', 'ai-and-data', 'cloud-and-security', 'support-and-care'],
  },
];
/** The four areas of work, each with its services. */
export const SERVICE_AREAS = AREAS.map(({ name, text, services }) => ({
  name,
  text,
  items: SERVICES.filter((service) => services.includes(service.slug)),
})).filter((area) => area.items.length > 0);

/** Old addresses and where they went. Answered with a permanent redirect (server.ts). */
export const MOVED: Readonly<Record<string, string>> = {
  'services/web-and-mobile-apps': 'services/mobile-apps',
  'services/integrations': 'services/integrations-and-automation',
};

export type ModuleSlug = (typeof MODULES)[number]['slug'];
export type SolutionSlug = (typeof SOLUTIONS)[number]['slug'];

export const moduleName = (slug: ModuleSlug): string => MODULES.find((m) => m.slug === slug)!.name;

/** Written in the admin and read from the API. "kind" is EnumArticleKind in DWings.Api. */
export const ARTICLE_SECTIONS = [
  {
    slug: 'case-studies', kind: 2, name: 'Case studies', heading: 'What we built, and what changed', back: 'All case studies',
    summary: 'Each project shows the situation, what we did and the result.',
    description: 'Case studies from Digital Lanka: real software, marketing and technology projects, what we did and what changed.',
    empty: 'Our first case study is on its way.',
  },
  {
    slug: 'blog', kind: 1, name: 'Blog', heading: 'Notes on software, brands and running a business', back: 'All posts',
    summary: 'Practical writing on business systems, marketing, branding and selling online.',
    description: 'Practical articles from Digital Lanka about business software, digital marketing, branding, automation and selling online.',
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
  'about',
  'contact',
  'reviews',
  'plan-a-project',
  'book-a-demo',
];
