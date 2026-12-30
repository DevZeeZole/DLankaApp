import { Pair } from './home';

/** The About page. Add company facts here only once they are confirmed. */
export const ABOUT = {
  title: 'The software behind a business and the brand in front of it',
  lead: 'Digital Lanka works on both. We develop software, create brands, run digital marketing and advise on technology.',
  why: {
    title: 'Why we work this way',
    parts: [
      'A campaign brings visitors to a website. The website takes an order. The order needs stock, an invoice and a delivery.',
      'When separate suppliers handle each part, the gaps become your problem. We plan the parts together, even when you only need one of them.',
    ],
  },
  vision: 'A business of any size should have software that fits it and a brand that represents it well.',
  rules: [
    ['Start with the problem', 'We ask what is not working before we suggest a solution.'],
    ['Say it plainly', 'Scope, price and limits are written so that everyone can understand them.'],
    ['Show the work early', 'You review real screens, designs and results while changes are still easy.'],
    ['Recommend what fits', 'If a ready-made product is the better choice, we say so.'],
  ] satisfies readonly Pair[],
  product: 'Biz360 is our business management platform for shops, factories, distributors and online stores.',
} as const;

/** The Contact page: what happens after a message. */
export const AFTER: readonly Pair[] = [
  ['We read what you sent', 'Your brief arrives with us as you wrote it.'],
  ['We contact you', 'If something is unclear, we ask about it first.'],
  ['We agree the next step', 'A conversation, a demo or a written scope.'],
];
