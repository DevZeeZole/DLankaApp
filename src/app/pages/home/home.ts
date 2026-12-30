import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ARTICLE_SECTIONS } from '../../content/catalog';
import { HERO } from '../../content/home';
import { MODULE_CONTENT } from '../../content/modules';
import { PublicApi } from '../../core/api/public-api';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { ArticleList } from '../../shared/article-list';
import { Paper } from '../../shared/paper';
import { Planner } from '../../shared/planner';
import { Process } from '../../shared/process';
import { ReviewList } from '../../shared/review-list';
import { Journey } from './journey';

/** Five steps, each for the question a visitor has at that moment: arrive, choose, see the answer, trust, start. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, ArticleList, Journey, Paper, Planner, Process, ReviewList, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  /** From /?goal=idea */
  readonly goal = input<string>();

  protected readonly site = SITE;
  protected readonly hero = HERO;
  protected readonly receipt = MODULE_CONTENT['point-of-sale'].paper;

  private readonly api = inject(PublicApi);
  private readonly reviews = this.api.reviews();
  protected readonly cases = ARTICLE_SECTIONS[0];
  private readonly articles = this.api.articles(this.cases.kind);
  /** Newest case studies and chosen reviews. Without any, the section is not shown. */
  protected readonly work = computed(() => (this.articles()?.items ?? []).slice(0, 3));
  protected readonly featured = computed(() => (this.reviews()?.items ?? []).filter((review) => review.isFeatured).slice(0, 3));

  constructor() {
    const origin = inject(SITE_ORIGIN);
    inject(SeoService).apply({
      title: `${SITE.company} | Software, digital marketing, branding and technology`,
      description: SITE.description,
      path: '/',
      jsonLd: {
        '@type': 'Organization',
        name: SITE.company,
        description: SITE.description,
        ...(origin ? { url: `${origin}/`, logo: `${origin}/apple-touch-icon.png` } : {}),
      },
    });
  }

  protected go(id: string): void {
    document.getElementById(id)?.scrollIntoView();
  }
}
