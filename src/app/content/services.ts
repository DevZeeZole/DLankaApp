import { ServiceSlug } from './catalog';

export interface ServiceContent {
  title: string;
  description: string;
  lead: string;
  includes: readonly { title: string; text: string }[];
  fitTitle: string;
  fit: readonly string[];
}

/** How a project runs, in order. Shown on the services pages. */
export const PROJECT_STEPS: readonly { title: string; text: string }[] = [
  { title: 'We learn how you work', text: 'We sit with the people who do the job and write down what happens today.' },
  { title: 'We agree the first version', text: 'You get a written scope, with what is in and what can wait.' },
  { title: 'You see it as it grows', text: 'We show you working software along the way, so changes come early.' },
  { title: 'We help you switch over', text: 'We move your data, train your staff and stay close while you settle in.' },
];

export const SERVICE_CONTENT: Record<ServiceSlug, ServiceContent> = {
  'custom-software': {
    title: 'Software shaped to the way you work',
    description: 'Custom software development by Digital Lanka: business systems built around your process, from first scope to staff training.',
    lead: 'When no ready-made product fits, we build one that does. It can stand alone or extend Biz360.',
    includes: [
      { title: 'Business systems', text: 'Bookings, job tracking, approvals, stock, billing: the work your team does every day.' },
      { title: 'Replacing spreadsheets', text: 'We turn the file everyone depends on into a system several people can use at once.' },
      { title: 'Extending Biz360', text: 'Extra screens, documents or rules for the part of your business that is different.' },
      { title: 'Access and history', text: 'Each person sees what their role needs, and changes are recorded.' },
    ],
    fitTitle: 'Worth talking about if',
    fit: ['your team keeps the real records outside the system', 'you pay for software and use a small part of it', 'one person is the only one who knows how it works'],
  },
  'web-and-mobile-apps': {
    title: 'Apps people can use the first time',
    description: 'Web and mobile app development by Digital Lanka: customer apps, staff apps and websites that are quick on any phone.',
    lead: 'We design and build apps for customers and staff, starting with the phone they already carry.',
    includes: [
      { title: 'Customer apps', text: 'Ordering, booking, accounts and tracking, on the web or on the phone.' },
      { title: 'Staff apps', text: 'Tools for people who are not at a desk: reps, drivers, technicians and storekeepers.' },
      { title: 'Company websites', text: 'Quick to load, easy to find in search, and simple for you to keep up to date.' },
      { title: 'Design', text: 'We plan the screens with you before we build them.' },
    ],
    fitTitle: 'Worth talking about if',
    fit: ['customers keep phoning to ask for the same thing', 'your staff fill in paper and type it up later', 'your current site is hard to use on a phone'],
  },
  integrations: {
    title: 'Enter it once, use it everywhere',
    description: 'System integration by Digital Lanka: connect your website, tills, accounts and devices so data moves without retyping.',
    lead: 'We connect the systems you already have, so orders, stock and customer details move between them on their own.',
    includes: [
      { title: 'Websites and stores', text: 'Send web orders to the system that fills them, and stock levels back.' },
      { title: 'Accounts', text: 'Pass sales and payments to your accounting software in the form it expects.' },
      { title: 'Devices', text: 'Barcode scanners, receipt printers and attendance machines.' },
      { title: 'Moving old data', text: 'Clean up and carry over the records you need from an older system.' },
    ],
    fitTitle: 'Worth talking about if',
    fit: ['the same order is typed into two systems', 'your reports never quite agree', 'you want to change one system without losing the rest'],
  },
};
