import { ChangeDetectionStrategy, Component, Injector, OnInit, Signal, effect, inject, input } from '@angular/core';
import { ArticleSection } from '../../content/catalog';
import { ArticleCard, ListResult, PublicApi } from '../../core/api/public-api';
import { SITE } from '../../core/config/site.config';
import { StageDirective } from '../../core/scene/stage';
import { Crumb, SeoService } from '../../core/seo/seo.service';
import { ArticleList } from '../../shared/article-list';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';

/** The blog list and the case study list. */
@Component({
  selector: 'app-articles',
  imports: [ArticleList, Breadcrumbs, ContactBand, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [appStage]="section().slug === 'blog' ? 'lines' : 'stairs'" [stageName]="section().name" class="head">
      <div class="words">
      <app-breadcrumbs [trail]="crumbs" />
      <h1>{{ section().heading }}</h1>
      <p class="lead">{{ section().summary }}</p>
      </div>
    </section>
    <section class="band"><div class="wrap section">
      <h2 class="visually-hidden">{{ section().name }}</h2>
      @if (list(); as result) {
        @if (result.items.length) { <app-article-list [articles]="result.items" [base]="'/' + section().slug" /> }
        @else if (result.failed) { <p>The list could not be loaded. Please try again in a moment.</p> }
        @else { <p>{{ section().empty }}</p> }
      } @else { <p>Loading…</p> }
    </div></section>
    <app-contact-band about="work" />
  `,
})
export class Articles implements OnInit {
  private readonly api = inject(PublicApi);
  private readonly seo = inject(SeoService);
  private readonly injector = inject(Injector);

  readonly section = input.required<ArticleSection>();
  protected list!: Signal<ListResult<ArticleCard> | null>;
  protected crumbs: Crumb[] = [];

  ngOnInit(): void {
    const { name, slug, kind, description } = this.section();
    this.list = this.api.articles(kind);
    this.crumbs = [{ name: 'Home', path: '/' }, { name, path: `/${slug}` }];
    effect(() => {
      // Search engines are let in only when there is something to read.
      const path = this.list()?.items.length ? `/${slug}` : undefined;
      this.seo.apply({ title: `${name} | ${SITE.company}`, description, path, crumbs: this.crumbs });
    }, { injector: this.injector });
  }
}
