import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MODULES, SOLUTIONS } from '../../content/catalog';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { Icon } from '../../shared/icon';
import { Scene } from '../../shared/scene';

@Component({
  selector: 'app-product',
  imports: [RouterLink, Breadcrumbs, ContactBand, Icon, Scene],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-head page-head--art">
      <div class="words">
      <app-breadcrumbs [trail]="crumbs" />
      <h1>One system for the shop, the store room and the office</h1>
      <p class="lead">
        {{ site.product }} is the ERP we build at {{ site.company }}. Start with the module you need most. The others
        share the same items, locations and users.
      </p>
      </div>
      <div class="stack" aria-hidden="true">
        @for (item of modules; track item.slug) { <span><app-icon [name]="item.slug" /></span> }
      </div>
    </section>

    <section class="tinted">
      <div class="wrap section">
        <h2>Modules</h2>
        <ul class="cards cards--3">
          @for (item of modules; track item.slug) {
            <li>
              <span class="tile"><app-icon [name]="item.slug" /></span>
              <h3><a [routerLink]="'/biz360/' + item.slug">{{ item.name }}</a></h3>
              <p>{{ item.summary }}</p>
            </li>
          }
        </ul>
      </div>
    </section>

    <section class="wrap section split">
      <div>
        <h2>Built for people who share the work</h2>
        <p class="lead">These rules apply across the system, not in one module only.</p>
      </div>
      <ul class="ruled">
        @for (item of shared; track item.title) {
          <li><span class="tile"><app-icon [name]="item.icon" /></span><h3>{{ item.title }}</h3><p>{{ item.text }}</p></li>
        }
      </ul>
    </section>

    <section class="tinted">
      <div class="wrap section">
        <h2>See it in your kind of business</h2>
        <ul class="cards cards--4 types">
          @for (item of solutions; track item.slug) {
            <li>
              <app-scene [name]="item.slug" />
              <h3><a [routerLink]="'/solutions/' + item.slug">{{ item.name }}</a></h3>
              <p>{{ item.summary }}</p>
            </li>
          }
        </ul>
      </div>
    </section>

    <app-contact-band />
  `,
  styles: `
    .types > li { overflow: hidden; padding: 0 var(--space-3) var(--space-3); }
    .types app-scene { margin: 0 calc(-1 * var(--space-3)) 0.75rem; aspect-ratio: 4 / 3; }
    /* The six modules as blocks on one floor. */
    .stack { display: none; }
    @media (min-width: 60rem) {
      .stack { display: grid; grid-template-columns: repeat(3, 7.5rem); gap: 1rem; justify-content: center; transform: rotateX(52deg) rotateZ(-42deg); }
      .stack span {
        display: grid; place-items: center; height: 7.5rem; border-radius: 1.4rem; background: linear-gradient(135deg, #7ea0ff, #2456f5); color: #fff; font-size: 2.2rem;
        box-shadow: -0.25rem 0.25rem 0 #1a3fc0, -0.5rem 0.5rem 0 #17389f, -0.75rem 0.75rem 0 #142f86, -1rem 1rem 0 #11286f, -3rem 3rem 3rem #0009;
      }
      .stack span:nth-child(5) { background: linear-gradient(135deg, #ffd9a0, #f59330); box-shadow: -0.4rem 0.4rem 0 #c86d12, -0.8rem 0.8rem 0 #b35f0c, -1.200rem 1.200rem 0 #9c5108, -3rem 3rem 3rem #0009; }
    }
  `,
})
export class Product {
  protected readonly site = SITE;
  protected readonly modules = MODULES;
  protected readonly solutions = SOLUTIONS;
  protected readonly crumbs = [{ name: 'Home', path: '/' }, { name: SITE.product, path: '/biz360' }];
  protected readonly shared = [
    { icon: 'branches', title: 'Branches', text: 'Each location and department has its own stock, and users work only in the ones they are given.' },
    { icon: 'roles', title: 'Roles', text: 'Decide which screens and actions each role can use.' },
    { icon: 'shield', title: 'Approvals', text: 'Choose how many people must approve a document before it takes effect.' },
    { icon: 'history', title: 'History', text: 'An audit log shows who changed what.' },
  ] as const;

  constructor() {
    const origin = inject(SITE_ORIGIN);
    const description = `${SITE.product} ERP software by ${SITE.company}: point of sale, inventory, sales, production, payroll and e-commerce in one system.`;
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
