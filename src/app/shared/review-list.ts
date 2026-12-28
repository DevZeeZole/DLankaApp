import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { PublicApi, Review } from '../core/api/public-api';
import { SITE } from '../core/config/site.config';

@Component({
  selector: 'app-review-list',
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (review of reviews(); track review.reviewId) {
        <li>
          <figure>
            <p class="stars" role="img" [attr.aria-label]="review.rating + ' out of 5'">{{ '★'.repeat(review.rating) }}<span>{{ '★'.repeat(5 - review.rating) }}</span></p>
            <blockquote>{{ review.comment }}</blockquote>
            <figcaption>
              @if (review.hasPhoto) {
                <img [src]="api.photoUrl(review.reviewId)" alt="" width="48" height="48" loading="lazy" />
              }
              <div>
                <strong>{{ review.reviewerName }}</strong>
                <p>{{ review.jobTitle ? review.jobTitle + ', ' : '' }}{{ review.company }}</p>
                <p>
                  @if (review.isVerified) { <span class="verified">Verified client</span> · }
                  <time [attr.datetime]="review.publishedOnUtc">{{ review.publishedOnUtc | date: 'MMMM y' : 'UTC' }}</time>
                </p>
              </div>
            </figcaption>
          </figure>
          @if (review.staffReply) {
            <div class="reply"><strong>{{ site.company }} replied</strong><p>{{ review.staffReply }}</p></div>
          }
        </li>
      }
    </ul>
  `,
  styles: `
    ul { display: grid; gap: var(--space-3); list-style: none; }
    li { display: grid; gap: var(--space-2); align-content: space-between; min-width: 0; padding: clamp(1.5rem, 3vw, 2.25rem); border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); }
    figure, blockquote { margin: 0; }
    figure { display: grid; gap: var(--space-2); }
    .stars { color: light-dark(#e08600, #ffb65c); font-size: 1.35rem; line-height: 1; letter-spacing: 0.1em; }
    .stars span { opacity: 0.25; }
    blockquote { font-size: var(--text-lg); font-weight: 550; line-height: 1.5; white-space: pre-line; overflow-wrap: anywhere; }
    figcaption { display: flex; gap: 0.8rem; font-size: var(--text-sm); }
    figcaption p { color: var(--ink-soft); }
    img { flex: none; border-radius: 50%; object-fit: cover; }
    .verified { color: var(--brand); font-weight: 700; }
    .reply { padding: var(--space-2); border-radius: var(--radius); background: var(--tint); font-size: var(--text-sm); }
    .reply p { color: var(--ink-soft); white-space: pre-line; overflow-wrap: anywhere; }
    @media (min-width: 48rem) { ul { grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr)); } }
  `,
})
export class ReviewList {
  readonly reviews = input.required<readonly Review[]>();
  protected readonly api = inject(PublicApi);
  protected readonly site = SITE;
}
