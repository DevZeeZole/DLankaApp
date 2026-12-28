import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-head">
      <h1>We can’t find that page</h1>
      <p class="lead">The address may be mistyped, or the page may have moved.</p>
      <a class="btn" routerLink="/">Go to the home page</a>
    </section>
  `,
})
export class NotFound {
  constructor() {
    inject(SeoService).apply({
      title: `Page not found | ${SITE.company}`,
      description: 'This page does not exist.',
    });
  }
}
