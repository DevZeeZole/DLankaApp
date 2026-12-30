import type { FormName } from '../core/scene/looks';
import { ModuleSlug, ServiceSlug, SolutionSlug } from './catalog';
import { PaperContent } from './modules';

/** A short text and its explanation. */
export type Pair = readonly [string, string];

export type DemoKey = 'booking' | 'invoice' | 'automation' | 'dashboard' | 'till';
export interface DemoContent {
  key: DemoKey;
  name: string;
  head: string;
  text: string;
  /** What is different in a real project. */
  real: string;
  service: ServiceSlug;
}
export const DEMOS: readonly DemoContent[] = [
  {
    key: 'booking',
    name: 'Booking app',
    head: 'Customers book without calling',
    text: 'Pick a service, a day and a time. The slot closes for everyone else at once, and the reminder is already written.',
    real: 'In a real project: your services and staff calendars, payment if you want it, and reminders by SMS, email or app.',
    service: 'mobile-apps',
  },
  {
    key: 'invoice',
    name: 'Invoice reader',
    head: 'Paper in, entries out',
    text: 'Choose a document and read it. The clear fields fill themselves. The doubtful one is sent to a person.',
    real: 'Here the answers are prepared. In a real project the reader works on your own documents, and we measure how often it is right.',
    service: 'ai-and-data',
  },
  {
    key: 'automation',
    name: 'Automation',
    head: 'An order that handles itself',
    text: 'Set the order value and the approval limit, then run it. Large orders stop and wait for a manager.',
    real: 'In a real project: your own systems, your rules, and a log of every step.',
    service: 'integrations-and-automation',
  },
  {
    key: 'dashboard',
    name: 'Dashboard',
    head: 'Today, not last month',
    text: 'Switch the branch and the measure. Point at a day to see its figure.',
    real: 'In a real project the numbers come from your tills, store and accounts, and each person sees their own part.',
    service: 'ai-and-data',
  },
  {
    key: 'till',
    name: 'Till and stock',
    head: 'Sell it once, count it everywhere',
    text: 'Add products and take the payment. The shop shelf and the online store change together.',
    real: 'This is how Biz360 works: one stock for the counter and the web.',
    service: 'business-systems',
  },
];

export type GoalSlug = 'customers' | 'better' | 'idea' | 'fix';
export interface Goal {
  slug: GoalSlug;
  name: string;
  summary: string;
  /** Heading and text of the answer. */
  title: string;
  lead: string;
  services: readonly ServiceSlug[];
  demo: DemoKey;
  form: FormName;
}
/** The one question of the home page. Every service belongs to one goal, and every problem too. */
export const GOALS: readonly Goal[] = [
  {
    slug: 'customers',
    name: 'Get more customers',
    summary: 'Be found, be remembered and make it easy to buy',
    title: 'Get more customers',
    lead: 'People have to find you, remember you and then find it easy to buy. Which part is not working yet?',
    services: ['digital-marketing', 'brand-identity', 'creative-campaigns', 'websites-and-stores'],
    demo: 'booking',
    form: 'stairs',
  },
  {
    slug: 'better',
    name: 'Run the business better',
    summary: 'Less retyping, fewer mistakes and figures you trust',
    title: 'Run the business better',
    lead: 'Time gets lost between the systems, the spreadsheets and the people. Where do you feel it most?',
    services: ['business-systems', 'integrations-and-automation', 'custom-software', 'ai-and-data'],
    demo: 'automation',
    form: 'gears',
  },
  {
    slug: 'idea',
    name: 'Launch an idea',
    summary: 'Turn a product or an app into something people can use',
    title: 'Launch an idea',
    lead: 'Start small, show it early and learn from the first people who use it. Where are you now?',
    services: ['saas-products', 'mobile-apps', 'ui-ux-design'],
    demo: 'booking',
    form: 'phone',
  },
  {
    slug: 'fix',
    name: 'Fix or replace what we have',
    summary: 'Old software, unclear systems or nobody to look after them',
    title: 'Fix or replace what you have',
    lead: 'Not everything old has to go. First we find out what still works. What sounds familiar?',
    services: ['technology-consulting', 'cloud-and-security', 'support-and-care'],
    demo: 'dashboard',
    form: 'route',
  },
];

