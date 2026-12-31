import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem, MODULES, SolutionSlug } from '../../content/catalog';
import { SOLUTION_CONTENT } from '../../content/solutions';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { Fit } from '../../shared/fit';
import { Flow } from '../../shared/flow';
import { IndexLinks } from '../../shared/index-links';
import { Backdrop } from '../home/story/backdrop';

@Component({
  selector: 'app-solution',
  imports: [RouterLink, Backdrop, Breadcrumbs, ContactBand, Fit, Flow, IndexLinks],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let page = content();
    <app-backdrop />
    <section class="night opening">
      <div class="wrap two">
        <div class="words">
          <app-breadcrumbs [trail]="crumbs()" />
          <h1>{{ page.title }}</h1>
          <p class="lead">{{ page.lead }}</p>
          <p class="actions"><a class="btn" routerLink="/book-a-demo">Book a demo</a><button type="button" class="btn btn--quiet" (click)="day.scrollIntoView()">See how it works</button></p>
        </div>
        <div class="slot" [attr.data-form]="item().slug"></div>
      </div>
    </section>
    <div class="dawn"></div>
    <div class="light">
      <div #day>@defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-flow [heading]="page.flowTitle" [steps]="page.steps" /> }</div>
      <section class="sum wrap fits">
        <div class="pane"><h2>{{ page.fitTitle }}</h2><app-fit [kind]="item().slug" [items]="page.fit" /></div>
      </section>
      <section class="part wrap two">
        <div class="words">
          <h2>Modules used here</h2>
          <app-index-links [items]="modules()" base="/biz360" (point)="pointed.set($event)" />
        </div>
        <div class="slot" [attr.data-form]="modules()[pointed()].slug"></div>
      </section>
      <app-contact-band />
    </div>
  `,
  styles: `
    .pane { --fit-size: var(--text-lg); display: grid; gap: 1.6rem clamp(2rem, 5vw, 6rem); padding: clamp(1.6rem, 4.5vw, 4rem); }
    @media (min-width: 900px) { .pane { grid-template-columns: 1fr 1.35fr; align-items: center; } }
  `,
})
export class SolutionPage implements OnInit {
  private readonly seo = inject(SeoService);

  readonly item = input.required<CatalogItem & { slug: SolutionSlug }>();
  protected readonly content = computed(() => SOLUTION_CONTENT[this.item().slug]);
  protected readonly pointed = signal(0);
  protected readonly modules = computed(() => {
    const used = new Set<string>(this.content().steps.map((step) => step.module));
    return MODULES.filter((module) => used.has(module.slug));
  });
  protected readonly crumbs = computed(() => [
    { name: 'Home', path: '/' },
    { name: 'Industries', path: '/solutions' },
    { name: this.item().name, path: `/solutions/${this.item().slug}` },
  ]);

  ngOnInit(): void {
    this.seo.apply({
      title: `Software for ${this.item().name.toLowerCase()} | ${SITE.product} by ${SITE.company}`,
      description: this.content().description,
      path: `/solutions/${this.item().slug}`,
      crumbs: this.crumbs(),
    });
  }
}
