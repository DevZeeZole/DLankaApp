import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { SERVICES, SOLUTIONS } from '../../content/catalog';
import { SITE } from '../../core/config/site.config';
import { SERVICE_FORM, SOLUTION_FORM } from '../../core/scene/looks';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { IndexLinks } from '../../shared/index-links';
import { Process } from '../../shared/process';

const SECTIONS = {
  solutions: {
    name: 'Industries',
    title: 'Start from the business you run',
    lead: `The same ${SITE.product} modules, set up for different kinds of work. Pick the one closest to yours.`,
    description: `Business software by ${SITE.company} for retail shops, manufacturers, distributors and online stores in Sri Lanka.`,
    items: SOLUTIONS,
  },
  services: {
    name: 'Services',
    title: 'Everything digital, from one team',
    lead: 'We design it, build it and look after it. Pick one service, or the few that belong together.',
    description: `Software development services by ${SITE.company}: websites, apps, business systems, automation, AI, cloud hosting and support.`,
    items: SERVICES,
  },
} as const;

/** Index page of the solutions and of the services. */
@Component({
  selector: 'app-listing',
  imports: [Breadcrumbs, ContactBand, IndexLinks, Process, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let page = content();
    <section [appStage]="form()" [stageName]="page.name" stageLayout="list" class="head">
      <div class="words">
        <app-breadcrumbs [trail]="crumbs()" />
        <h1>{{ page.title }}</h1>
        <p class="lead">{{ page.lead }}</p>
        <app-index-links [items]="page.items" [base]="'/' + section()" (point)="chosen.set($event)" />
      </div>
    </section>
    @if (section() === 'services') { <div class="band"><app-process /></div> }
    <app-contact-band />
  `,
})
export class Listing implements OnInit {
  private readonly seo = inject(SeoService);

  readonly section = input.required<keyof typeof SECTIONS>();
  protected readonly content = computed(() => SECTIONS[this.section()]);
  protected readonly crumbs = computed(() => [
    { name: 'Home', path: '/' },
    { name: this.content().name, path: `/${this.section()}` },
  ]);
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