export interface Problem {
  id: string;
  goal: GoalSlug;
  say: string;
  services: readonly ServiceSlug[];
  /** A working example that fits. Not every problem has one. */
  demo?: DemoKey;
  /** Our own product is the answer, so the next step is a demo. */
  product?: true;
  build: string;
  includes: readonly string[];
  first: readonly string[];
  need: readonly string[];
}
export const PROBLEMS: readonly Problem[] = [
  {
    id: 'excel',
    goal: 'better',
    say: 'We still run on Excel',
    services: ['custom-software', 'business-systems'],
    demo: 'dashboard',
    build: 'One system that replaces the file everyone depends on',
    includes: [
      'Your existing sheets, cleaned and moved in',
      'Several people working at once, each with their own access',
      'A record of who changed what',
      'The reports you now make by hand, ready when you open them',
    ],
    first: [
      'You show us the file and who touches it',
      'We draw the steps behind it and agree what stays',
      'We build the busiest part first, beside the old file',
    ],
    need: ['A copy of the file', 'An hour with the person who looks after it'],
  },
  {
    id: 'found',
    goal: 'customers',
    say: 'Our website brings no customers',
    services: ['websites-and-stores', 'digital-marketing', 'ui-ux-design'],
    demo: 'booking',
    build: 'A website that answers what buyers ask, and is easy to find',
    includes: [
      'Pages planned around what your customers search for',
      'Clear next steps: call, book, order or ask',
      'Fast loading on ordinary phones',
      'Simple editing, so the site stays current',
    ],
    first: [
      'We look at who visits now and where they leave',
      'We plan the pages and write the main ones with you',
      'You try a working draft on your own phone',
    ],
    need: ['Access to the current site', 'The ten questions customers ask you most'],
  },
  {
    id: 'known',
    goal: 'customers',
    say: 'Not enough people know about us',
    services: ['digital-marketing', 'creative-campaigns'],
    build: 'A marketing plan with one clear message',
    includes: [
      'Who you want to reach, described as real people',
      'What to say to them, and why they should care',
      'The channels worth using, and the ones to leave out',
      'A way to see what works',
    ],
    first: ['We look at what you do now', 'We agree one goal', 'We plan a first campaign around it'],
    need: ['Your best customers, described', 'Access to your current pages'],
  },
  {
    id: 'dated',
    goal: 'customers',
    say: 'Our brand looks out of date',
    services: ['brand-identity', 'websites-and-stores'],
    build: 'A brand that looks like the business you are today',
    includes: [
      'Logo, colours and type',
      'A consistent voice',
      'Layouts for web, social and print',
      'Simple rules for your team',
    ],
    first: [
      'We collect what you use now',
      'We agree what to keep',
      'We show you a direction before the full design',
    ],
    need: ['Your current logo and materials', 'Three words you want people to use about you'],
  },
  {
    id: 'twice',
    goal: 'better',
    say: 'We type the same thing twice',
    services: ['integrations-and-automation'],
    demo: 'automation',
    build: 'A link between your systems, so data is entered once',
    includes: [
      'Orders, customers and stock passed on automatically',
      'Rules for what needs a person to approve it',
      'A clear alert when something fails',
      'A log of everything that was moved',
    ],
    first: [
      'We list what is retyped, how often and by whom',
      'We check how each system can be connected',
      'We connect one flow, run it beside the manual way, then switch',
    ],
    need: ['Names of the systems involved', 'One real example, from start to end'],
  },
  {
    id: 'calls',
    goal: 'customers',
    say: 'Customers keep phoning to ask',
    services: ['mobile-apps', 'websites-and-stores'],
    demo: 'booking',
    build: 'A place where customers can check, book and order by themselves',
    includes: [
      'Booking or ordering at any hour',
      'Order and booking status without a call',
      'Reminders, so fewer people forget',
      'One list for your staff, whatever the customer used',
    ],
    first: [
      'We note what people call about for a few days',
      'We pick the two or three questions worth automating',
      'We test the screens with real customers before building',
    ],
    need: ['Your opening hours, services and prices', 'Someone who answers the phone today'],
  },
  {
    id: 'stock',
    goal: 'better',
    say: 'Nobody trusts the stock figures',
    services: ['business-systems'],
    demo: 'till',
    product: true,
    build: 'Biz360, with stock that moves when the business does',
    includes: [
      'Stock per branch, batch by batch',
      'Every sale, transfer and return updates it',
      'Counts and wastage approved before they change anything',
      'One stock for the shop and the online store',
    ],
    first: [
      'We count together, so you start from a true figure',
      'We load items, barcodes and locations',
      'One branch goes first, the others follow',
    ],
    need: ['Your item list, even if it is untidy', 'How goods move between your locations'],
  },
  {
    id: 'late',
    goal: 'better',
    say: 'Reports arrive too late to use',
    services: ['ai-and-data', 'integrations-and-automation'],
    demo: 'dashboard',
    build: 'A live view of the few numbers you act on',
    includes: [
      'Data collected from the systems you already use',
      'Views by branch, product, person and period',
      'A message when a number leaves its normal range',
      'Access for each person to their own part only',
    ],
    first: [
      'We ask which decisions you make each week',
      'We trace each number back to its source',
      'We show you a first view with your real data',
    ],
    need: ['The report you wait for most', 'Access to where its data lives'],
  },
  {
    id: 'old',
    goal: 'fix',
    say: 'Our old software holds us back',
    services: ['custom-software', 'cloud-and-security'],
    demo: 'automation',
    build: 'A new system, moved over in safe steps',
    includes: [
      'The old system mapped, including what nobody wrote down',
      'Data checked and carried over',
      'Old and new running side by side until you are sure',
      'Hosting, backups and access planned with you',
    ],
    first: [
      'We review the old system and its risks',
      'We agree what to keep, change and drop',
      'We replace one part at a time, never everything overnight',
    ],
    need: ['A user who knows it well', 'Any documents or access you still have'],
  },
  {
    id: 'idea',
    goal: 'idea',
    say: 'We have an idea for an app',
    services: ['mobile-apps', 'ui-ux-design'],
    demo: 'booking',
    build: 'A first version small enough to launch and learn from',
    includes: [
      'A prototype you can hold before any code is written',
      'The one thing the app must do well',
      'Sign-in, notifications and an admin area as needed',
      'Release to the app stores',
    ],
    first: [
      'We ask who will use it, and what they do today instead',
      'We draw it and test it with a handful of people',
      'We build the smallest version worth using',
    ],
    need: ['The idea in a few sentences', 'Two or three people who would use it'],
  },
  {
    id: 'sell',
    goal: 'idea',
    say: 'Others want the tool we made for ourselves',
    services: ['saas-products', 'ui-ux-design'],
    build: 'A product that other companies can sign up for',
    includes: [
      'Sign-up and plans',
      'Each customer’s data kept apart',
      'An admin area to look after accounts',
      'Screens that make sense without you beside them',
    ],
    first: [
      'You show us the tool and who asked for it',
      'We separate what everyone needs from what only you need',
      'We build a first version for a few of those customers',
    ],
    need: ['Access to the current tool', 'Two or three companies that asked'],
  },
  {
    id: 'show',
    goal: 'idea',
    say: 'We need something to show partners',
    services: ['ui-ux-design', 'mobile-apps'],
    build: 'A clickable prototype you can put in their hands',
    includes: [
      'The main screens, linked together',
      'Realistic example content',
      'It opens on a phone or a laptop',
      'A list of what a first version would need',
    ],
    first: [
      'You tell us who will see it and what they must understand',
      'We draw the one journey that explains the idea',
      'You try it on somebody who has never heard of it',
    ],
    need: ['The idea in a few sentences', 'The date you want to show it'],
  },
  {
    id: 'choose',
    goal: 'fix',
    say: 'We do not know what to keep or replace',
    services: ['technology-consulting', 'cloud-and-security'],
    demo: 'automation',
    build: 'A plan that says what to keep, connect, replace or drop',
    includes: [
      'A list of what you use and what it costs',
      'The gaps where people retype or wait',
      'Your options side by side, with their risks',
      'An order of work you can stop at any step',
    ],
    first: [
      'We go through the systems and who uses them',
      'We follow two or three real tasks from start to end',
      'We give you the plan and explain each choice',
    ],
    need: ['A list of what you pay for', 'An hour with two people who use it every day'],
  },
  {
    id: 'gone',
    goal: 'fix',
    say: 'The people who built it are gone',
    services: ['support-and-care', 'technology-consulting'],
    demo: 'dashboard',
    build: 'A review first, then care from people who know the system',
    includes: [
      'What the system does, written down',
      'The risks, with the most urgent first',
      'Fixes and updates, tested before they reach you',
      'Clear terms for support, in writing',
    ],
    first: [
      'We look at the code, the server and the access you have',
      'We tell you what we can and cannot take on',
      'We fix the most urgent risk before anything else',
    ],
    need: ['Any access and documents you still have', 'Someone who knows how it is used'],
  },
];

