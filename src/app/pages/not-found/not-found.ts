import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section appStage="fallen" stageName="Not found" class="head">
      <div class="words">
      <h1>We can’t find that page</h1>
      <p class="lead">The address may be mistyped, or the page may have moved.</p>
      <p><a class="btn" routerLink="/">Go to the home page</a></p>
      </div>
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
