import { ServiceSlug } from './catalog';
import { DemoKey, Pair } from './home';

export interface ServiceContent {
  title: string;
  description: string;
  lead: string;
  /** The working example shown on the page. */
  demo: DemoKey;
  problems: readonly string[];
  /** What the client gets: name and explanation. */
  receive: readonly Pair[];
  start: string;
  /** Question and answer. */
  faq: readonly Pair[];
}

export const SERVICE_CONTENT: Record<ServiceSlug, ServiceContent> = {
  'business-systems': {
    title: 'One system for the whole business',
    description: 'ERP and business systems by Digital Lanka: Biz360 for tills, stock, sales, production, payroll and online sales, set up around your business.',
    lead: 'Biz360 joins your tills, stock, sales, production, payroll and online store. Start with the part that hurts most and add the others when you are ready.',
    demo: 'till',
    problems: [
      'Each department keeps its own version of the truth',
      'Month end means days of matching figures',
      'You cannot see a branch without calling it',
    ],
    receive: [
      ['Set-up around your business', 'Branches, items, prices, users and approval rules, entered with you.'],
      ['Your data moved in', 'Items, customers and opening balances, checked before you start.'],
      ['Training for each role', 'Cashiers, storekeepers and managers learn only the screens they use.'],
      ['A guided first day', 'We are with you when the first real sale goes through.'],
      ['Changes where you differ', 'Extra screens, documents or rules, without waiting for a general release.'],
    ],
    start: 'We walk through one normal day in your business and mark where time or money is lost. That decides which module comes first.',
    faq: [
      [
        'Do we have to use every module?',
        'No. Start with one. The others share the same items, locations and users when you add them.',
      ],
      ['Can it match our own documents?', 'Yes. Document layouts and extra fields are part of the set-up.'],
      [
        'What happens to our old data?',
        'We move what you still need and leave the rest readable in the old system or an export.',
      ],
    ],
  },
  'custom-software': {
    title: 'Software shaped to the way you work',
    description: 'Custom software development by Digital Lanka: business systems built around your process, from a written scope to staff training and handover.',
    lead: 'When no ready-made product fits, we build one that does. It can stand alone or work beside Biz360 and the tools you already have.',
    demo: 'automation',
    problems: [
      'Your team keeps the real records outside the system',
      'You pay for software and use a small part of it',
      'One person is the only one who knows how it works',
    ],
    receive: [
      ['A written scope', 'What is in the first version, what can wait, and how we will know it works.'],
      ['Screens you approve first', 'You click through the design before we build it.'],
      ['Working software along the way', 'You try each part as it is finished, so changes come early.'],
      ['Roles and history', 'Each person sees what their job needs, and changes are recorded.'],
      ['Documents and handover', 'How it works, how it is deployed, and how to get your data out.'],
    ],
    start: 'We sit with the people who do the job today and write down what really happens, including the exceptions.',
    faq: [
      [
        'Is it better to buy or to build?',
        'If a product covers most of your work, buy it. We say so. Build when your way of working is what makes you different.',
      ],
      [
        'Can you take over software someone else wrote?',
        'Usually, after a review. We tell you what we find before either of us commits.',
      ],
      [
        'What if our needs change halfway?',
        'They will. We agree the order of work in short stages, so a change moves the plan instead of breaking it.',
      ],
    ],
  },
  'websites-and-stores': {
    title: 'A website that does a job',
    description: 'Website and online store development by Digital Lanka: fast, easy to find in search, simple to edit, and linked to your real stock.',
    lead: 'Company sites, online stores and customer portals. Planned around what your visitors need to decide, and quick on the phones they really use.',
    demo: 'booking',
    problems: [
      'Visitors leave without calling or ordering',
      'The site is slow or awkward on a phone',
      'Every small change has to go through someone else',
    ],
    receive: [
      ['A page plan', 'What each page must answer, and what the visitor does next.'],
      ['Writing and design', 'Clear text, your own look, and photos placed where they help.'],
      [
        'An online store, if you sell',
        'Products, delivery, pickup, offers and orders. It can share stock with Biz360.',
      ],
      ['Search basics done properly', 'Titles, structure, speed and the details search engines read.'],
      ['Editing for your team', 'Change text, products and articles without a developer.'],
    ],
    start: 'We ask what a good visit looks like for you: a call, a booking, an order. The whole site is planned back from that.',
    faq: [
      [
        'Will we be first on Google?',
        'Nobody can honestly promise that. We build what search engines reward: useful pages that load fast and are easy to read.',
      ],
      ['Can we update it ourselves?', 'Yes. Text, pictures, products and articles have their own simple editor.'],
      [
        'Do you write the content?',
        'We write it with you. You know the business and we know what visitors need to hear.',
      ],
    ],
  },
  'mobile-apps': {
    title: 'Apps people can use the first time',
    description: 'Mobile app development by Digital Lanka for Android and iPhone: customer apps for ordering and booking, and staff apps for work on the road.',
    lead: 'Customer apps for ordering, booking and tracking. Staff apps for people who are never at a desk: reps, drivers, technicians and storekeepers.',
    demo: 'booking',
    problems: [
      'Customers phone to ask what an app could show',
      'Field staff write on paper and type it up later',
      'Your current app is rated poorly or never opened',
    ],
    receive: [
      ['A prototype to hold', 'Try the app on your own phone before it is built.'],
      ['Android and iPhone', 'One design that feels right on each.'],
      ['Works with a weak signal', 'Staff can carry on, and the app sends the work when it is back online.'],
      ['An admin area', 'Manage users, content and messages from a browser.'],
      ['Store release and updates', 'Listings, review by the stores, and updates after launch.'],
    ],
    start: 'We ask whether you need an app at all. A good mobile website is sometimes enough, and costs less to keep.',
    faq: [
      [
        'App or mobile website?',
        'Choose an app for daily use, offline work, notifications or the camera. Choose a website when people come once in a while.',
      ],
      ['Who owns the store accounts?', 'You do. The app is published under your company’s name.'],
      [
        'Can it connect to our system?',
        'Yes. That is usually the point. We plan the connection before the screens.',
      ],
    ],
  },
  'ui-ux-design': {
    title: 'Screens people understand at once',
    description: 'UI and UX design by Digital Lanka: screens planned with your users, a prototype you can click, and test results before anything is built.',
    lead: 'We find out how people really do the task, draw the screens, and test them while changes are still cheap.',
    demo: 'booking',
    problems: [
      'New staff need weeks to learn the system',
      'People stop halfway through your form or order',
      'Every screen looks as if a different company made it',
    ],
    receive: [
      ['Notes from real users', 'What they try to do, where they stop, and what they call things.'],
      ['A clickable prototype', 'The main journeys, working in a browser or on a phone.'],
      ['Test results', 'What worked, what did not, and what we changed.'],
      ['A design system', 'Colours, type and parts, so new screens match.'],
      ['Files your developers can use', 'Or ours, if we build it.'],
    ],
    start: 'We watch three to five people use what you have now. It shows more than any meeting.',
    faq: [
      [
        'Can you redesign without rebuilding?',
        'Often, yes. Many problems are in the words, the order and the layout.',
      ],
      [
        'Do you design for accessibility?',
        'Yes. Readable contrast, keyboard use and clear labels are part of the work, not an extra.',
      ],
      ['Will it fit our brand?', 'We start from your brand, and extend it where screens need more than print did.'],
    ],
  },
  'integrations-and-automation': {
    title: 'Let the systems do the retyping',
    description: 'System integration and automation by Digital Lanka: connect your website, tills, accounts and devices so nobody types the same thing twice.',
    lead: 'We connect the tools you already have, and automate the steps between them. People handle the exceptions, not the routine.',
    demo: 'automation',
    problems: [
      'The same order is typed into two systems',
      'Reports never quite agree',
      'Work waits because someone did not see an email',
    ],
    receive: [
      ['A map of your data', 'What moves where, when, and who relies on it.'],
      ['Connected systems', 'Website, store, tills, accounts, scanners and attendance machines.'],
      ['Rules you can read', 'Approve above this amount, send there, remind after two days.'],
      ['Alerts and a log', 'You know when something fails, and can see what was sent.'],
      ['A way to switch it off', 'Every automation has a manual path for the day it is needed.'],
    ],
    start: 'We take one piece of work and follow it from start to end. The best first automation is usually boring and happens every day.',
    faq: [
      [
        'What if a system has no way to connect?',
        'We look for another way, such as files, email or its database. If none is safe, we say so.',
      ],
      [
        'Will this replace staff?',
        'It replaces retyping. The people who did it know the exceptions, and those still need them.',
      ],
      ['What if it makes a mistake?', 'It stops and asks when something is unusual, and every step can be traced.'],
    ],
  },
  'ai-and-data': {
    title: 'Put your data to work',
    description: 'AI and data services by Digital Lanka: live dashboards, invoice and document reading, and assistants that answer from your own files.',
    lead: 'Live dashboards, documents that read themselves, and assistants that answer from your own files. We use AI where it saves real time, and plain software where it does not.',
    demo: 'invoice',
    problems: [
      'Someone types invoices into the system all day',
      'Reports show last month, not today',
      'Staff ask the same questions again and again',
    ],
    receive: [
      ['Dashboards', 'The few numbers you act on, live, by branch or person.'],
      [
        'Document reading',
        'Invoices, orders and forms turned into entries, with doubtful fields sent to a person.',
      ],
      ['An assistant for your team', 'Answers from your own documents, and shows where each answer came from.'],
      ['Early warnings', 'A message when stock, sales or costs leave their normal range.'],
      ['Clear limits', 'What the AI may see, what it may do, and what always needs a person.'],
    ],
    start: 'We test the idea on a small set of your real documents or data first. If it does not save time, you have spent little finding out.',
    faq: [
      [
        'Is our data used to train public AI?',
        'We choose services and settings that do not, and put it in the agreement.',
      ],
      ['How accurate is it?', 'It depends on your documents, so we measure it on yours before you rely on it.'],
      ['Do we need a lot of data?', 'Not for document reading or assistants. Forecasts need more history.'],
    ],
  },
  'cloud-and-security': {
    title: 'A safe place for your systems to run',
    description: 'Cloud hosting and security by Digital Lanka: hosting that fits the job, tested backups, controlled access and monitoring for your systems.',
    lead: 'We set up hosting that fits the size of the job, keep copies of your data, and watch it so you hear about problems from us first.',
    demo: 'dashboard',
    problems: [
      'One computer in the office runs everything',
      'Nobody has tested the backup',
      'People who left still have access',
    ],
    receive: [
      ['Hosting that fits', 'Cloud, your own server, or both. Sized for today, with room to grow.'],
      ['Backups that are tested', 'Automatic copies, and a trial restore, because an untested backup is a hope.'],
      ['Access under control', 'Named users, strong sign-in and roles, and leavers removed.'],
      ['Monitoring', 'We are told when a system is slow, full or down.'],
      ['A security review', 'What is exposed, what matters most, and what to fix first.'],
    ],
    start: 'We list what you run, where it runs, and what a day without it would cost. That sets how much protection each part needs.',
    faq: [
      [
        'Do we have to move to the cloud?',
        'No. Some systems are better near the people who use them. We compare both with you.',
      ],
      ['Can we leave later?', 'Yes. Accounts are in your name, and we document the set-up.'],
      [
        'Can you promise no attacks?',
        'No one can. We make them harder, notice them sooner, and make sure you can recover.',
      ],
    ],
  },
  'support-and-care': {
    title: 'Still here after launch',
    description: 'Software support and maintenance by Digital Lanka: fixes, tested updates and steady improvements, with a contact who knows your system.',
    lead: 'Software needs looking after. We fix problems, keep it up to date, and improve it as your business changes.',
    demo: 'dashboard',
    problems: [
      'The people who built it no longer answer',
      'Updates are skipped because they might break something',
      'Small improvements never get done',
    ],
    receive: [
      ['A named contact', 'Someone who knows your system and your business.'],
      ['Agreed response times', 'By how serious the problem is, in writing.'],
      ['Regular updates', 'Security and version updates, tested before they reach you.'],
      ['Time for improvements', 'A set amount each month for the small things that add up.'],
      ['A short report', 'What happened, what we did, and what we suggest next.'],
    ],
    start: 'We review the system as it is today and list the risks. That is useful even if you go no further.',
    faq: [
      ['Do you support software you did not build?', 'After a review, often yes.'],
      ['Is support required?', 'No. You get documents and access either way.'],
      ['Can we pause it?', 'Yes. The terms are in the agreement, without a long lock-in.'],
    ],
  },
};
