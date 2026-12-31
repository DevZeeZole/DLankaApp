import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { IndexLinks } from '../../shared/index-links';
import { Backdrop } from '../home/story/backdrop';
import { SeoService } from '../../core/seo/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, Backdrop, IndexLinks],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-backdrop />
    <section class="night opening">
      <div class="wrap two">
        <div class="words">
          <h1>We can’t find that page</h1>
          <p class="lead">The address may be mistyped, or the page may have moved.</p>
          <p><a class="btn" routerLink="/">Go to the home page</a></p>
        </div>
        <div class="slot" data-form="websites-and-stores-0"></div>
      </div>
    </section>
    <div class="dawn"></div>
    <div class="light">
      <section class="part wrap ask-us"><h2>Try one of these</h2><app-index-links [items]="places" /></section>
    </div>
  `,
})
export class NotFound {
  protected readonly places = [
    { slug: 'services', name: 'Capabilities', summary: 'What we can do for you' },
    { slug: 'biz360', name: SITE.product, summary: 'Our business management platform' },
    { slug: 'solutions', name: 'Industries', summary: 'Shops, factories, distributors and online stores' },
    { slug: 'contact', name: 'Contact', summary: 'Tell us what you were looking for' },
  ];

  constructor() {
    inject(SeoService).apply({
      title: `Page not found | ${SITE.company}`,
      description: 'This page does not exist.',
    });
  }
}
