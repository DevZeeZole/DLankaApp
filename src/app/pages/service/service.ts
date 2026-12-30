import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem, SERVICES, SERVICE_AREAS, ServiceSlug } from '../../content/catalog';
import { DEMOS, PROBLEMS } from '../../content/home';
import { SERVICE_CONTENT } from '../../content/services';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { PlanStore, showPlanner } from '../../core/plan-store';
import { SERVICE_FORM } from '../../core/scene/looks';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { Demo } from '../../shared/demos/demo';
import { Faq } from '../../shared/faq';
import { Planner } from '../../shared/planner';
import { Process } from '../../shared/process';

@Component({
  selector: 'app-service',
  imports: [RouterLink, Breadcrumbs, Demo, Faq, Planner, Process, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './service.html',
  styles: `
    .split h2 { font-size: clamp(1.9rem, 1.2rem + 2.2vw, 3.2rem); }
    .checks { font-size: var(--text-lg); }
    .split > :last-child { display: grid; gap: var(--space-3); align-content: start; }
    .lead { display: grid; gap: 0.8rem; }
    .start { display: grid; gap: var(--space-3); padding-bottom: 0; }
    .start p { max-width: 34ch; font-size: clamp(1.35rem, 1.1rem + 1.2vw, 2.1rem); font-weight: 480; line-height: 1.3; letter-spacing: -0.02em; }
  `,
})
export class ServicePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly origin = inject(SITE_ORIGIN);
  private readonly store = inject(PlanStore);

  readonly item = input.required<CatalogItem & { slug: ServiceSlug }>();
  protected readonly product = SITE.product;
  protected readonly content = computed(() => SERVICE_CONTENT[this.item().slug]);
  protected readonly form = computed(() => SERVICE_FORM[this.item().slug]);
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
