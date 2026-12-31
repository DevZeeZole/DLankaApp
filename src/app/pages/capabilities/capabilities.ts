import { ChangeDetectionStrategy, Component, OnInit, ViewEncapsulation, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/catalog';
import { DemoKey } from '../../content/home';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { Stages } from '../home/stages';
import { Start } from '../home/start';
import { Backdrop } from '../home/story/backdrop';
import { play } from '../home/story/play';
import { Areas } from './areas';
import { Examples } from './examples';
import { Journey } from './journey';

/** What we do. One set of blades becomes the object of every service. */
@Component({
  selector: 'app-capabilities',
  imports: [RouterLink, Areas, Backdrop, Breadcrumbs, Examples, Journey, Stages, Start],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./capabilities.scss'],
  template: `
    <app-backdrop />
    <section class="night opening">
      <div class="wrap two">
        <div class="words">
          <app-breadcrumbs [trail]="crumbs" />
          <h1>Software, marketing and technology in one place</h1>
          <p class="lead">Four areas of work. Choose one service, or combine the ones that belong together.</p>
          <p class="actions"><button type="button" class="btn" (click)="areas.scrollIntoView()">See all services</button><button type="button" class="btn btn--quiet" (click)="goals.scrollIntoView()">Start from a goal</button></p>
        </div>
        <div class="slot" [attr.data-form]="now().slug"><a class="tag" [routerLink]="'/services/' + now().slug">{{ now().name }}</a></div>
      </div>
    </section>
    <div class="dawn"></div>

    <div class="light">
      <div #areas>@defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-areas /> }</div>
      <div #goals>@defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-journey [choice]="goal()" /> }</div>
      <section class="part wrap">
        <div class="top"><h2>Try a few things we can build</h2><p class="lead">Five small examples. They all work, and they run in this page only.</p></div>
        @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-examples [(chosen)]="demo" /> }
      </section>
      @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-stages /> }
      @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-start /> }
    </div>
  `,
})
export class Capabilities implements OnInit {
  private readonly seo = inject(SeoService);
  /** From /services?goal=idea */
  readonly goal = input<string>();
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: 'Capabilities', path: '/services' }];
  protected readonly demo = signal<DemoKey>('booking');
  private readonly at = signal(0);
  protected readonly now = computed(() => SERVICES[this.at()]);

  constructor() { play(this.at, () => SERVICES.length, 3000); }

  ngOnInit(): void {
    this.seo.apply({
      title: `Capabilities | ${SITE.company}`,
      description: `What ${SITE.company} does: software and SaaS, digital marketing and branding, websites and mobile apps, automation and technology consulting.`,
      path: '/services',
      crumbs: this.crumbs,
    });
  }
}
