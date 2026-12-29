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
    ul { display: grid; list-style: none; }
    li { display: grid; gap: var(--space-3); padding-block: clamp(2rem, 5vw, 4.5rem); border-top: 1px solid var(--line); }
    figure { display: grid; gap: var(--space-3); }
    .stars { color: var(--live-ink); font-size: 1.25rem; line-height: 1; letter-spacing: 0.15em; }
    .stars span { color: var(--ink-soft); opacity: 0.4; }
    blockquote { max-width: 34ch; font-size: clamp(1.4rem, 1rem + 1.9vw, 2.7rem); font-weight: 480; font-stretch: 106%; line-height: 1.22; letter-spacing: -0.025em; white-space: pre-line; overflow-wrap: anywhere; }
    figcaption { display: flex; gap: 0.9rem; font-size: var(--text-sm); }
    figcaption p { color: var(--ink-soft); }
    img { flex: none; border-radius: 4px 1rem 4px 1rem; object-fit: cover; }
    .verified { color: var(--brand); font-weight: 650; }
    .reply { max-width: 60ch; padding-left: 1.2rem; border-left: 3px solid var(--brand); font-size: var(--text-sm); }
    .reply p { color: var(--ink-soft); white-space: pre-line; overflow-wrap: anywhere; }
    @media (min-width: 60rem) { figure { grid-template-columns: minmax(0, 1fr) minmax(0, 3fr); } .stars { grid-column: 1 / -1; } blockquote { grid-column: 2; grid-row: 2; } figcaption { grid-row: 2; } .reply { margin-left: calc(25% + 0.4rem); } }
  `,
})
export class ReviewList {
  readonly reviews = input.required<readonly Review[]>();
  protected readonly api = inject(PublicApi);
  protected readonly site = SITE;
}
