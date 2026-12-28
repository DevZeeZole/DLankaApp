import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES, SOLUTIONS, SolutionSlug } from '../../content/catalog';
import { PROJECT_STEPS } from '../../content/services';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { Icon } from '../../shared/icon';
import { ProjectSteps } from '../../shared/project-steps';
import { Scene } from '../../shared/scene';

const SECTIONS = {
  solutions: {
    name: 'Solutions',
    title: 'Start from the business you run',
    lead: `The same ${SITE.product} modules, set up for different kinds of work. Pick the one closest to yours.`,
    description: `Business software by ${SITE.company} for retail shops, manufacturers, distributors and online stores in Sri Lanka.`,
    items: SOLUTIONS,
  },
  services: {
    name: 'Services',
    title: 'When you need something of your own',
    lead: 'We also build software for one business at a time: new systems, apps, and the links between the ones you have.',
    description: `Software development services by ${SITE.company}: custom software, web and mobile apps, and system integrations.`,
    items: SERVICES,
  },
} as const;

/** Index page of the solutions and of the services. */
@Component({
  selector: 'app-listing',
  imports: [RouterLink, Breadcrumbs, ContactBand, Icon, ProjectSteps, Scene],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let page = content();
    <section class="page-head">
      <app-breadcrumbs [trail]="crumbs()" />
      <h1>{{ page.title }}</h1>
      <p class="lead">{{ page.lead }}</p>
    </section>
    <section class="tinted">
      <div class="wrap section">
        <h2 class="visually-hidden">{{ page.name }}</h2>
        <ul class="cards big" [class.cards--3]="section() === 'services'">
          @for (item of page.items; track item.slug) {
            <li>
              @if (scene(item.slug); as name) { <app-scene [name]="name" /> } @else { <span class="tile"><app-icon [name]="item.slug" /></span> }
              <h3><a [routerLink]="'/' + section() + '/' + item.slug">{{ item.name }}</a></h3>
              <p>{{ item.summary }}</p>
            </li>
          }
        </ul>
      </div>
    </section>
    @if (section() === 'services') { <app-project-steps [steps]="steps" /> }
    <app-contact-band />
  `,
  styles: `
    .big { margin-top: 0; }
    .big > li { overflow: hidden; }
    .big app-scene { margin: calc(-1 * var(--space-3)) calc(-1 * var(--space-3)) 0.75rem; aspect-ratio: 16 / 9; }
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
  protected readonly steps = PROJECT_STEPS;

  /** Solutions have a picture, services an icon. */
  protected scene(slug: string): SolutionSlug | undefined {
    return SOLUTIONS.find((item) => item.slug === slug)?.slug;
  }

  ngOnInit(): void {
    this.seo.apply({
      title: `${this.content().name} | ${SITE.company}`,
      description: this.content().description,
      path: `/${this.section()}`,
      crumbs: this.crumbs(),
    });
  }
}
