import type { FormName } from '../pages/home/story/forms';
import { PAGE_PATHS, SERVICES, ServiceSlug, SolutionSlug } from './catalog';
import { ABOUT } from './company';
import { Pair } from './home';
import { FlowStep, SOLUTION_CONTENT } from './solutions';

/** The home page: one shop owner who starts with a full store room and a notebook, and what fills each gap on the way up. */
export const OPENING = {
  title: 'We create digital possibilities.',
  then: 'Shape brands. Move businesses forward.',
  lead: 'From your first idea and brand identity to technology, marketing, automation and ongoing digital growth.',
  dive: 'Every big business was once one small startup.',
} as const;

/** The four sides of the work, in the order of the poster: shop, phone, cloud, growth chart. d: the lines of the icon. */
export const FACETS = [
  { name: 'Brand', text: 'A name people know', d: 'M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 012.4 0l1 1a1.7 1.7 0 010 2.4L8.6 18.8zM14 6.6l3.4 3.4' },
  { name: 'Marketing', text: 'Messages that reach them', d: 'M4 10v4h3l9 4.5v-13L7 10zM8 14.4l1.4 5h2.4l-1.2-3.8M19 9.5a4 4 0 010 5' },
  { name: 'Technology', text: 'Tools that do the work', d: 'M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15' },
  { name: 'Growth', text: 'Results you can follow', d: 'M4 20h16M6 16v-3M11 16v-6M16 16V8M4 8.5l5-4 4 2 6.5-4M16 2.3l3.6.2-.4 3.6' },
] as const;

/** Ways to earn, in the order in which the shop gets them. */
export const WAYS = ['Counter', 'Branches', 'Shops you supply', 'Online', 'Own products'] as const;
const NUMBERS = ['', 'One way', 'Two ways', 'Three ways', 'Four ways', 'Five ways'];
export const waysText = (count: number): string => `${NUMBERS[count]} to earn`;

