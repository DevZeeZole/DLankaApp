import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';
import { ARTICLE_SECTIONS, MODULES, SERVICES, SOLUTIONS } from './content/catalog';
import { CONTACT, SITE } from './core/config/site.config';
import { Nav } from './core/layout/nav';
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
  protected readonly sections = ARTICLE_SECTIONS;
  protected readonly groups = [
    { name: 'Capabilities', path: '/services', items: SERVICES },
    { name: SITE.product, path: '/biz360', items: MODULES },
    { name: 'Industries', path: '/solutions', items: SOLUTIONS },
  ];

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
