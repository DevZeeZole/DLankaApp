import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem, MODULES, SolutionSlug } from '../../content/catalog';
import { SOLUTION_CONTENT } from '../../content/solutions';
import { SITE } from '../../core/config/site.config';
import { SOLUTION_FORM } from '../../core/scene/looks';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { FitList } from '../../shared/fit-list';
import { Flow } from '../../shared/flow';

@Component({
  selector: 'app-solution',
  imports: [RouterLink, Breadcrumbs, ContactBand, FitList, Flow, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let page = content();
    <section [appStage]="form()" [stageName]="item().name" class="head">
      <div class="words">
        <app-breadcrumbs [trail]="crumbs()" />
        <h1>{{ page.title }}</h1>
        <p class="lead">{{ page.lead }}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap section">
        <h2>{{ page.flowTitle }}</h2>
        <app-flow [steps]="page.steps" />
      </div>
    </section>
    <div class="band band--tint"><app-fit-list [heading]="page.fitTitle" [items]="page.fit" [kind]="item().slug" /></div>
    <section class="band">
      <div class="wrap section split">
        <div><h2>Modules used here</h2></div>
        <ul class="ledger">
          @for (item of modules(); track item.slug) {
            <li><h3><a [routerLink]="'/biz360/' + item.slug">{{ item.name }}</a></h3><p>{{ item.summary }}</p></li>
          }
        </ul>
      </div>
    </section>
    <app-contact-band />
  `,
})
export class SolutionPage implements OnInit {
  private readonly seo = inject(SeoService);

  readonly item = input.required<CatalogItem & { slug: SolutionSlug }>();
  protected readonly content = computed(() => SOLUTION_CONTENT[this.item().slug]);
  protected readonly form = computed(() => SOLUTION_FORM[this.item().slug]);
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
