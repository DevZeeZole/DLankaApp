import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MODULES, ModuleSlug, SOLUTIONS, moduleName } from '../../content/catalog';
import { partnersOf } from '../../content/modules';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { TillStore } from '../../core/till-store';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { IndexLinks } from '../../shared/index-links';
import { Backdrop } from '../home/story/backdrop';
import { BizDay } from './biz-day';
import { LiveRing } from './live-ring';
import { SaleWalk } from './sale-walk';
import { Till } from './till';

/** The modules a sale passes, in the order of its way. */
const WAY: readonly ModuleSlug[] = ['point-of-sale', 'inventory', 'e-commerce', 'production'];

@Component({
  selector: 'app-product',
  imports: [Backdrop, BizDay, Breadcrumbs, ContactBand, IndexLinks, LiveRing, SaleWalk, Till],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-backdrop />
    <section class="night opening" #top>
      <div class="wrap two">
        <div class="words">
          <app-breadcrumbs [trail]="crumbs" />
          <h1>One system for the shop, the store room and the office</h1>
          <p class="lead">
            {{ site.product }} is the ERP we build at {{ site.company }}. Start with the module you need most. The others
            share the same items, locations and users.
          </p>
          <app-till />
        </div>
        <app-live-ring live [front]="front()" />
      </div>
    </section>
    <div class="dawn"></div>
    <div class="light">
      @defer (on immediate; hydrate on viewport({rootMargin: '700px'})) { <app-sale-walk /> }

      <section class="part wrap two">
        <div class="slot" [attr.data-form]="modules[module()].slug"><p class="caption">{{ modules[module()].name }} <span>shares its records with {{ partners() }}</span></p></div>
        <div class="words">
          <h2>Modules</h2>
          <app-index-links [items]="modules" base="/biz360" (point)="module.set($event)" />
        </div>
      </section>

      <section class="part wrap">
        <div class="top"><h2>One working day with {{ site.product }}</h2><p class="lead">Seven modules that share the same items, locations and people. Pick an hour and see what it leaves behind.</p></div>
        @defer (on immediate; hydrate on viewport({rootMargin: '300px'})) { <app-biz-day (example)="top.scrollIntoView()" /> }
      </section>

      <section class="part wrap two">
        <div class="slot" data-form="integrations-and-automation"></div>
        <div class="words">
          <h2>Built for people who share the work</h2>
          <p class="lead">These rules apply across the system, not in one module only.</p>
          <ul class="ledger">
            @for (item of shared; track item.title) { <li><h3>{{ item.title }}</h3><p>{{ item.text }}</p></li> }
          </ul>
        </div>
      </section>

      <section class="part wrap two">
        <div class="words">
          <h2>See it in your kind of business</h2>
          <app-index-links [items]="solutions" base="/solutions" (point)="chosen.set($event)" />
        </div>
        <div class="slot" [attr.data-form]="solutions[chosen()].slug"></div>
      </section>

      <app-contact-band />
    </div>
  `,
})
export class Product {
  protected readonly site = SITE;
  protected readonly modules = MODULES;
  protected readonly solutions = SOLUTIONS;
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: SITE.product, path: '/biz360' }];
  protected readonly shared = [
    { title: 'Branches', text: 'Each location and department has its own stock, and users work only in the ones they are given.' },
    { title: 'Roles', text: 'Decide which screens and actions each role can use.' },
    { title: 'Approvals', text: 'Choose how many people must approve a document before it takes effect.' },
    { title: 'History', text: 'An audit log shows who changed what.' },
  ];

  /** After a payment the ring turns with the sale, from module to module. */
  private readonly step = inject(TillStore).step;
  protected readonly front = computed(() => MODULES.findIndex((item) => item.slug === WAY[Math.max(0, this.step())]));
  /** The module and the industry the visitor points at. */
  protected readonly module = signal(0);
  protected readonly chosen = signal(0);
  protected readonly partners = computed(() => {
    const names = partnersOf(MODULES[this.module()].slug).map((slug) => moduleName(slug).toLowerCase());
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : (names[0] ?? 'the whole system');
  });

  constructor() {
    const origin = inject(SITE_ORIGIN);
    const description = `${SITE.product} ERP software by ${SITE.company}: point of sale, inventory, sales, production, payroll, accounts and e-commerce in one system.`;
    inject(SeoService).apply({
      title: `${SITE.product} ERP software | ${SITE.company}`,
      description,
      path: '/biz360',
      crumbs: this.crumbs,
      jsonLd: {
        '@type': 'SoftwareApplication',
        name: SITE.product,
        applicationCategory: 'BusinessApplication',
        description,
        publisher: { '@type': 'Organization', name: SITE.company },
        ...(origin ? { url: `${origin}/biz360` } : {}),
      },
    });
  }
}
