import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ARTICLE_SECTIONS, MODULES, SERVICES, SOLUTIONS } from '../../content/catalog';
import { MODULE_CONTENT } from '../../content/modules';
import { HOME_STEPS } from '../../content/solutions';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { PublicApi } from '../../core/api/public-api';
import { ArticleList } from '../../shared/article-list';
import { ContactBand } from '../../shared/contact-band';
import { Flow } from '../../shared/flow';
import { ReviewList } from '../../shared/review-list';
import { Icon } from '../../shared/icon';
import { Paper } from '../../shared/paper';
import { Scene } from '../../shared/scene';
import { TillDemo } from './till-demo';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ArticleList, ContactBand, Flow, Icon, Paper, ReviewList, Scene, TillDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly site = SITE;
  protected readonly papers = MODULE_CONTENT;
  protected readonly steps = HOME_STEPS;
  protected readonly modules = MODULES;
  protected readonly solutions = SOLUTIONS;
  protected readonly services = SERVICES;
  private readonly api = inject(PublicApi);
  private readonly reviews = this.api.reviews();
  /** Newest articles. A section without any is not shown. */
  protected readonly sections = ARTICLE_SECTIONS.map((section) => {
    const list = this.api.articles(section.kind);
    return { ...section, latest: computed(() => (list()?.items ?? []).slice(0, 3)) };
  });
  protected readonly featured = computed(() => (this.reviews()?.items ?? []).filter((review) => review.isFeatured).slice(0, 3));

  constructor() {
    const origin = inject(SITE_ORIGIN);
    inject(SeoService).apply({
      title: `${SITE.company} | Business software and ${SITE.product} ERP`,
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
}
