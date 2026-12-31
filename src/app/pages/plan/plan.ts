import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { FAQ } from '../../content/home';
import { Faq } from '../../shared/faq';
import { Planner } from '../../shared/planner';
import { Stages } from '../home/stages';
import { Backdrop } from '../home/story/backdrop';
import { Cost } from './cost';

@Component({
  selector: 'app-plan',
  imports: [Backdrop, Breadcrumbs, Cost, Faq, Planner, Stages],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-backdrop />
    <section class="night opening short">
      <div class="wrap two">
        <div class="words">
          <app-breadcrumbs [trail]="crumbs" />
          <h1>Tell us what you need</h1>
          <p class="lead">Four short answers are enough. What you chose on the way is already in the brief, and it is yours to keep even if you never send it.</p>
        </div>
        <div class="slot" data-form="stage2"></div>
      </div>
    </section>
    <div class="dawn"></div>
    <div class="light">
      <app-planner page />
      <div id="stages">@defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-stages /> }</div>
      <section class="part wrap">
        <div class="top"><h2>Six things that change the cost of a software project</h2><p class="lead">A guide for software projects only. Switch on what you need and see which way the size moves. Marketing and brand work is not part of this guide: we agree its scope and price in writing first.</p></div>
        @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-cost /> }
      </section>
      <section class="part wrap ask-us">
        <h2>Before you get in touch</h2>
        <app-faq [items]="faq" />
      </section>
    </div>
  `,
})
export class Plan {
  protected readonly faq = FAQ;
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: 'Plan a project', path: '/plan-a-project' }];

  constructor() {
    inject(SeoService).apply({
      title: `Plan a project | ${SITE.company}`,
      description: `Tell ${SITE.company} what you need and leave with a clear project brief: software, marketing, a brand, a website or advice. Copy it or send it to us.`,
      path: '/plan-a-project',
      crumbs: this.crumbs,
    });
  }
}
