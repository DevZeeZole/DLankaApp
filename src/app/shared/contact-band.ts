import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUSINESS_TYPES } from '../content/business-types';
import { ENQUIRIES, enquiryLink } from '../content/home';
import { CONTACT } from '../core/config/site.config';
import { Scene } from '../core/scene/scene';
import { StageDirective } from '../core/scene/stage';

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
  imports: [RouterLink, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="later" appStage="fan" [stageName]="about() === 'demo' ? 'Demo' : 'Contact'">
      <div class="pin">
        <h2>{{ text().title }}</h2>
        <p class="lead">{{ text().lead }}</p>
        <div>
          <p id="kind">{{ text().ask }}</p>
          <ul aria-labelledby="kind" (pointerleave)="fill(-1)">
            @for (answer of text().answers; track answer.name) {
              <li><a [routerLink]="answer.link" [queryParams]="answer.query" [fragment]="answer.fragment" (pointerenter)="fill($index)" (focus)="fill($index)" (blur)="fill(-1)">{{ answer.name }}</a></li>
            }
          </ul>
        </div>
        <p class="actions">
          <a class="btn" [routerLink]="text().link">{{ text().button }}</a>
          @if (contact.phone) { <a class="btn btn--quiet" [href]="'tel:' + contact.phone.replaceAll(' ', '')">Call {{ contact.phone }}</a> }
          @if (contact.email) { <a class="btn btn--quiet" [href]="'mailto:' + contact.email">Email {{ contact.email }}</a> }
        </p>
      </div>
    </section>
  `,
  styles: `
    section { min-height: 130svh; }
    .pin { display: grid; gap: clamp(1.2rem, 2.4vw, 2rem); align-content: center; justify-items: start; min-height: 100svh; padding: var(--top) max(var(--gutter), (100% - var(--page)) / 2) var(--bottom); }
    h2 { max-width: 12ch; font-size: var(--text-3xl); }
    ul { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.8rem; list-style: none; }
    li a { display: flex; align-items: center; min-height: 3rem; padding: 0 1.2rem; border: 1.5px solid color-mix(in srgb, var(--ink) 55%, transparent); border-radius: 4px 1rem 4px 1rem; background: #061f3873; color: var(--ink); font-weight: 600; text-decoration: none; transition: border-radius 0.4s var(--ease), background 0.2s, color 0.2s; }
    li a:hover, li a:focus-visible { border-color: var(--live); border-radius: 1rem 4px 1rem 4px; background: var(--live); color: #1a0500; }
    .actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    @media (min-width: 56.26rem) { .pin > * { max-width: 46%; } h2 { max-width: 12ch; } }
    @media (max-width: 56.25rem) { .pin { align-content: start; padding-top: 2.5rem; } }
  `,
})
export class ContactBand {
  private readonly scene = inject(Scene);
  protected readonly contact = CONTACT;
  /** "demo" on the pages about Biz360, "work" on the others. */
  readonly about = input<keyof typeof TEXT>('demo');
  protected readonly text = computed(() => TEXT[this.about()]);

  /** The fan of light opens towards the answer. */
  protected fill(index: number): void {
    this.scene.setFilled((index + 1) / this.text().answers.length);
  }
}
