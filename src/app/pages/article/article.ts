import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleSection } from '../../content/catalog';
import { ArticleResult, PublicApi } from '../../core/api/public-api';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { markdownToHtml } from '../../shared/markdown';
import { NotFound } from '../not-found/not-found';

/** One blog post or case study. */
@Component({
  selector: 'app-article',
  imports: [DatePipe, RouterLink, Breadcrumbs, ContactBand, NotFound, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './article.html',
  styleUrl: './article.scss',
})
export class ArticlePage {
  private readonly api = inject(PublicApi);
  private readonly origin = inject(SITE_ORIGIN);

  readonly section = input.required<ArticleSection>();
  readonly result = input.required<ArticleResult>();

  protected readonly article = computed(() => this.result().article);
  protected readonly path = computed(() => `/${this.section().slug}/${this.article()?.slug}`);
  // Angular cleans this when it is bound to innerHTML.
  protected readonly body = computed(() => markdownToHtml(this.article()?.body ?? ''));
  protected readonly cover = computed(() => {
    const article = this.article();
    return article?.hasCover ? this.api.coverUrl(article) : '';
  });
  protected readonly crumbs = computed(() => [
    { name: 'Home', path: '/' },
    { name: this.section().name, path: `/${this.section().slug}` },
    { name: this.article()?.title ?? '', path: this.path() },
  ]);

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const article = this.article();
      if (!article) {
        // Not found: <app-not-found> sets its own tags.
        if (this.result().failed) seo.apply({ title: `Not available right now | ${SITE.company}`, description: 'This page could not be loaded.' });
        return;
      }
      const publisher = { '@type': 'Organization', name: SITE.company, ...(this.origin ? { url: `${this.origin}/` } : {}) };
      // Shared links and search engines need the full address.
      const cover = this.cover().startsWith('/') ? this.origin + this.cover() : this.cover();
      seo.apply({
        title: `${article.title} | ${SITE.company}`,
        description: article.summary,
        path: this.path(),
        type: 'article',
        crumbs: this.crumbs(),
        ...(cover ? { image: { url: cover, alt: article.coverAlt } } : {}),
        jsonLd: {
          '@type': this.section().slug === 'blog' ? 'BlogPosting' : 'Article',
          headline: article.title,
          description: article.summary,
          datePublished: article.publishedOnUtc,
          dateModified: article.updatedOnUtc,
          author: article.authorName ? { '@type': 'Person', name: article.authorName } : publisher,
          publisher,
          ...(cover ? { image: cover } : {}),
        },
      });
    });
  }
}
