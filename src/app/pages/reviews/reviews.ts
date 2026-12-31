import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicApi } from '../../core/api/public-api';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { ReviewList } from '../../shared/review-list';
import { Backdrop } from '../home/story/backdrop';

@Component({
  selector: 'app-reviews',
  imports: [RouterLink, Backdrop, Breadcrumbs, ContactBand, ReviewList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-backdrop />
    <section class="night opening">
      <div class="wrap two">
      <div class="words">
      <app-breadcrumbs [trail]="crumbs" />
      <h1>What clients say about us</h1>
      <p class="lead">
        “Verified client” means we sent that client a private link. We read every review before it appears, and never
        change the words.
      </p>
      <p><a class="btn" routerLink="/write-a-review">Write a review</a></p>
      </div>
      <div class="slot" data-form="stars-5"></div>
      </div>
    </section>
    <div class="dawn"></div>
    <div class="light">
    <section class="part wrap">
      <h2 class="visually-hidden">Reviews</h2>
      @if (reviews(); as result) {
        @if (result.items.length) { <app-review-list [reviews]="result.items" /> }
        @else if (result.failed) { <div class="none"><p>The reviews could not be loaded. Please try again in a moment.</p></div> }
        @else { <div class="none"><p>There are no reviews yet. If you work with us, yours can be the first.</p></div> }
      } @else { <p>Loading reviews…</p> }
    </section>
    <app-contact-band about="work" />
    </div>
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