/** What we add: name, what it brings, its page, and the moment of the customer's evening it belongs to. */
export type Added = readonly [string, string, string, string?];
export interface Chapter {
  form: FormName;
  /** How many ways to earn the shop has by now. */
  ways: number;
  title: string;
  text: string;
  gap: string;
  add: readonly Added[];
  now: string;
}
// The order in which shops really grow: stock, counter, reps, online, own goods, people and money.
// Not said, because the Biz360 build does not show it finished: material requests, production progress, quality checks,
// IMEI numbers, warranties and delivery tracking.
const ALL_CHAPTERS: readonly Chapter[] = [
  {
    form: 'town1', ways: 1,
    title: 'A shop with an ordinary name',
    text: 'You buy well, you sell well, and people trust you. The store room fills up. The list of what is in it stays in your head.',
    gap: 'A customer asks for something you surely have. Nobody can find it, so you buy it again.',
    add: [['Inventory', 'Goods received, batches with cost and expiry, stock counts and wastage', 'biz360/inventory']],
    now: 'Know what you have, where it is and what it cost you.',
  },
  {
    form: 'town2', ways: 2,
    title: 'The counter gets busy',
    text: 'The queue reaches the door. Business is good enough to open a second branch across town.',
    gap: 'Bills are written by hand, the drawer never matches, and you cannot see the other shop.',
    add: [
      ['Point of sale', 'Fast bills, sizes and colours, returns, repair jobs, shifts and day-end', 'biz360/point-of-sale'],
      ['Stock across branches', 'Transfers, counted when they leave and when they arrive', 'biz360/inventory'],
    ],
    now: 'Serve faster, close the day with the drawer counted, and see both shops.',
  },
  {
    form: 'town3', ways: 3,
    title: 'Other shops want your goods',
    text: 'You buy better than they do, so they start to buy from you. Now you have reps on the road.',
    gap: 'Orders come by phone. Nobody knows which shops were visited, or who still owes you.',
    add: [
      ['Sales', 'Areas, routes and visit plans, orders on the rep’s phone, invoices and payments', 'biz360/sales'],
      ['Automation', 'An approved order moves on without being typed again', 'services/integrations-and-automation'],
    ],
    now: 'Plan every route, and take the order while your rep stands in the shop.',
  },
  {
    form: 'town4', ways: 4,
    title: 'People look for you online',
    text: 'Someone hears your name and searches for it at eleven at night. The ordinary name now has to be a brand.',
    gap: 'They find an old photo and no prices, and buy somewhere else.',
    add: [
      ['Digital marketing', 'Be there when they search, with a channel plan, the content and a review of results.', 'services/digital-marketing', 'Searches'],
      ['Brand identity', 'A logo, colours and a voice they remember from the shop.', 'services/brand-identity', 'Knows it’s you'],
      ['Website and online store', 'Clear pages, real prices and photos, easy to read on a phone.', 'services/websites-and-stores', 'Looks around'],
      ['E-commerce', 'The order is filled from the stock you already count.', 'biz360/e-commerce', 'Buys'],
      ['Mobile app', 'Android and iPhone, for the customers who keep coming back.', 'services/mobile-apps', 'Comes back'],
    ],
    now: 'Be found, be remembered, and sell after closing time.',
  },
  {
    form: 'town5', ways: 5,
    title: 'You make your own',
    text: 'You know what sells, because you have the numbers. Some owners stop here. Others put their own name on the label.',
    gap: 'You sell other people’s brands for a small margin. Your first batch stops halfway, because the material ran out.',
    add: [
      ['Production', 'Bills of materials, what each step costs, production plans and finished stock', 'biz360/production'],
      ['Creative campaigns', 'One idea to launch your own label, in every size', 'services/creative-campaigns'],
      ['Custom software', 'For the part of your workshop that is like no one else’s', 'services/custom-software'],
    ],
    now: 'Plan each batch from real orders, and know what it costs to make.',
  },
  {
    form: 'town6', ways: 5,
    title: 'A team, and real money',
    text: 'Cashiers, reps, a store keeper and a workshop. They all work for you, and customers pay you by cheque.',
    gap: 'Pay day takes days. Cheques wait in a drawer, and nobody remembers their dates.',
    add: [
      ['Payroll', 'Attendance, leave, rosters, loans, EPF and ETF, salary runs and payslips', 'biz360/payroll'],
      ['Accounts', 'Every cheque followed, from your hand to the bank', 'biz360/accounts'],
    ],
    now: 'Pay people on time, and know which cheques to bank today.',
  },
  {
    form: 'town7', ways: 5,
    title: 'Now you lead it',
    text: 'You began with a notebook. Today you decide where the business goes next.',
    gap: 'There are numbers everywhere, and no quiet hour to read them.',
    add: [
      ['AI and data', 'Live dashboards, early warnings and an assistant for your team', 'services/ai-and-data'],
      ['Technology advice', 'Your options compared, and one recommendation', 'services/technology-consulting'],
      ['Cloud, security and care', 'Backups, controlled access and a named contact', 'services/cloud-and-security'],
    ],
    now: 'Choose the next step with the whole picture in front of you.',
  },
];
/** A service we stop offering also leaves the story. */
export const CHAPTERS = ALL_CHAPTERS.map((chapter) => ({ ...chapter, add: chapter.add.filter(([, , path]) => PAGE_PATHS.includes(path)) }));

const offered = (services: readonly ServiceSlug[]) => SERVICES.filter((item) => services.includes(item.slug)).sort((a, b) => services.indexOf(a.slug) - services.indexOf(b.slug));

