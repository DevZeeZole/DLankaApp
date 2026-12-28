import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { CatalogItem, ServiceSlug } from '../../content/catalog';
import { PROJECT_STEPS, SERVICE_CONTENT } from '../../content/services';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { FitList } from '../../shared/fit-list';
import { Icon } from '../../shared/icon';
import { ProjectSteps } from '../../shared/project-steps';

@Component({
  selector: 'app-service',
  imports: [Breadcrumbs, ContactBand, FitList, Icon, ProjectSteps],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let page = content();
    <section class="page-head">
      <app-breadcrumbs [trail]="crumbs()" />
      <span class="tile"><app-icon [name]="item().slug" /></span>
      <h1>{{ page.title }}</h1>
      <p class="lead">{{ page.lead }}</p>
    </section>
    <section class="tinted">
      <div class="wrap section split">
        <div><h2>What we build</h2></div>
        <ul class="ruled">
          @for (part of page.includes; track part.title) {
            <li><h3>{{ part.title }}</h3><p>{{ part.text }}</p></li>
          }
        </ul>
      </div>
    </section>
    <app-fit-list [heading]="page.fitTitle" [items]="page.fit" />
    <div class="tinted"><app-project-steps [steps]="steps" /></div>
    <app-contact-band />
  `,
})
export class ServicePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly origin = inject(SITE_ORIGIN);

  readonly item = input.required<CatalogItem & { slug: ServiceSlug }>();
  protected readonly content = computed(() => SERVICE_CONTENT[this.item().slug]);
  protected readonly crumbs = computed(() => [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: this.item().name, path: `/services/${this.item().slug}` },
  ]);
  protected readonly steps = PROJECT_STEPS;

  ngOnInit(): void {
    const path = `/services/${this.item().slug}`;
    this.seo.apply({
      title: `${this.item().name} | ${SITE.company}`,
      description: this.content().description,
      path,
      crumbs: this.crumbs(),
      jsonLd: {
        '@type': 'Service',
        name: this.item().name,
        description: this.content().description,
        provider: { '@type': 'Organization', name: SITE.company },
        ...(this.origin ? { url: this.origin + path } : {}),
      },
    });
  }
}
