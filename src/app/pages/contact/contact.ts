import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject, input, linkedSignal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AFTER } from '../../content/company';
import { ENQUIRIES, FAQ, enquiryLink } from '../../content/home';
import { CONTACT, SITE } from '../../core/config/site.config';
import { PlanStore, showPlanner } from '../../core/plan-store';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { Faq } from '../../shared/faq';
import { IndexLinks } from '../../shared/index-links';
import { Planner } from '../../shared/planner';
import { Backdrop } from '../home/story/backdrop';

/** One question first. The answer opens the project brief below with that service chosen, or the Biz360 demo form. */
@Component({
  selector: 'app-contact',
  imports: [Backdrop, Breadcrumbs, Faq, IndexLinks, Planner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-backdrop />
    <section class="night opening">
      <div class="wrap two">
        <div class="words">
          <app-breadcrumbs [trail]="crumbs" />
          <h1>What would you like to work on?</h1>
          <p class="lead">Choose the closest one. You can change it or add more in the next step.</p>
          <app-index-links [items]="choices" (point)="pointed.set($event)" (picked)="again($event)" />
        </div>
        <div class="slot" [attr.data-form]="form()"></div>
      </div>
    </section>
    <div class="dawn"></div>
    <div class="light">
      <app-planner />
      <section class="part wrap two">
        <div class="slot" data-form="mail"></div>
        <div class="words">
          <h2>What happens next</h2>
          <ol class="ledger">@for (step of after; track step[0]) { <li><h3>{{ step[0] }}</h3><p>{{ step[1] }}</p></li> }</ol>
        </div>
      </section>
      <section class="wrap reach">
        <div class="pane">
          <div>
            <h2>Contact details</h2>
            @if (pending) { <p class="lead">Some details are still to be added. Until then, please use the form above.</p> }
          </div>
          <dl>
            @for (detail of details; track detail.name) {
              <div>
                <dt>{{ detail.name }}</dt>
                <dd>
                  @if (!detail.value) { <span class="pending">To be added</span> }
                  @else if (detail.link) { <a [href]="detail.link">{{ detail.value }}</a> }
                  @else { {{ detail.value }} }
                </dd>
              </div>
            }
          </dl>
        </div>
      </section>
      <section class="part wrap ask-us">
        <h2>Before you get in touch</h2>
        <app-faq [items]="faq" />
      </section>
    </div>
  `,
  styles: `
    .pane { display: grid; gap: 2rem clamp(2rem, 6vw, 7rem); padding: clamp(1.6rem, 4.5vw, 4rem); }
    .pane .lead { margin-top: 1rem; }
    .pane a { color: #fff; }
    .ask-us { margin-top: 0 !important; }
    @media (min-width: 900px) { .pane { grid-template-columns: 1fr 1.35fr; } }
    dl div { display: grid; grid-template-columns: minmax(6rem, 1fr) minmax(0, 2fr); gap: 1rem; align-items: baseline; padding-block: 1.1rem; border-top: 1px solid var(--line); }
    dl div:last-child { border-bottom: 1px solid var(--line); }
    dt { font-weight: 620; }
    dd { overflow-wrap: anywhere; }
    .pending { display: inline-block; padding: 0.15rem 0.7rem; border: 1.5px dashed color-mix(in srgb, var(--ink) 55%, transparent); border-radius: 4px 0.7rem 4px 0.7rem; color: var(--ink-soft); }
  `,
})
export class Contact {
  /** From /contact?need=brand: the choice made here, or at the end of another page. */
  readonly need = input<string>();

  private readonly store = inject(PlanStore);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly choices = ENQUIRIES.map((enquiry) => ({ ...enquiry, ...enquiryLink(enquiry) }));
  private readonly chosen = computed(() => ENQUIRIES.findIndex((enquiry) => enquiry.service && enquiry.slug === this.need()));
  protected readonly pointed = linkedSignal(() => Math.max(0, this.chosen()));
  protected readonly form = computed(() => ENQUIRIES[this.pointed()].service ?? 'business-systems');
  protected readonly after = AFTER;
  protected readonly faq = FAQ;
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }];

  protected readonly details = [
    { name: 'Phone', value: CONTACT.phone, link: `tel:${CONTACT.phone.replaceAll(' ', '')}` },
    { name: 'Email', value: CONTACT.email, link: `mailto:${CONTACT.email}` },
    { name: 'WhatsApp', value: CONTACT.whatsapp, link: `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}` },
    { name: 'Address', value: CONTACT.address, link: '' },
    { name: 'Opening hours', value: CONTACT.hours, link: '' },
  ];
  protected readonly pending = this.details.some((detail) => !detail.value);

  constructor() {
    inject(SeoService).apply({
      title: `Contact ${SITE.company} | Software, marketing, branding and websites`,
      description: `Contact ${SITE.company} about software, SaaS, digital marketing, a brand, a website, an app, automation or a ${SITE.product} demo.`,
      path: '/contact',
      crumbs: this.crumbs,
    });
    effect(() => {
      const index = this.chosen();
      if (index >= 0 && this.browser) untracked(() => this.begin(index));
    });
  }

  /** The same choice a second time changes no address, so nothing else would happen. */
  protected again(index: number): void {
    if (index === this.chosen()) this.begin(index);
  }

  private begin(index: number): void {
    this.store.addService(ENQUIRIES[index].service!);
    // After the router has moved to the top of the page.
    setTimeout(showPlanner, 60);
  }
}
