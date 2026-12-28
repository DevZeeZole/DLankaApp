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
    ul { display: grid; gap: var(--space-3); list-style: none; }
    li { position: relative; display: grid; gap: var(--space-1); align-content: start; min-width: 0; overflow: hidden; padding: var(--space-3); border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); overflow-wrap: anywhere; transition: transform 0.25s, box-shadow 0.25s, border-color 0.25s; }
    li:hover { transform: translateY(-5px); border-color: var(--brand); box-shadow: var(--lift); }
    img { width: calc(100% + 2 * var(--space-3)); max-width: none; height: auto; margin: calc(-1 * var(--space-3)) calc(-1 * var(--space-3)) var(--space-1); aspect-ratio: 1200 / 630; object-fit: cover; }
    p { color: var(--ink-soft); }
    .facts { color: var(--brand); font-size: var(--text-sm); font-weight: 650; }
    a { color: inherit; text-decoration: none; }
    /* The whole card opens the article. */
    a::after { content: ''; position: absolute; inset: 0; }
    @media (min-width: 40rem) { ul { grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr)); } }
  `,
})
export class ArticleList {
  readonly articles = input.required<readonly ArticleCard[]>();
  /** Address of the section, such as /blog. */
  readonly base = input.required<string>();
  protected readonly api = inject(PublicApi);
}
