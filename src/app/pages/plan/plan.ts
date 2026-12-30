import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { FAQ } from '../../content/home';
import { Faq } from '../../shared/faq';
import { Planner } from '../../shared/planner';
import { Process } from '../../shared/process';
import { Cost } from './cost';

@Component({
  selector: 'app-plan',
  imports: [Breadcrumbs, Cost, Faq, Planner, Process],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-planner page><app-breadcrumbs [trail]="crumbs" /></app-planner>
    <div class="band" id="stages"><app-process /></div>
    <section class="band band--tint">
      <div class="wrap section">
        <div class="intro"><h2>Six things that change the cost of a software project</h2><p class="lead">A guide for software projects only. Switch on what you need and see which way the size moves. Marketing and brand work is not part of this guide: we agree its scope and price in writing first.</p></div>
        @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-cost /> }
      </div>
    </section>
    <section class="band">
      <div class="wrap section split">
        <div><h2>Before you get in touch</h2></div>
        <app-faq [items]="faq" />
      </div>
    </section>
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
