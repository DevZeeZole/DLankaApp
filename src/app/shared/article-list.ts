import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleCard, PublicApi } from '../core/api/public-api';

@Component({
  selector: 'app-article-list',
  imports: [DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (article of articles(); track article.articleId) {
        <li>
          @if (article.hasCover) { <img [src]="api.coverUrl(article)" alt="" width="1200" height="630" loading="lazy" /> }
          <p class="facts">{{ article.clientName || (article.publishedOnUtc | date: 'd MMMM y' : 'UTC') }}</p>
          <h3><a [routerLink]="base() + '/' + article.slug">{{ article.title }}</a></h3>
          <p>{{ article.summary }}</p>
        </li>
      }
    </ul>
  `,
  styles: `
    ul { list-style: none; }
    li { position: relative; display: grid; gap: 0.6rem 2.5rem; padding-block: 1.8rem; border-top: 1px solid var(--line); overflow-wrap: anywhere; }
    li:last-child { border-bottom: 1px solid var(--line); }
    li::before { content: ''; position: absolute; inset: -1px 0 auto; height: 3px; background: var(--live); transform: scaleX(0); transform-origin: left; transition: transform 0.55s var(--ease); }
    li:hover::before, li:has(a:focus-visible)::before { transform: none; }
    img { width: 100%; height: auto; aspect-ratio: 1200 / 630; border-radius: 4px 2rem 4px 2rem; object-fit: cover; transition: border-radius 0.5s var(--ease); }
    li:hover img { border-radius: 2rem 4px 2rem 4px; }
    p { max-width: 58ch; color: var(--ink-soft); }
    .facts { font-size: var(--text-sm); }
    ul li h3 { font-size: clamp(1.4rem, 1.1rem + 1.3vw, 2.3rem); font-weight: 540; font-stretch: 100%; line-height: 1.12; letter-spacing: -0.025em; }
    a { color: inherit; text-decoration: none; }
    /* The whole row opens the article. */
    a::after { content: ''; position: absolute; inset: 0; }
    @media (min-width: 48rem) {
      li { grid-template-columns: minmax(0, 1fr) minmax(0, 2.6fr) minmax(0, 1.2fr); grid-template-rows: auto 1fr; }
      .facts { grid-row: 1 / span 2; }
      h3, .facts + h3 + p { grid-column: 2; }
      img { grid-area: 1 / 3 / span 2; }
    }
  `,
})
export class ArticleList {
  readonly articles = input.required<readonly ArticleCard[]>();
  /** Address of the section, such as /blog. */
  readonly base = input.required<string>();
  protected readonly api = inject(PublicApi);
}
