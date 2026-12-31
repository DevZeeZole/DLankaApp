import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { SOLUTIONS } from '../../content/catalog';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { IndexLinks } from '../../shared/index-links';
import { Backdrop } from '../home/story/backdrop';
import { Trades } from './trades';

/** Index page of the industries. */
@Component({
  selector: 'app-listing',
  imports: [Backdrop, Breadcrumbs, ContactBand, IndexLinks, Trades],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-backdrop />
    <section class="night opening">
      <div class="wrap two">
        <div class="words">
          <app-breadcrumbs [trail]="crumbs" />
          <h1>Start from the business you run</h1>
          <p class="lead">The same {{ product }} modules, set up for different kinds of work. Pick the one closest to yours.</p>
          <app-index-links [items]="items" base="/solutions" (point)="chosen.set($event)" />
        </div>
        <div class="slot" [attr.data-form]="items[chosen()].slug"></div>
      </div>
    </section>
    <div class="dawn"></div>
    <div class="light">
      @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-trades /> }
      <app-contact-band about="demo" />
    </div>
  `,
})
export class Listing implements OnInit {
  private readonly seo = inject(SeoService);

  protected readonly name = 'Industries';
  protected readonly product = SITE.product;
  protected readonly items = SOLUTIONS;
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: this.name, path: '/solutions' }];
  protected readonly chosen = signal(0);

  ngOnInit(): void {
    this.seo.apply({
      title: `${this.name} | ${SITE.company}`,
      description: `Business software by ${SITE.company} for retail shops, manufacturers, distributors and online stores in Sri Lanka.`,
      path: '/solutions',
      crumbs: this.crumbs,
    });
  }
}
