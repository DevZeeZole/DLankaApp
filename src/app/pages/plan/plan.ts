import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { Planner } from '../../shared/planner';
import { Process } from '../../shared/process';

@Component({
  selector: 'app-plan',
  imports: [Breadcrumbs, Planner, Process],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-planner page><app-breadcrumbs [trail]="crumbs" /></app-planner><div class="band"><app-process /></div>`,
})
export class Plan {
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: 'Plan a project', path: '/plan-a-project' }];

  constructor() {
    inject(SeoService).apply({
      title: `Plan a project | ${SITE.company}`,
      description: `Tell ${SITE.company} what you need and leave with a clear project brief: website, app, business system or automation. Copy it or send it to us.`,
      path: '/plan-a-project',
      crumbs: this.crumbs,
    });
  }
}