/** One working day in Biz360. */
export const BIZ_DAY: readonly { time: string; module: ModuleSlug; title: string; text: string; paper: PaperContent }[] = [
  {
    time: '8:00 am',
    module: 'payroll',
    title: 'The team clocks in',
    text: 'Attendance goes straight to the salary run, together with leave and loans.',
    paper: {
      label: 'Example: attendance',
      rows: [['Nadeesha P.', '7:54'], ['Kasun R.', '8:02'], ['Fathima S.', 'On leave']],
      total: ['Present', '2 of 3'],
    },
  },
  {
    time: '9:15 am',
    module: 'inventory',
    title: 'A delivery is checked in',
    text: 'Each batch keeps its own cost, price and expiry date.',
    paper: {
      label: 'Example: goods received',
      rows: [['Cinnamon tea, 100 g', '48 packs'], ['Unit cost', '620.00'], ['Expires', '30 Nov 2028']],
      total: ['Value LKR', '29,760.00'],
    },
  },
  {
    time: '11:30 am',
    module: 'point-of-sale',
    title: 'The shop is busy',
    text: 'Every sale takes its stock at the same moment. If it is not there, the sale does not go through.',
    paper: {
      label: 'Example: receipt',
      rows: [['Cinnamon tea × 2', '1,900.00'], ['Clay mug × 1', '1,250.00']],
      total: ['Total LKR', '3,150.00'],
    },
  },
  {
    time: '1:40 pm',
    module: 'e-commerce',
    title: 'An online order arrives',
    text: 'It appears at the registers of the branch that will fill it.',
    paper: {
      label: 'Example: online order',
      rows: [['Cinnamon tea × 3', '2,850.00'], ['Delivery', '350.00']],
      total: ['Total LKR', '3,200.00'],
    },
  },
  {
    time: '3:00 pm',
    module: 'sales',
    title: 'A rep takes an order on the road',
    text: 'Prices and free stock are on the phone, in front of the customer.',
    paper: {
      label: 'Example: sales order',
      rows: [['Clay mug × 60', '63,000.00'], ['Invoiced now', '40']],
      total: ['Still to invoice', '20'],
    },
  },
  {
    time: '4:30 pm',
    module: 'production',
    title: 'The next batch is planned',
    text: 'Open orders and stock levels sit side by side, so the planner decides from facts.',
    paper: {
      label: 'Example: production plan',
      rows: [['Clay mugs', '100'], ['Stoneware clay', '45 kg'], ['Clear glaze', '3 litres']],
      total: ['Orders waiting', '20'],
    },
  },
  {
    time: '5:15 pm',
    module: 'accounts',
    title: 'Friday’s cheques are sorted',
    text: 'The register shows which cheques can go to the bank, and which are still waiting for their date.',
    paper: {
      label: 'Example: cheques in hand',
      rows: [['Hill Street Stores', '60,000.00'], ['Lake Road Traders', '18,000.00'], ['Release date', '15 Jan 2027']],
      total: ['To deposit LKR', '78,000.00'],
    },
  },
];

