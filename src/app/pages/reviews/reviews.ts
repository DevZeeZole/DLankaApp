import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicApi } from '../../core/api/public-api';
import { SITE } from '../../core/config/site.config';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { ReviewList } from '../../shared/review-list';

@Component({
  selector: 'app-reviews',
  imports: [RouterLink, Breadcrumbs, ContactBand, ReviewList, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section appStage="stars" stageName="Reviews" class="head">
      <div class="words">
      <app-breadcrumbs [trail]="crumbs" />
      <h1>What clients say about us</h1>
      <p class="lead">
        “Verified client” means we sent that client a private link. We read every review before it appears, and never
        change the words.
      </p>
      <p><a class="btn" routerLink="/write-a-review">Write a review</a></p>
      </div>
    </section>
    <section class="band"><div class="wrap section">
      <h2 class="visually-hidden">Reviews</h2>
      @if (reviews(); as result) {
        @if (result.items.length) { <app-review-list [reviews]="result.items" /> }
        @else if (result.failed) { <p>The reviews could not be loaded. Please try again in a moment.</p> }
        @else { <p>There are no reviews yet. If you work with us, yours can be the first.</p> }
      } @else { <p>Loading reviews…</p> }
    </div></section>
    <app-contact-band about="work" />
  `,
})
export class Reviews {
  protected readonly reviews = inject(PublicApi).reviews();
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: 'Reviews', path: '/reviews' }];

  constructor() {
    inject(SeoService).apply({
      title: `Client reviews | ${SITE.company}`,
      description: `Read what clients say about working with ${SITE.company} and using ${SITE.product}, and write a review of your own.`,
      path: '/reviews',
      crumbs: this.crumbs,
    });
  }
}
