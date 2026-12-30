import { ModuleSlug } from './catalog';

export interface PaperContent {
  label: string;
  rows: readonly (readonly [string, string])[];
  total: readonly [string, string];
  note?: string;
}

export interface ModuleContent {
  title: string;
  description: string;
  lead: string;
  paper: PaperContent;
  features: readonly { title: string; text: string }[];
  connects: readonly { slug: ModuleSlug; text: string }[];
}

export const MODULE_CONTENT: Record<ModuleSlug, ModuleContent> = {
  'point-of-sale': {
    title: 'A till that knows what is on the shelf',
    description: 'Biz360 point of sale: hold and resume bills, take returns, run shifts and day-end counts, and deduct stock with every sale.',
    lead: 'Each completed sale takes its stock at the same moment. If the stock is not there, the sale does not go through.',
    paper: {
      label: 'Example receipt',
      rows: [['Cinnamon tea, 100 g × 2', '1,900.00'], ['Clay mug × 1', '1,250.00']],
      total: ['Total LKR', '3,150.00'],
      note: 'Paid by card',
    },
    features: [
      { title: 'Hold a bill, serve the next customer', text: 'A held bill comes back with the prices it was held at. You can take an advance with it too.' },
      { title: 'Shifts and day-end', text: 'Cashiers open a register, record cash in and cash drops, and count the drawer. Differences need a reason.' },
      { title: 'Returns that go back to stock', text: 'Refund part or all of a paid sale. Goods fit to sell return to the shelf count.' },
      { title: 'Credit accounts and deposits', text: 'See what each account owes, take settlements at the register, and hold customer advances.' },
      { title: 'Loyalty points', text: 'Customers earn points as they buy, and lose them again when goods come back.' },
      { title: 'Repair and service jobs', text: 'Sell a job at the till and follow its card: the item left with you, the worker and the promised time.' },
    ],
    connects: [
      { slug: 'inventory', text: 'Stock leaves the batch that expires first, then the oldest.' },
      { slug: 'e-commerce', text: 'Online orders arrive at the register of the branch that fills them.' },
    ],
  },
  inventory: {
    title: 'Stock you can count on, batch by batch',
    description: 'Biz360 inventory management: goods received notes, batches with cost and expiry, transfers, stock counts, wastage and approvals.',
    lead: 'Goods arrive in batches, each with its own cost, price and expiry date. Biz360 keeps them apart, so you know what your stock is worth.',
    paper: {
      label: 'Example goods received note',
      rows: [['Cinnamon tea, 100 g', '48 packs'], ['Unit cost', '620.00'], ['Expires', '30 Nov 2028']],
      total: ['Value LKR', '29,760.00'],
      note: 'Approved by the stores manager',
    },
    features: [
      { title: 'Goods received and returned', text: 'Record each delivery, and send goods back to the supplier from the exact batch they came in.' },
      { title: 'Transfers between departments and branches', text: 'One department requests, the other issues. Stock already promised elsewhere cannot be sent twice.' },
      { title: 'Stock counts', text: 'Enter what is on the shelf next to what the system expects, and see the difference.' },
      { title: 'Wastage and daily use', text: 'Record what was damaged or used up, valued at the cost of the batch it came from.' },
      { title: 'Approval before stock moves', text: 'Counts, transfers and wastage are raised and approved first. You choose how many people must agree.' },
      { title: 'Barcodes, sizes and colours', text: 'Give each variation its own barcode. Load many items at once from an Excel file, and undo the upload if it was wrong.' },
    ],
    connects: [
      { slug: 'point-of-sale', text: 'Every sale and return updates the batches.' },
      { slug: 'sales', text: 'Approved invoices take stock from the right location.' },
    ],
  },
  sales: {
    title: 'From the first order to the last payment',
    description: 'Biz360 sales management: sales orders, invoices, payments, returns, routes, visit plans and a daily phone view for sales reps.',
    lead: 'Orders, invoices, returns and payments stay linked to the customer, and your reps carry the day’s visits on their phones.',
    paper: {
      label: 'Example invoice',
      rows: [['Clay mug × 40', '42,000.00'], ['Cinnamon tea, 100 g × 24', '18,000.00']],
      total: ['Total LKR', '60,000.00'],
      note: 'Against a sales order for 60 mugs. 20 still to invoice.',
    },
    features: [
      { title: 'Orders and invoices', text: 'Invoice an order in parts. Biz360 will not let you invoice more than is still open on it.' },
      { title: 'Payments', text: 'Record payments against the customer and see the history in one place.' },
      { title: 'Returns and refunds', text: 'Tie each return to the invoice it came from.' },
      { title: 'Routes and territories', text: 'Group areas into routes, assign a main rep, and set a replacement for the days they are away.' },
      { title: 'Visit plans', text: 'Set how often each customer is visited: weekly, every two weeks or monthly. The calendar follows.' },
      { title: 'My Day, on the rep’s phone', text: 'Reps see their visits, check in at the shop, take photos and place orders.' },
    ],
    connects: [
      { slug: 'inventory', text: 'An approved invoice takes its stock from the chosen location.' },
      { slug: 'production', text: 'Open sales orders can be loaded into a production plan.' },
    ],
  },
  production: {
    title: 'Know what to make, and what goes into it',
    description: 'Biz360 production: bills of materials by colour and size, operation costs, production plans from sales orders, and finished goods stock.',
    lead: 'Set out each product once: its materials, operations and variations. Then plan the next batch from real orders and stock levels.',
    paper: {
      label: 'Example bill of materials',
      rows: [['Stoneware clay', '0.45 kg'], ['Clear glaze', '30 ml'], ['Gift box', '1']],
      total: ['Makes', '1 clay mug'],
      note: 'Operations: shape, fire, glaze, pack',
    },
    features: [
      { title: 'Bills of materials', text: 'List the materials for each product, with colour, size and set variations.' },
      { title: 'Operations and their cost', text: 'Define the steps each product goes through and what each one costs.' },
      { title: 'Production plans', text: 'Build a plan from open sales orders and current stock, or add lines by hand.' },
      { title: 'Finished goods transfers', text: 'Move finished products between locations, by colour and size.' },
      { title: 'Counts, adjustments and wastage', text: 'Keep finished stock accurate, with approval before anything changes.' },
    ],
    connects: [
      { slug: 'sales', text: 'Sales orders tell the plan what customers are waiting for.' },
      { slug: 'inventory', text: 'Materials are bought and stored as inventory items.' },
    ],
  },
  payroll: {
    title: 'From attendance to payslip',
    description: 'Biz360 payroll for Sri Lanka: attendance, leave, rosters, loans, EPF and ETF rates, tax tables, salary runs and payslips.',
    lead: 'Attendance, leave, loans and allowances feed one salary run, with EPF and ETF worked out from the rates you set.',
    paper: {
      label: 'Example payslip',
      rows: [['Basic salary', '60,000.00'], ['EPF, employee 8%', '− 4,800.00']],
      total: ['Net pay LKR', '55,200.00'],
      note: 'Employer pays EPF 12% (7,200.00) and ETF 3% (1,800.00)',
    },
    features: [
      { title: 'Attendance', text: 'Record punches by day or month, connect attendance devices, and log off-site duty.' },
      { title: 'Leave', text: 'Set leave types and entitlement rules, approve requests, and keep balances up to date.' },
      { title: 'Shifts and rosters', text: 'Plan who works when, and email the roster to staff.' },
      { title: 'Loans, bonuses and adjustments', text: 'Add them once and they reach the right month’s salary.' },
      { title: 'EPF, ETF and tax tables', text: 'Keep rates by date, so each month uses the ones in force at the time.' },
      { title: 'Salary runs', text: 'Prepare, approve and pay the run, then print payslips and the salary register.' },
    ],
    connects: [],
  },
  accounts: {
    title: 'Every cheque, followed to the bank',
    description: 'Biz360 accounts: a cheque register for the payments you receive, with deposits, bounced and returned cheques, release dates and full history.',
    lead: 'A cheque is not money until the bank says so. Biz360 shows which ones you hold, which are at the bank and which came back.',
    paper: {
      label: 'Example cheque',
      rows: [['Received from', 'Hill Street Stores'], ['Release date', '15 Jan 2027'], ['Status', 'In hand']],
      total: ['Amount LKR', '60,000.00'],
      note: 'Payment for an invoice of 40 mugs and 24 packs of tea',
    },
    features: [
      { title: 'One cheque register', text: 'See every cheque with its bank, branch, date and amount. Filter by month, date or status.' },
      { title: 'Deposits', text: 'Record the bank, account and date when cheques are deposited, and mark them when the money arrives.' },
      { title: 'Bounced cheques', text: 'Keep the reason with the cheque. Users with permission can reverse the payment it was given for.' },
      { title: 'Release dates', text: 'Agreed to wait another week? Move the date. The old one stays on record, with the reason.' },
      { title: 'Cheques passed on', text: 'Hand a cheque to a supplier, a customer or someone else, and see who holds it and what came back.' },
      { title: 'A history for each cheque', text: 'Every change of status shows the date, the person and their remarks.' },
    ],
    connects: [{ slug: 'sales', text: 'Cheques taken as customer payments appear in the register.' }],
  },
  'e-commerce': {
    title: 'An online store that shares your stock',
    description: 'Biz360 e-commerce: an online store linked to your branch stock and tills, with offers, delivery or pickup, and customer reviews.',
    lead: 'Your web store sells from a real branch, so customers see what that branch has, and its staff see the order.',
    paper: {
      label: 'Example online order',
      rows: [['Cinnamon tea, 100 g × 3', '2,850.00'], ['Delivery', '350.00']],
      total: ['Total LKR', '3,200.00'],
      note: 'Cash on delivery',
    },
    features: [
      { title: 'Your products, your pages', text: 'Choose what to sell online, group it into categories and design the store’s pages.' },
      { title: 'Stock from a real branch', text: 'Each order goes to one seller point, and its stock limits what a customer can buy.' },
      { title: 'Delivery or pickup', text: 'Set a delivery fee and the order value above which delivery is free.' },
      { title: 'Offers', text: 'Run offers and promote them on the store.' },
      { title: 'Reviews you approve', text: 'Customers who received their order can review it, with photos. You decide what is shown.' },
      { title: 'Messages', text: 'Answer customer questions from the same system.' },
    ],
    connects: [
      { slug: 'point-of-sale', text: 'The order is billed at the branch register when it is paid.' },
      { slug: 'inventory', text: 'Stock is taken from the branch that fills the order.' },
    ],
  },
};

/** Modules that share data with this one, in either direction. */
export const partnersOf = (slug: ModuleSlug): ModuleSlug[] =>
  (Object.keys(MODULE_CONTENT) as ModuleSlug[]).filter(
    (other) => MODULE_CONTENT[slug].connects.some((c) => c.slug === other) || MODULE_CONTENT[other].connects.some((c) => c.slug === slug),
  );
