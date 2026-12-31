import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject, input, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BUSINESS_TYPES } from '../content/business-types';
import { ENQUIRIES, enquiryLink } from '../content/home';
import { CONTACT } from '../core/config/site.config';
import { CIRCLE_CHANGED, circle } from '../pages/home/story/circle';

const TEXT = {
  demo: {
    title: 'Tell us how your business runs',
    lead: 'We will show you what fits, and say so if something does not.',
    ask: 'What kind of business is it?',
    answers: BUSINESS_TYPES.map((type) => ({ name: type as string, link: '/book-a-demo', query: { type } as Record<string, string>, fragment: undefined })),
    link: '/book-a-demo',
    button: 'Book a demo',
  },
  work: {
    title: 'Tell us what you need',
    lead: 'Software, marketing, a brand, a website or advice. Start with the closest one.',
    ask: 'What would you like to work on?',
    answers: ENQUIRIES.map((enquiry) => ({ name: enquiry.name, fragment: undefined, query: undefined, ...enquiryLink(enquiry) })),
    link: '/plan-a-project',
    button: 'Plan a project',
  },
};

/** The end of a page: the first question of the demo form, or of the contact page. The answer is already filled in when that page opens. */
@Component({
  selector: 'app-contact-band',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap two" id="start">
      <div class="words">
        <h2>{{ text().title }}</h2>
        <p class="lead">{{ text().lead }}</p>
        <div>
          <p id="kind">{{ text().ask }}</p>
          <ul aria-labelledby="kind" (pointerleave)="pointed.set(-1)">
            @for (answer of text().answers; track answer.name) {
              <li><a [routerLink]="answer.link" [queryParams]="answer.query" [fragment]="answer.fragment" (pointerenter)="pointed.set($index)" (focus)="pointed.set($index)" (blur)="pointed.set(-1)">{{ answer.name }}</a></li>
            }
          </ul>
        </div>
        <p class="actions">
          <a class="btn" [routerLink]="text().link">{{ text().button }}</a>
          @if (contact.phone) { <a class="btn btn--quiet" [href]="'tel:' + contact.phone.replaceAll(' ', '')">Call {{ contact.phone }}</a> }
          @if (contact.email) { <a class="btn btn--quiet" [href]="'mailto:' + contact.email">Email {{ contact.email }}</a> }
        </p>
      </div>
      <div class="slot" data-form="circle"><p class="say" aria-hidden="true"><b>{{ text().answers[pointed()]?.name ?? 'You decide' }}</b><span>{{ pointed() < 0 ? 'Choose an answer to begin' : 'Choose it, and we start there' }}</span></p></div>
    </section>
  `,
  styles: `
    :host { display: block; }
    h2 { max-width: 12ch; font-size: clamp(2.6rem, 1.3rem + 3.8vw, 5rem) !important; }
    #kind { font-weight: 620; }
    ul { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.8rem; list-style: none; }
    li a { display: flex; align-items: center; min-height: 3.2rem; padding: 0 1.3rem; border: 1.5px solid #b9caf5; border-radius: 4px 1rem 4px 1rem; background: #fff; color: var(--ink); font-size: 1.08rem; font-weight: 620; text-decoration: none; transition: border-radius 0.4s var(--ease), background 0.2s, color 0.2s, border-color 0.2s; }
    li a:hover, li a:focus-visible { border-color: var(--live); border-radius: 1rem 4px 1rem 4px; background: var(--live); color: #fff; }
  `,
})
export class ContactBand {
  protected readonly contact = CONTACT;
  /** "demo" on the pages about Biz360, "work" on the others. */
  readonly about = input<keyof typeof TEXT>('demo');
  protected readonly text = computed(() => TEXT[this.about()]);
  protected readonly pointed = signal(-1);

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    // The circle has a part for each answer. The one the visitor points at reaches out.
    effect(() => {
      const at = this.pointed();
      circle.splice(0, circle.length, ...this.text().answers.map((_, i) => i === at));
      if (browser) dispatchEvent(new Event(CIRCLE_CHANGED));
    });
  }
}
