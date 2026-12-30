import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { SERVICES, SERVICE_AREAS, SOLUTIONS } from '../../content/catalog';
import { DemoKey } from '../../content/home';
import { SITE } from '../../core/config/site.config';
import { SERVICE_FORM, SOLUTION_FORM } from '../../core/scene/looks';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { IndexLinks } from '../../shared/index-links';
import { Process } from '../../shared/process';
import { Examples } from './examples';
import { Journey } from './journey';
import { Trades } from './trades';

const SECTIONS = {
  solutions: {
    name: 'Industries',
    title: 'Start from the business you run',
    lead: `The same ${SITE.product} modules, set up for different kinds of work. Pick the one closest to yours.`,
    description: `Business software by ${SITE.company} for retail shops, manufacturers, distributors and online stores in Sri Lanka.`,
    items: SOLUTIONS,
  },
  services: {
    name: 'Capabilities',
    title: 'Software, marketing and technology in one place',
    lead: 'Four areas of work. Choose one service, or combine the ones that belong together.',
    description: `What ${SITE.company} does: software and SaaS, digital marketing and branding, websites and mobile apps, automation and technology consulting.`,
    items: SERVICES,
  },
} as const;

/** Index page of the solutions and of the services. */
@Component({
  selector: 'app-listing',
  imports: [Breadcrumbs, ContactBand, Examples, IndexLinks, Journey, Process, StageDirective, Trades],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let page = content();
    <section [appStage]="form()" [stageName]="page.name" stageLayout="list" class="head">
      <div class="words">
        <app-breadcrumbs [trail]="crumbs()" />
        <h1>{{ page.title }}</h1>
        <p class="lead">{{ page.lead }}</p>
        <app-index-links [items]="page.items" [base]="'/' + section()" [areas]="section() === 'services' ? areas : {}" (point)="chosen.set($event)" />
      </div>
    </section>
    @if (section() === 'services') {
      @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-journey [choice]="goal()" /> }
      <section class="band">
        <div class="wrap section">
          <div class="intro"><h2>Try a few things we can build</h2><p class="lead">Five small examples. They all work, and they run in this page only.</p></div>
          @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-examples [(chosen)]="demo" /> }
        </div>
      </section>
      <div class="band band--tint"><app-process short /></div>
    } @else {
      @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-trades /> }
    }
    <app-contact-band [about]="section() === 'services' ? 'work' : 'demo'" />
  `,
})
export class Listing implements OnInit {
  private readonly seo = inject(SeoService);

  readonly section = input.required<keyof typeof SECTIONS>();
  /** From /services?goal=idea */
  readonly goal = input<string>();
  protected readonly content = computed(() => SECTIONS[this.section()]);
  protected readonly crumbs = computed(() => [
    { name: 'Home', path: '/' },
    { name: this.content().name, path: `/${this.section()}` },
  ]);
  protected readonly areas = Object.fromEntries(SERVICE_AREAS.map((area) => [SERVICES.findIndex((service) => service === area.items[0]), area]));
  protected readonly demo = signal<DemoKey>('booking');
  protected readonly chosen = signal(0);
  protected readonly form = computed(() =>
    this.section() === 'solutions' ? SOLUTION_FORM[SOLUTIONS[this.chosen()].slug] : SERVICE_FORM[SERVICES[this.chosen()].slug],
  );

  ngOnInit(): void {
    this.seo.apply({
      title: `${this.content().name} | ${SITE.company}`,
      description: this.content().description,
      path: `/${this.section()}`,
      crumbs: this.crumbs(),
    });
  }
}