/** The circle of services, by what the owner wants to do. */
export const NEEDS = [
  { name: 'Be seen', services: offered(['brand-identity', 'digital-marketing', 'creative-campaigns']) },
  { name: 'Sell and serve', services: offered(['websites-and-stores', 'mobile-apps', 'ui-ux-design']) },
  { name: 'Run better', services: offered(['business-systems', 'custom-software', 'integrations-and-automation', 'ai-and-data']) },
  { name: 'Go further', services: offered(['saas-products', 'technology-consulting', 'cloud-and-security', 'support-and-care']) },
];
/** What the client receives. */
export const RECEIVE: Record<ServiceSlug, string> = {
  'brand-identity': 'Logo, colours, a voice, ready-made layouts and a usage guide',
  'digital-marketing': 'A channel plan, content for each channel and a review of the results',
  'creative-campaigns': 'One idea, designs and copy in every size, and a launch plan',
  'websites-and-stores': 'A page plan, writing, design, search basics and simple editing for your team',
  'mobile-apps': 'A prototype to hold, Android and iPhone, an admin area and store release',
  'ui-ux-design': 'A clickable prototype, tested with real users, and a design system',
  'business-systems': 'Set-up around your business, your data moved in and training for each role',
  'custom-software': 'Screens you approve first, working software along the way and full handover',
  'integrations-and-automation': 'Connected systems, rules you can read, alerts and a way to switch it off',
  'ai-and-data': 'Live dashboards, an assistant for your team and early warnings',
  'saas-products': 'A product plan, a first version with sign-up and plans, and an admin area',
  'technology-consulting': 'Your options compared, one recommendation and a step-by-step plan',
  'cloud-and-security': 'Hosting that fits, a backup plan and access under control',
  'support-and-care': 'A named contact, written terms, regular updates and a short report',
};

/** After the story: what is ready, and what we build. Each line: chapter, what the owner wants, name and page. */
export const READY: readonly (readonly [number, string, string, string])[] = [
  [1, 'Stock you can trust', 'Inventory', 'biz360/inventory'],
  [2, 'A quick counter', 'Point of sale', 'biz360/point-of-sale'],
  [3, 'Reps, routes and orders', 'Sales', 'biz360/sales'],
  [4, 'An online store on the same stock', 'E-commerce', 'biz360/e-commerce'],
  [5, 'Your own goods', 'Production', 'biz360/production'],
  [6, 'Pay day', 'Payroll', 'biz360/payroll'],
  [6, 'Cheques', 'Accounts', 'biz360/accounts'],
];
const ALL_BUILT: readonly Pair[] = [
  ['Custom software', 'services/custom-software'],
  ['Websites and online stores', 'services/websites-and-stores'],
  ['Mobile apps', 'services/mobile-apps'],
  ['SaaS product development', 'services/saas-products'],
  ['Integrations and automation', 'services/integrations-and-automation'],
];
export const BUILT = ALL_BUILT.filter(([, path]) => PAGE_PATHS.includes(path));

/** One day in each trade, for the ring of Biz360. Together the days pass every module. */
const TEAM: FlowStep = { module: 'payroll', title: 'The team clocks in', text: 'Attendance goes straight to the salary run, together with leave.', record: ['Present', '7 of 8'] };
const CHEQUES: FlowStep = { module: 'accounts', title: 'Cheques go to the bank', text: 'The register shows which ones have reached their date.', record: ['Deposited', '2 cheques'] };
const { retail, manufacturing, distribution, 'online-stores': online } = SOLUTION_CONTENT;
export const DAYS: Record<SolutionSlug, readonly FlowStep[]> = {
  retail: [TEAM, retail.steps[0], retail.steps[1], online.steps[0], CHEQUES],
  manufacturing: [TEAM, ...manufacturing.steps.slice(0, 2), manufacturing.steps[3], CHEQUES],
  distribution: [TEAM, distribution.steps[0], distribution.steps[2], distribution.steps[3], CHEQUES],
  'online-stores': [TEAM, ...online.steps],
};

/** Where the visitor stands today, and the services that usually come next. */
export const TODAY: readonly { name: string; next: readonly ServiceSlug[] }[] = [
  { name: 'Stock in a notebook', next: ['business-systems'] },
  { name: 'A busy counter', next: ['business-systems', 'support-and-care'] },
  { name: 'Supplying other shops', next: ['business-systems', 'integrations-and-automation'] },
  { name: 'Ready to go online', next: ['brand-identity', 'websites-and-stores', 'digital-marketing', 'mobile-apps'] },
  { name: 'Making my own goods', next: ['business-systems', 'custom-software', 'creative-campaigns'] },
  { name: 'A growing team', next: ['business-systems', 'integrations-and-automation', 'cloud-and-security'] },
  { name: 'Leading the whole thing', next: ['ai-and-data', 'technology-consulting', 'cloud-and-security', 'support-and-care'] },
];

/** The rules of the About page, said by us. */
export const COUNT_ON: readonly Pair[] = ABOUT.rules.map(([name, text]) => [`We ${name.toLowerCase()}`, text]);
