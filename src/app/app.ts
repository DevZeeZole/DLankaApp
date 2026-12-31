import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';
import { ARTICLE_SECTIONS, MODULES, SERVICE_AREAS, SOLUTIONS } from './content/catalog';
import { CONTACT, SITE } from './core/config/site.config';
import { Nav } from './core/layout/nav';
import { Visitor } from './core/visitor';
import { SceneView } from './core/scene/scene-view';
import { StageDirective } from './core/scene/stage';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Nav, SceneView, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  protected readonly site = SITE;
  protected readonly contact = CONTACT;
  protected readonly year = new Date().getFullYear();
  /** The links at the end of every page: the four areas of work side by side, then three lines. */
  protected readonly groups: readonly { name: string; line: boolean; links: readonly (readonly [string, string])[] }[] = [
    ...SERVICE_AREAS.map((area) => ({ name: area.name, line: false, links: area.items.map((item) => [item.name, `/services/${item.slug}`] as const) })),
    { name: SITE.product, line: true, links: [['Overview', '/biz360'], ...MODULES.map((item) => [item.name, `/biz360/${item.slug}`] as const), ['Book a demo', '/book-a-demo']] },
    { name: 'Industries', line: true, links: [['All industries', '/solutions'], ...SOLUTIONS.map((item) => [item.name, `/solutions/${item.slug}`] as const)] },
    { name: 'Company', line: true, links: [['About', '/about'], ['Contact', '/contact'], ...ARTICLE_SECTIONS.map((item) => [item.name, `/${item.slug}`] as const), ['Client reviews', '/reviews'], ['Write a review', '/write-a-review']] },
  ];
  /** The name the visitor typed. A very long one would not fit into the question. */
  protected readonly who = computed(() => { const name = this.business(); return name && name.length <= 28 ? name : 'you'; });
  private readonly business = inject(Visitor).business;
  /** The group a phone has open. Wider screens show them all. */
  protected readonly open = signal('');

  constructor() {
    // After a page change, keyboard and screen reader users continue from the new page, not from the old link.
    const pageChanges = inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      skip(1),
      takeUntilDestroyed(),
    );
    afterNextRender(() => pageChanges.subscribe(() => this.main().nativeElement.focus({ preventScroll: true })));
  }
}
