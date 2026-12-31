import { ChangeDetectionStrategy, Component, OnInit, ViewEncapsulation, computed, inject, input, linkedSignal } from '@angular/core';
import { CatalogItem, SERVICES, SERVICE_AREAS, ServiceSlug } from '../../content/catalog';
import { DEMOS, PROBLEMS } from '../../content/home';
import { SERVICE_CONTENT } from '../../content/services';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { PlanStore, showPlanner } from '../../core/plan-store';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { Demo } from '../../shared/demos/demo';
import { Faq } from '../../shared/faq';
import { IndexLinks } from '../../shared/index-links';
import { Stages } from '../home/stages';
import { Start } from '../home/start';
import { Backdrop } from '../home/story/backdrop';
import { Receive } from './receive';

@Component({
  selector: 'app-service',
  imports: [Backdrop, Breadcrumbs, Demo, Faq, IndexLinks, Receive, Stages, Start],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './service.html',
  // It shares its look with the home page. Every rule in the files is inside the page.
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./service.scss'],
})
export class ServicePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly origin = inject(SITE_ORIGIN);
  private readonly store = inject(PlanStore);

  readonly item = input.required<CatalogItem & { slug: ServiceSlug }>();
  protected readonly content = computed(() => SERVICE_CONTENT[this.item().slug]);
  protected readonly demo = computed(() => DEMOS.find((demo) => demo.key === this.content().demo));
  /** The name inside a sentence: "mobile apps", but still "UI and UX design". */
  protected readonly inSentence = computed(() => this.item().name.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase()));
  /** Services that solve the same problems, then the ones of the same area. */
  protected readonly others = computed(() => {
    const here = this.item().slug;
    const near = new Set<ServiceSlug>([
      ...PROBLEMS.filter((problem) => problem.services.includes(here)).flatMap((problem) => problem.services),
      ...(SERVICE_AREAS.find((area) => area.items.some((service) => service.slug === here))?.items.map((service) => service.slug) ?? []),
      'support-and-care',
      'integrations-and-automation',
    ]);
    near.delete(here);
    return [...near].flatMap((slug) => SERVICES.find((service) => service.slug === slug) ?? []).slice(0, 4);
  });
  /** The one of them whose object is shown. */
  protected readonly pointed = linkedSignal(() => { this.item(); return 0; });
  protected readonly crumbs = computed(() => [
    { name: 'Home', path: '/' },
    { name: 'Capabilities', path: '/services' },
    { name: this.item().name, path: `/services/${this.item().slug}` },
  ]);

  ngOnInit(): void {
    this.store.suggest(this.item().slug);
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

  protected plan(): void {
    this.store.addService(this.item().slug);
    showPlanner();
  }
}
