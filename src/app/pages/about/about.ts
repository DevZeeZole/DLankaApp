import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICE_AREAS } from '../../content/catalog';
import { ABOUT } from '../../content/company';
import { SITE } from '../../core/config/site.config';
import { StageDirective } from '../../core/scene/stage';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { Trust } from './trust';

/** Who we are, how we think and what we do. No history, team size or achievements until they are confirmed. */
@Component({
  selector: 'app-about',
  imports: [RouterLink, Breadcrumbs, ContactBand, StageDirective, Trust],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section appStage="links" stageName="About" class="head">
      <div class="words">
        <app-breadcrumbs [trail]="crumbs" />
        <h1>{{ text.title }}</h1>
        <p class="lead">{{ text.lead }}</p>
        <p class="actions"><a class="btn" routerLink="/services">See our capabilities</a><a class="btn btn--quiet" routerLink="/contact">Contact us</a></p>
      </div>
    </section>
    <section class="band">
      <div class="wrap section split">
        <div><h2>{{ text.why.title }}</h2></div>
        <div class="why">@for (part of text.why.parts; track part) { <p>{{ part }}</p> }</div>
      </div>
    </section>
    <section class="band band--deep">
      <div class="wrap section vision">
        <h2>Our vision</h2>
        <p>{{ text.vision }}</p>
      </div>
    </section>
    <section class="band">
      <div class="wrap section split">
        <div><h2>What we do</h2><p class="lead">Four areas of work that often meet in the same project.</p></div>
        <ul class="areas">
          @for (area of areas; track area.name) {
            <li>
              <h3>{{ area.name }}</h3>
              <p>{{ area.text }}</p>
              <p class="links">@for (item of area.items; track item.slug) { <a [routerLink]="'/services/' + item.slug">{{ item.name }}</a> }</p>
            </li>
          }
        </ul>
      </div>
    </section>
    <section class="band band--tint">
      <div class="wrap section split">
        <div><h2>What guides our work</h2></div>
        <ul class="ledger">@for (rule of text.rules; track rule[0]) { <li><h3>{{ rule[0] }}</h3><p>{{ rule[1] }}</p></li> }</ul>
      </div>
    </section>
    <section class="band">
      <div class="wrap section split">
        <div><h2>We also build our own product</h2></div>
        <div class="why">
          <p>{{ text.product }}</p>
          <p><a class="btn" routerLink="/biz360">Explore {{ product }}</a></p>
        </div>
      </div>
    </section>
    <div class="band band--deep"><app-trust /></div>
    <app-contact-band about="work" />
  `,
  styles: `
    .why { display: grid; gap: var(--space-3); align-content: start; }
    .why p { max-width: 46ch; font-size: var(--text-xl); line-height: 1.45; }
    .vision { display: grid; gap: var(--space-3); }
    .vision h2 { color: var(--ink-soft); font-size: var(--text-xl); letter-spacing: -0.015em; }
    .vision p { max-width: 24ch; font-size: var(--text-2xl); font-weight: 560; font-stretch: 108%; line-height: 1.08; letter-spacing: -0.03em; text-wrap: balance; }
    .areas { list-style: none; }
    .areas li { display: grid; gap: 0.4rem; padding-block: 1.5rem; border-top: 1px solid var(--line); }
    .areas li:last-child { border-bottom: 1px solid var(--line); }
    .areas p { color: var(--ink-soft); }
    .links { display: flex; flex-wrap: wrap; gap: 0 1.3rem; }
    .links a { display: inline-flex; align-items: center; min-height: 2.5rem; font-weight: 560; }
  `,
})
export class About {
  protected readonly text = ABOUT;
  protected readonly areas = SERVICE_AREAS;
  protected readonly product = SITE.product;
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }];

  constructor() {
    inject(SeoService).apply({
      title: `About ${SITE.company} | Software, brand and marketing together`,
      description: `${SITE.company} develops software, shapes brands, runs digital marketing and advises on technology. Read what we do, how we work and what guides us.`,
      path: '/about',
      crumbs: this.crumbs,
    });
  }
}
