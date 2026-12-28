import { ModuleSlug, SolutionSlug } from './catalog';

export interface FlowStep {
  module: ModuleSlug;
  title: string;
  text: string;
  /** The record this step leaves behind: what it is, and what it says. */
  record: readonly [string, string];
}

export interface SolutionContent {
  title: string;
  description: string;
  lead: string;
  flowTitle: string;
  steps: readonly FlowStep[];
  fitTitle: string;
  fit: readonly string[];
}

/** Home page: one sale followed through the business. */
export const HOME_STEPS: readonly FlowStep[] = [
  { module: 'point-of-sale', title: 'The cashier takes payment', text: 'The till records the items, the price and how the customer paid.', record: ['Clay mug', '1 sold'] },
  { module: 'inventory', title: 'The stock comes down', text: 'It happens in the same moment as the sale, from the batch that should go first.', record: ['Clay mug, in stock', '12 → 11'] },
  { module: 'e-commerce', title: 'The online store follows', text: 'Web customers of that branch can only buy what is left.', record: ['Clay mug, online', '11 available'] },
  { module: 'production', title: 'The next batch is planned', text: 'Your planner sees stock levels beside open orders, and decides what to make.', record: ['Clay mug, planned', '100'] },
];

export const SOLUTION_CONTENT: Record<SolutionSlug, SolutionContent> = {
  retail: {
    title: 'Run the shop floor and the stockroom together',
    description: 'Biz360 for retail shops in Sri Lanka: tills, branch stock, transfers, loyalty and day-end cash counts in one system.',
    lead: 'For shops that have outgrown a cash register and a spreadsheet, whether you have one counter or several branches.',
    flowTitle: 'A day in the shop',
    steps: [
      { module: 'inventory', title: 'The delivery is checked in', text: 'Each item is recorded with its cost, selling price and expiry date.', record: ['Cinnamon tea', '48 received'] },
      { module: 'point-of-sale', title: 'The doors open', text: 'Cashiers open their registers and scan items. Stock comes down with each sale.', record: ['Cinnamon tea', '48 → 46'] },
      { module: 'inventory', title: 'Another branch runs short', text: 'They send a request, and you transfer the stock from yours.', record: ['Transfer to branch 2', '12 packs'] },
      { module: 'point-of-sale', title: 'The drawer is counted', text: 'The day closes with a cash count. Any difference is recorded with a reason.', record: ['Difference', '0.00'] },
    ],
    fitTitle: 'A good fit if you',
    fit: ['sell items by barcode, size or colour', 'move stock between branches', 'let regular customers buy on credit', 'take in repairs or service jobs at the counter'],
  },
  manufacturing: {
    title: 'Plan production from real orders',
    description: 'Biz360 for manufacturers in Sri Lanka: bills of materials, production plans, material stock, sales orders and payroll.',
    lead: 'For workshops and factories that buy materials, make products and sell them to shops or directly to customers.',
    flowTitle: 'From order to finished goods',
    steps: [
      { module: 'sales', title: 'An order comes in', text: 'It stays open until every item on it has been invoiced.', record: ['Clay mug, ordered', '60'] },
      { module: 'production', title: 'The plan picks it up', text: 'Load open orders and stock levels, then decide how many to make.', record: ['Clay mug, planned', '100'] },
      { module: 'production', title: 'Materials are worked out', text: 'The bill of materials shows what one product needs.', record: ['Clay for 100 mugs', '45 kg'] },
      { module: 'sales', title: 'Finished goods are invoiced', text: 'Approving the invoice takes the goods out of stock.', record: ['Still to invoice', '60 → 20'] },
    ],
    fitTitle: 'A good fit if you',
    fit: ['make products in several colours, sizes or sets', 'want the cost of each operation written down', 'plan from orders as well as stock', 'pay staff by attendance and shifts'],
  },
  distribution: {
    title: 'Give every sales route a plan',
    description: 'Biz360 for distributors in Sri Lanka: sales routes, visit plans, rep check-ins with photos, orders, invoices and payments.',
    lead: 'For wholesalers and distributors whose reps visit shops, take orders and collect payments.',
    flowTitle: 'A rep’s day on the road',
    steps: [
      { module: 'sales', title: 'The day’s visits are ready', text: 'The visit plan fills the calendar. The rep opens My Day on a phone.', record: ['Visits today', '14'] },
      { module: 'sales', title: 'The rep checks in', text: 'Location and photos are saved with the visit.', record: ['Checked in', '9:20 am'] },
      { module: 'sales', title: 'The order is placed at the shop', text: 'The rep sees prices and free stock while talking to the customer.', record: ['Cinnamon tea', '24 ordered'] },
      { module: 'inventory', title: 'The goods go out', text: 'Approving the invoice takes the stock from the warehouse.', record: ['Cinnamon tea', '480 → 456'] },
    ],
    fitTitle: 'A good fit if you',
    fit: ['have reps with regular routes', 'need cover when a rep is away', 'set monthly targets by route', 'invoice orders in more than one delivery'],
  },
  'online-stores': {
    title: 'Sell online without a second stock list',
    description: 'Biz360 for online stores in Sri Lanka: a web store that shares branch stock, tills, delivery fees, offers and reviews.',
    lead: 'For shops that sell at the counter and on the web, and want one set of products and one stock count.',
    flowTitle: 'One online order',
    steps: [
      { module: 'e-commerce', title: 'A customer orders', text: 'They choose delivery or pickup. The store checks the branch’s stock first.', record: ['Cinnamon tea', '3 ordered'] },
      { module: 'point-of-sale', title: 'The branch sees it', text: 'The order appears at the registers of the branch that will fill it.', record: ['Online orders', '1 new'] },
      { module: 'inventory', title: 'It is paid and billed', text: 'The stock comes down like any other sale.', record: ['Cinnamon tea', '46 → 43'] },
      { module: 'e-commerce', title: 'The customer leaves a review', text: 'You approve it before it shows on the product page.', record: ['Review', 'Waiting for you'] },
    ],
    fitTitle: 'A good fit if you',
    fit: ['already have a shop and want to sell online', 'offer cash on delivery or store pickup', 'fill orders from more than one branch', 'want reviews from real buyers'],
  },
};
