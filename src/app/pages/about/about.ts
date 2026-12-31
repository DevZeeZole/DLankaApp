import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem, SERVICE_AREAS } from '../../content/catalog';
import { ABOUT } from '../../content/company';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { Backdrop } from '../home/story/backdrop';
import { Trust } from './trust';

/** Who we are, how we think and what we do. No history, team size or achievements until they are confirmed. */
@Component({
  selector: 'app-about',
  imports: [RouterLink, Backdrop, Breadcrumbs, ContactBand, Trust],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-backdrop />
    <section class="night opening">
      <div class="wrap two">
        <div class="words">
          <app-breadcrumbs [trail]="crumbs" />
          <h1>{{ text.title }}</h1>
          <p class="lead">{{ text.lead }}</p>
          <p class="actions"><a class="btn" routerLink="/services">See our capabilities</a><a class="btn btn--quiet" routerLink="/contact">Contact us</a></p>
        </div>
        <div class="slot" data-form="town7"></div>
      </div>
    </section>
    <div class="dawn"></div>
    <div class="light">
      <section class="part wrap two">
        <div class="slot" data-form="integrations-and-automation"></div>
        <div class="words why"><h2>{{ text.why.title }}</h2>@for (part of text.why.parts; track part) { <p>{{ part }}</p> }</div>
      </section>
      <section class="sum wrap vision">
        <h2>Our vision</h2>
        <p>{{ text.vision }}</p>
      </section>
      <section class="part wrap two">
        <div class="words">
          <h2>What we do</h2>
          <p class="lead">Four areas of work that often meet in the same project.</p>
          <ul class="areas">
            @for (area of areas; track area.name) {
              <li [class.on]="area.items.includes(shown())" (pointerenter)="shown.set(area.items[0])">
                <h3>{{ area.name }}</h3>
                <p>{{ area.text }}</p>
                <p class="links">@for (item of area.items; track item.slug) { <a [routerLink]="'/services/' + item.slug" (pointerenter)="shown.set(item)" (focus)="shown.set(item)">{{ item.name }}</a> }</p>
              </li>
            }
          </ul>
        </div>
        <div class="slot stay" [attr.data-form]="shown().slug"><p class="caption">{{ shown().name }}</p></div>
      </section>
      <section class="part wrap two">
        <div class="slot" data-form="technology-consulting"></div>
        <div class="words">
          <h2>What guides our work</h2>
          <ul class="ledger">@for (rule of text.rules; track rule[0]) { <li><h3>{{ rule[0] }}</h3><p>{{ rule[1] }}</p></li> }</ul>
        </div>
      </section>
      <section class="part wrap two">
        <div class="words why">
          <h2>We also build our own product</h2>
          <p>{{ text.product }}</p>
          <p><a class="btn" routerLink="/biz360">Explore {{ product }}</a></p>
        </div>
        <div class="slot" data-form="business-systems"></div>
      </section>
      <app-trust />
      <app-contact-band about="work" />
    </div>
  `,
  styles: `
    .why p { max-width: 40ch; font-size: var(--text-xl); line-height: 1.45; }
    .vision { padding-block: clamp(3rem, 7vw, 6.5rem); text-align: center; }
    .vision h2 { color: var(--brand); font-size: clamp(1.3rem, 1.1rem + 0.7vw, 1.8rem); letter-spacing: -0.02em; }
    .vision p { max-width: 22ch; margin: 1.2rem auto 0; font-size: clamp(1.9rem, 1.1rem + 3vw, 4.2rem); font-weight: 600; font-stretch: 112%; line-height: 1.06; letter-spacing: -0.04em; text-wrap: balance; }
    .areas { width: 100%; list-style: none; }
    .areas li { position: relative; display: grid; gap: 0.35rem; padding: 1.4rem 0; border-top: 1px solid var(--line); transition: padding 0.5s var(--ease); }
    .areas li:last-child { border-bottom: 1px solid var(--line); }
    .areas li::before { content: ''; position: absolute; inset: -1px auto -1px 0; width: 4px; background: var(--live); scale: 1 0; transform-origin: top; transition: scale 0.5s var(--ease); }
    .areas .on { padding-left: 1.2rem; }
    .areas .on::before { scale: 1; }
    .areas p { color: var(--ink-soft); }
    .links { display: flex; flex-wrap: wrap; gap: 0 1.3rem; }
    .links a { display: inline-flex; align-items: center; min-height: 2.5rem; font-weight: 620; }
    /* On a phone the picture follows the list, so its name is enough above it. */
    @media (min-width: 900px) { .stay { position: sticky !important; top: 6rem; align-self: start; } }
  `,
})
export class About {
  protected readonly text = ABOUT;
  protected readonly areas: readonly { name: string; text: string; items: readonly CatalogItem[] }[] = SERVICE_AREAS;
  /** The service the visitor points at. */
  protected readonly shown = signal(this.areas[0].items[0]);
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