/** What hurts in each trade, what is set up, and where most start. */
export const TRADES: Record<SolutionSlug, { hurts: string; set: readonly string[]; first: string }> = {
  retail: {
    hurts: 'Shelf, store room and online store all show different counts.',
    set: [
      'Tills and barcode sales',
      'Stock per branch, with transfers',
      'Loyalty points and credit accounts',
      'An online store on the same stock',
    ],
    first: 'Tills and stock in one branch',
  },
  manufacturing: {
    hurts: 'Production is planned from memory, and material runs out in the middle of a batch.',
    set: [
      'Bills of materials by colour and size',
      'Plans built from real orders',
      'Material and finished stock',
      'Payroll from attendance and shifts',
    ],
    first: 'Materials and production plans',
  },
  distribution: {
    hurts: 'Orders are phoned in, and nobody knows which shops were visited.',
    set: ['Routes and visit plans', 'Orders on the rep’s phone', 'Invoices in several deliveries', 'Targets by route'],
    first: 'One route, with orders on the phone',
  },
  'online-stores': {
    hurts: 'Web orders are copied by hand, and customers buy what is already gone.',
    set: [
      'A store linked to real stock',
      'Delivery fees, pickup and offers',
      'Orders sent to the right branch',
      'Reviews you approve',
    ],
    first: 'The store and its stock link',
  },
};

