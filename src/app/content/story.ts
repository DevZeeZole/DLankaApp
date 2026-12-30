import type { FormName } from '../pages/home/story/forms';
import { PAGE_PATHS, SERVICES, ServiceSlug } from './catalog';
import { ABOUT } from './company';
import { Pair } from './home';

/** The home page: one shop owner who starts with a till, and what fills each gap on the way up. */
export const OPENING = {
  title: 'We create digital possibilities.',
  then: 'Shape brands. Move businesses forward.',
  lead: 'From your first idea and brand identity to technology, marketing, automation and ongoing digital growth.',
  dive: 'Every big business was once one counter.',
} as const;

/** The four sides of the work, in the order of the poster: shop, phone, cloud, growth chart. d: the lines of the icon. */
export const FACETS = [
  { name: 'Brand', text: 'A name people know', d: 'M4 20l1.2-4.6L16.4 4.2a1.7 1.7 0 012.4 0l1 1a1.7 1.7 0 010 2.4L8.6 18.8zM14 6.6l3.4 3.4' },
  { name: 'Marketing', text: 'Messages that reach them', d: 'M4 10v4h3l9 4.5v-13L7 10zM8 14.4l1.4 5h2.4l-1.2-3.8M19 9.5a4 4 0 010 5' },
  { name: 'Technology', text: 'Tools that do the work', d: 'M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15' },
  { name: 'Growth', text: 'Results you can follow', d: 'M4 20h16M6 16v-3M11 16v-6M16 16V8M4 8.5l5-4 4 2 6.5-4M16 2.3l3.6.2-.4 3.6' },
] as const;

/** Ways to earn, in the order in which the shop gets them. */
export const WAYS = ['Counter', 'Online', 'Trade orders', 'Own product', 'Second shop'] as const;
const NUMBERS = ['', 'One way', 'Two ways', 'Three ways', 'Four ways', 'Five ways'];
export const waysText = (count: number): string => `${NUMBERS[count]} to earn`;

/** What we add: name, what it brings, and its page. */
type Added = readonly [string, string, string];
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
const ALL_CHAPTERS: readonly Chapter[] = [
  {
    form: 'town1', ways: 1,
    title: 'It starts with one counter',
    text: 'You sell all day and write it down after closing. So you ask for a till. It is the right first question.',
    gap: 'Nobody can say what sold, what ran out or what the drawer should hold.',
    add: [
      ['Point of sale', 'Tills, shifts, returns, loyalty and day-end', 'biz360/point-of-sale'],
      ['Inventory', 'Goods received, stock counts and wastage', 'biz360/inventory'],
    ],
    now: 'Close the day with the drawer counted, and know what to reorder.',
  },
  {
    form: 'town2', ways: 1,
    title: 'People ask for you by name',
    text: 'Customers come back, and they bring friends. Now the shop needs a face they remember.',
    gap: 'The sign, the bags and the posts look like three different shops.',
    add: [
      ['Brand identity', 'Logo, colours, a voice and ready-made layouts', 'services/brand-identity'],
      ['Digital marketing', 'A channel plan, the content and a review of results', 'services/digital-marketing'],
      ['Creative campaigns', 'One idea, in every size, with a launch plan', 'services/creative-campaigns'],
    ],
    now: 'Be recognised on the street, in a search and in a feed.',
  },
  {
    form: 'town3', ways: 2,
    title: 'The street is not enough',
    text: 'Someone in another town wants the mug. Someone else wants it at eleven at night.',
    gap: 'The shutters come down, and the customer buys somewhere else.',
    add: [
      ['Website and online store', 'Page plan, writing, design and search basics', 'services/websites-and-stores'],
      ['E-commerce', 'Online orders filled from the stock you already count', 'biz360/e-commerce'],
      ['Mobile app', 'Android and iPhone, when your customers are ready for it', 'services/mobile-apps'],
    ],
    now: 'Sell after closing time, from the same shelf.',
  },
  {
    form: 'town4', ways: 3,
    title: 'Then the orders get bigger',
    text: 'A hotel wants sixty mugs, a proper invoice and thirty days to pay.',
    gap: 'Big orders sit in messages, and unpaid invoices sit in your memory.',
    add: [
      ['Sales', 'Orders, invoices, payments, routes and field visits', 'biz360/sales'],
      ['Automation', 'An approved order moves on without being typed again', 'services/integrations-and-automation'],
    ],
    now: 'Say yes to trade customers, and see who still owes you.',
  },
  {
    form: 'town5', ways: 4,
    title: 'So you make your own',
    text: 'The shelf is short and the hotel is waiting. You stop buying mugs and start making them.',
    gap: 'The clay runs out halfway, because nobody worked out what the order needs.',
    add: [
      ['Production', 'Bills of materials, production plans and finished stock', 'biz360/production'],
      ['Custom software', 'For the part of your workshop that is like no one else’s', 'services/custom-software'],
    ],
    now: 'Plan what to make and what it needs, and put your own name on it.',
  },
  {
    form: 'town6', ways: 5,
    title: 'One shop becomes two',
    text: 'Another street, the same name, and people who work for you.',
    gap: 'You cannot stand behind both counters, and pay day takes your whole evening.',
    add: [
      ['Payroll', 'Attendance, leave, rosters, loans and salary runs', 'biz360/payroll'],
      ['Stock across branches', 'Transfers, counted when they leave and when they arrive', 'biz360/inventory'],
      ['Accounts', 'Every cheque followed, from your hand to the bank', 'biz360/accounts'],
    ],
    now: 'See both shops without standing in either.',
  },
  {
    form: 'town7', ways: 5,
    title: 'Now you lead it',
    text: 'You came in for a till. Today you decide where the business goes next.',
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

/** Where the visitor stands today, and the services that usually come next. */
export const TODAY: readonly { name: string; next: readonly ServiceSlug[] }[] = [
  { name: 'One busy counter', next: ['business-systems'] },
  { name: 'Known by name', next: ['brand-identity', 'digital-marketing', 'creative-campaigns'] },
  { name: 'Ready to sell online', next: ['websites-and-stores', 'mobile-apps', 'ui-ux-design'] },
  { name: 'Bigger orders', next: ['business-systems', 'integrations-and-automation'] },
  { name: 'Making my own', next: ['business-systems', 'custom-software'] },
  { name: 'Opening another branch', next: ['business-systems', 'integrations-and-automation', 'cloud-and-security'] },
  { name: 'Leading the whole thing', next: ['ai-and-data', 'technology-consulting', 'cloud-and-security', 'support-and-care'] },
];

/** The rules of the About page, said by us. */
export const COUNT_ON: readonly Pair[] = ABOUT.rules.map(([name, text]) => [`We ${name.toLowerCase()}`, text]);
