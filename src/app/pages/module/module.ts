import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem, MODULES, ModuleSlug, moduleName } from '../../content/catalog';
import { MODULE_CONTENT, partnersOf } from '../../content/modules';
import { SITE } from '../../core/config/site.config';
import { SeoService } from '../../core/seo/seo.service';
import { Breadcrumbs } from '../../shared/breadcrumbs';
import { ContactBand } from '../../shared/contact-band';
import { Paper } from '../../shared/paper';
import { Backdrop } from '../home/story/backdrop';
import { LiveRing } from '../product/live-ring';

@Component({
  selector: 'app-module',
  imports: [RouterLink, Backdrop, Breadcrumbs, ContactBand, LiveRing, Paper],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './module.html',
  styleUrl: './module.scss',
})
export class ModulePage implements OnInit {
  private readonly seo = inject(SeoService);

  readonly item = input.required<CatalogItem & { slug: ModuleSlug }>();
  protected readonly content = computed(() => MODULE_CONTENT[this.item().slug]);
  /** Its part of the ring, and the ones it works with. */
  protected readonly place = computed(() => MODULES.findIndex((m) => m.slug === this.item().slug));
  protected readonly partners = computed(() => partnersOf(this.item().slug));
  protected readonly others = computed(() => MODULES.filter((m) => m.slug !== this.item().slug));
  protected readonly crumbs = computed(() => [
    { name: 'Home', path: '/' },
    { name: SITE.product, path: '/biz360' },
    { name: this.item().name, path: `/biz360/${this.item().slug}` },
  ]);
  protected readonly site = SITE;
  protected readonly name = moduleName;

  ngOnInit(): void {
    this.seo.apply({
      title: `${this.item().name} software | ${SITE.product} by ${SITE.company}`,
      description: this.content().description,
      path: `/biz360/${this.item().slug}`,
      crumbs: this.crumbs(),
    });
  }
}
