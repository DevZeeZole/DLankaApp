import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ARTICLE_SECTIONS } from '../../content/catalog';
import { DemoKey, FAQ, HERO, RELAY, TRUST } from '../../content/home';
import { PublicApi } from '../../core/api/public-api';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { ArticleList } from '../../shared/article-list';
import { Faq } from '../../shared/faq';
import { Planner } from '../../shared/planner';
import { Process } from '../../shared/process';
import { ReviewList } from '../../shared/review-list';
import { BizDay } from './biz-day';
import { Cost } from './cost';
import { Examples } from './examples';
import { ProblemFinder } from './problem-finder';
import { Relay } from './relay';
import { ServiceIndex } from './service-index';
import { Trades } from './trades';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ArticleList, BizDay, Cost, Examples, Faq, Planner, ProblemFinder, Process, Relay, ReviewList, ServiceIndex, StageDirective, Trades],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  protected readonly site = SITE;
  protected readonly hero = HERO;
  protected readonly relay = RELAY;
  protected readonly trust = TRUST;
  protected readonly faq = FAQ;

  /** Where the order is. The blades take the shape of that product. */
  protected readonly step = signal(0);
  protected readonly demo = signal<DemoKey>('booking');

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
      title: `${SITE.company} | Websites, apps, business systems and ERP`,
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
  protected show(demo: DemoKey): void {
    this.demo.set(demo);
    this.go('examples');
  }
}