/** For software, websites, brands and campaigns alike. */
export const PROCESS: readonly { name: string; we: string; get: string; decide: string }[] = [
  {
    name: 'Understand',
    we: 'Talk to the people involved and look at what you use now: systems, website, brand and marketing.',
    get: 'A short summary of the problem, in your words',
    decide: 'Is this the right problem?',
  },
  {
    name: 'Agree',
    we: 'Write down what is included, what can wait and what it costs.',
    get: 'A written scope and price',
    decide: 'Go, change or stop',
  },
  {
    name: 'Design',
    we: 'Draw the screens, the brand or the campaign idea before the full work begins.',
    get: 'A prototype or design to review',
    decide: 'Is it right for your team and customers?',
  },
  {
    name: 'Build',
    we: 'Build the software or produce the campaign in short stages.',
    get: 'Something real to review at each stage',
    decide: 'What comes next?',
  },
  {
    name: 'Launch and improve',
    we: 'Put it live, help your team get started and look at how it performs.',
    get: 'The live result, with its files and documents',
    decide: 'What to improve first',
  },
];

/** Only what a visitor can check on this website, or what Biz360 already does. */
export const TRUST = {
  scores: [
    ['100', 'Accessibility', 'Works with a keyboard and a screen reader'],
    ['100', 'Search basics', 'Titles, structure and mobile use'],
    ['100', 'Best practices', 'Including browser security checks'],
  ],
  note: 'Google Lighthouse scores of our home page, phone profile, 30 December 2026. Out of 100.',
  promises: [
    ['Access is limited', 'In Biz360, people see what their role needs, and an audit log shows who changed what.'],
    ['Only our own scripts run', 'This website tells your browser to block scripts from any other address.'],
    ['No advertising trackers', 'We load no outside analytics or advertising code on this website.'],
  ],
  tech: [
    ['Web and systems', 'Angular, TypeScript, .NET, SQL Server'],
    ['Running it', 'Docker, Linux and Windows servers'],
  ],
} as const;

