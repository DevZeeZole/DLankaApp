import { ServiceSlug } from './catalog';
import { DemoKey, Pair } from './home';

export interface ServiceContent {
  title: string;
  description: string;
  lead: string;
  /** The working example shown on the page. Left out where none of the five fits. */
  demo?: DemoKey;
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
    description: 'ERP and business systems by Digital Lanka: Biz360 for tills, stock, sales, production, payroll, accounts and online sales, set up around your business.',
    lead: 'Biz360 joins your tills, stock, sales, production, payroll, accounts and online store. Start with the part that hurts most and add the others when you are ready.',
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
      ['A plan for weak signal', 'We agree what must keep working offline, and how it is sent later.'],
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
        'We agree with you which data may be used, and how, before anything is connected.',
      ],
      ['How accurate is it?', 'It depends on your documents, so we measure it on yours before you rely on it.'],
      ['Do we need a lot of data?', 'Not for document reading or assistants. Forecasts need more history.'],
    ],
  },
  'cloud-and-security': {
    title: 'A safe place for your systems to run',
    description: 'Cloud hosting and security by Digital Lanka: hosting that fits the job, a backup plan, controlled access and monitoring agreed with you.',
    lead: 'We help you choose hosting that fits the size of the job, plan how your data is copied and restored, and agree how it is monitored.',
    demo: 'dashboard',
    problems: [
      'One computer in the office runs everything',
      'Nobody has tested the backup',
      'People who left still have access',
    ],
    receive: [
      ['Hosting that fits', 'Cloud, your own server, or both. Sized for today, with room to grow.'],
      ['A backup plan', 'What is copied, how often, and how a restore is tried out.'],
      ['Access under control', 'Named users, strong sign-in and roles, and leavers removed.'],
      ['A monitoring plan', 'What to watch, who is told, and what happens next.'],
      ['A list of risks', 'Who has access, what is exposed, and what to fix first.'],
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
        'No one can. We plan for fewer weak points and a clear way to recover.',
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
      ['Support terms in writing', 'What is covered, how to reach us, and how soon you can expect an answer.'],
      ['Regular updates', 'Security and version updates, tested before they reach you.'],
      ['Time for improvements', 'If you want it, agreed time for the small things that add up.'],
      ['A short report', 'What happened, what we did, and what we suggest next.'],
    ],
    start: 'We review the system as it is today and list the risks. That is useful even if you go no further.',
    faq: [
      ['Do you support software you did not build?', 'After a review, often yes.'],
      ['Is support required?', 'No. You get documents and access either way.'],
      ['Can we pause it?', 'We agree the terms for that in writing before support starts.'],
    ],
  },
  'saas-products': {
    title: 'From product idea to paying users',
    description: 'SaaS product development by Digital Lanka: product plan, clickable prototype, first version and admin area for software you sell by subscription.',
    lead: 'You know a problem that many companies share. We help you turn the answer into a product they can sign up for, use and keep paying for.',
    demo: 'booking',
    problems: [
      'The idea is clear in your head, but not yet on paper',
      'You built a tool for one client, and others now ask for it',
      'The list of features grows faster than the product',
    ],
    receive: [
      ['A product plan', 'Who it is for, what they do today instead, and the one job the first version must do well.'],
      ['A clickable prototype', 'Something to put in front of possible customers before you pay for code.'],
      ['A first version', 'Sign-up, plans and the main feature, with each customer’s data kept apart.'],
      ['An admin area', 'See accounts, change plans and help a customer without asking a developer.'],
      ['A list for version two', 'What early users asked for, sorted by how many need it.'],
    ],
    start: 'We name ten companies that could use it and talk to a few of them. Their answers decide what goes into the first version.',
    faq: [
      [
        'Who owns the product?',
        'We agree that in writing before we begin, for the code and for the design.',
      ],
      [
        'How is this different from custom software?',
        'Custom software serves one company. A SaaS product serves many, so it needs sign-up, plans, separate data and updates that suit everyone.',
      ],
      [
        'Do you have a product of your own?',
        'Yes. Biz360 is our own business management platform, so we meet the same product decisions ourselves.',
      ],
    ],
  },
  'digital-marketing': {
    title: 'Marketing with a clear goal',
    description: 'Digital marketing by Digital Lanka: audience and message, a channel plan, content and a regular review of what brings customers in.',
    lead: 'Posting more is not a plan. We agree what you want to happen, who can make it happen, and where to reach them. Then we look at the results and adjust.',
    problems: [
      'You post often, and little comes back',
      'Money goes into adverts, and nobody can say what it brought',
      'New customers come only when somebody recommends you',
    ],
    receive: [
      ['Audience and message', 'Who you are talking to, what they worry about, and the one thing they should remember.'],
      ['A channel plan', 'Where to be present, how often, and which places are not worth your time.'],
      ['Content', 'Text and visuals made for each channel, checked with you before they go out.'],
      ['Pages that continue the story', 'The page people land on repeats the promise that brought them there.'],
      ['A results review', 'What people saw, what they did next, and what we would change.'],
    ],
    start: 'We ask your last ten customers how they found you. That often shows where the next ten will come from.',
    faq: [
      [
        'Can you guarantee more sales?',
        'No, and be careful with anyone who does. We agree what to measure at the start, show you the figures, and change what does not work.',
      ],
      [
        'Is the advertising budget included?',
        'No. What you pay for adverts is separate from our work, and we agree the limit with you first.',
      ],
      [
        'Do we need a new website first?',
        'Not always. If the current one loses the visitors you pay for, we tell you, because more visitors would not help.',
      ],
    ],
  },
  'brand-identity': {
    title: 'A brand people recognise',
    description: 'Brand identity by Digital Lanka: brand direction, logo, colours, type and voice, with a usage guide your whole team can follow.',
    lead: 'People meet your business in many places: a sign, an invoice, an app, a message. We make sure they can tell it is you each time.',
    problems: [
      'Your logo looks different on every document',
      'The business has grown, but it still looks like its first year',
      'Customers mix you up with a competitor',
    ],
    receive: [
      ['A brand direction', 'What you stand for, in a few sentences your team would really say.'],
      ['Logo and visual identity', 'Logo, colours, type and picture style, tried at the size of an icon and of a shop sign.'],
      ['A voice', 'How you greet, explain and apologise, with examples to copy.'],
      ['Ready-made layouts', 'The things you use every week, such as letters, posts and slides.'],
      ['A usage guide', 'Short enough to read, and clear enough for a printer or a new colleague.'],
    ],
    start: 'We put everything you use today on one table: signs, invoices, posts and packaging. The gaps are easy to see when it is all side by side.',
    faq: [
      [
        'Do we have to change our name or logo?',
        'No. If people already know them, it is often wiser to tidy them than to replace them.',
      ],
      [
        'How many designs do we choose from?',
        'We agree the direction in words first. Then you compare a few designs that all fit it, not a long list of guesses.',
      ],
      [
        'Which files do we get?',
        'The original design files and versions ready for web and print, together with the guide.',
      ],
    ],
  },
  'creative-campaigns': {
    title: 'One idea, seen in the right places',
    description: 'Creative campaigns by Digital Lanka: one campaign idea, designs and copy for each channel, a launch plan and a review afterwards.',
    lead: 'For a launch, a season or an offer. We look for one idea that is easy to repeat, then shape it for each place where people will see it.',
    problems: [
      'Each advert says something different',
      'A launch is coming, and all you have is a date',
      'Your offers look like everybody else’s',
    ],
    receive: [
      ['A campaign idea', 'One thought in one sentence, with the reason it should work for your audience.'],
      ['Designs and copy', 'Headlines, pictures and layouts in the sizes each channel needs.'],
      ['A landing page, if it helps', 'One page with one offer and one thing to do.'],
      ['A launch plan', 'What appears where, on which day, and who presses the button.'],
      ['A review afterwards', 'What drew attention, what was ignored, and what to keep for next time.'],
    ],
    start: 'We finish one sentence with you: “After seeing this, people should…”. If it needs two sentences, it is probably two campaigns.',
    faq: [
      [
        'How early should we come to you?',
        'Before the date is printed anywhere. We work back from the launch day and tell you what is realistic.',
      ],
      [
        'Can you work with our current brand?',
        'Yes. A campaign may be louder than your everyday style, but people must still see that it is yours.',
      ],
      [
        'How is this different from digital marketing?',
        'Marketing is the steady work all year. A campaign has a start, an end and one message.',
      ],
    ],
  },
  'technology-consulting': {
    title: 'Clear advice before you spend',
    description: 'Technology consulting by Digital Lanka: a review of what you use, your options compared, a recommendation and a step-by-step plan.',
    lead: 'Should you buy, build, connect or wait? We look at how you work, compare the real options and tell you what we would do, including when that means doing less.',
    problems: [
      'Every supplier recommends their own product',
      'You pay for several systems and are not sure who uses them',
      'You want to go digital, but not everything can change at once',
    ],
    receive: [
      ['A review of what you use', 'Systems, licences, spreadsheets and the work that happens between them.'],
      ['Your options, compared', 'Cost, effort and risk side by side, including the choice to change nothing.'],
      ['A recommendation', 'One clear answer and the reasons for it, in plain language.'],
      ['A step-by-step plan', 'What to do first, what depends on it, and where you can stop.'],
      ['Help with suppliers', 'Questions to ask, and someone beside you who understands the answers.'],
    ],
    start: 'We ask for a list of what you pay for and spend a day watching how work moves through the business. The two rarely match.',
    faq: [
      [
        'Will you just recommend Biz360?',
        'Only if it fits. When we suggest our own product, we compare it with the alternatives and say what it does not do.',
      ],
      [
        'Do we have to build with you afterwards?',
        'No. The plan is yours, and it is written so that another team could carry it out.',
      ],
      [
        'What does digital transformation mean for us?',
        'Usually a few ordinary changes in the right order: less paper, fewer copies, and figures people trust.',
      ],
    ],
  },
};