/** What moves the size of a software project. The number is its weight. */
export const COST_FACTORS: readonly (readonly [string, string, number])[] = [
  ['More than one kind of user', 'Customers, staff and managers each need their own view.', 2],
  ['Connected to other systems', 'Every connection must be built, tested and watched.', 3],
  ['Old data to move', 'Cleaning it often takes longer than moving it.', 2],
  ['A phone app as well', 'Android and iPhone, with store release.', 4],
  ['Works without internet', 'It must store the work and send it later without conflicts.', 3],
  ['Approvals and complex rules', 'Exceptions are where most of the thinking goes.', 2],
];
/** From this total weight on, a software project has this size. */
export const COST_SIZES: readonly { from: number; name: string; advice: string }[] = [
  { from: 0, name: 'A focused first version', advice: 'Good for one clear problem. A fixed scope and price suits it.' },
  { from: 4, name: 'A complete system', advice: 'Several parts that belong together. We agree a scope and build it in stages.' },
  {
    from: 10,
    name: 'A programme in stages',
    advice: 'Too much to do at once. We split it, and start with the part that pays back soonest.',
  },
];

export const FAQ: readonly Pair[] = [
  [
    'How long does a project take?',
    'It depends on the scope, so we give dates with the written scope, stage by stage. The first stage is kept small on purpose, so you use something early.',
  ],
  [
    'We do not know exactly what we need. Is that a problem?',
    'No. That is what the first stage is for. Come with the problem, not the solution.',
  ],
  [
    'Can you work with the systems we already have?',
    'In most cases. We check how each one can be connected before we promise anything.',
  ],
  [
    'Can you handle our software and our marketing together?',
    'Yes. Bring us one or both. When we do both, we plan the website, brand and campaigns together.',
  ],
  [
    'Do we need Biz360 to work with you?',
    'No. Biz360 is our own product. Marketing, branding, websites, apps and custom systems stand on their own.',
  ],
  [
    'Can a small business afford this?',
    'Often, by starting with one part. If a ready-made product is the better choice, we say so.',
  ],
];

export const PLANNER = {
  now: [
    'Nothing yet, this is new',
    'Paper and spreadsheets',
    'Software that no longer fits',
    'Several systems that do not talk',
  ],
  want: ['Save time', 'Sell more', 'Fewer mistakes', 'See what is going on', 'Serve customers better', 'Reduce risk'],
  when: ['As soon as possible', 'In the next few months', 'Just exploring'],
} as const;

/** The first question of the contact page, and of the last section of pages that are not about Biz360. */
export interface Enquiry {
  slug: string;
  name: string;
  summary: string;
  /** Goes into the brief. Without one, the choice leads to the demo form. */
  service?: ServiceSlug;
  form: FormName;
}
export const ENQUIRIES: readonly Enquiry[] = [
  { slug: 'software', name: 'Software or SaaS', summary: 'A new system, a product idea or old software to replace', service: 'custom-software', form: 'custom' },
  { slug: 'marketing', name: 'Marketing or campaign', summary: 'Reach more people or launch something new', service: 'digital-marketing', form: 'stairs' },
  { slug: 'brand', name: 'Brand identity', summary: 'A new brand, or one that needs an update', service: 'brand-identity', form: 'stars' },
  { slug: 'web', name: 'Website or mobile app', summary: 'A site, online store or app', service: 'websites-and-stores', form: 'store' },
  { slug: 'automation', name: 'Automation or advice', summary: 'Connect systems, or decide what to do next', service: 'integrations-and-automation', form: 'links' },
  { slug: 'biz360', name: 'Biz360', summary: 'See the product with your own questions', form: 'ring' },
];
/** Where a choice leads: the contact page with the brief started, or the demo form. */
export const enquiryLink = ({ slug, service }: Enquiry): { link: string; query?: Record<string, string>; fragment?: string } =>
  service ? { link: '/contact', query: { need: slug }, fragment: 'planner' } : { link: '/book-a-demo' };
