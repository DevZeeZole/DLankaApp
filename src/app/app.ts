import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';
import { ARTICLE_SECTIONS, MODULES, SERVICES, SOLUTIONS } from './content/catalog';
import { CONTACT, SITE } from './core/config/site.config';
import { Icon } from './shared/icon';
import { ThemeToggle } from './core/layout/theme-toggle';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, ThemeToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  /** The menu on phones and small tablets. */
  protected readonly menuOpen = signal(false);
  protected readonly site = SITE;
  protected readonly contact = CONTACT;
  protected readonly year = new Date().getFullYear();
  protected readonly sections = ARTICLE_SECTIONS;
  protected readonly footer = [
    { name: SITE.product, path: '/biz360', items: MODULES },
    { name: 'Solutions', path: '/solutions', items: SOLUTIONS },
    { name: 'Services', path: '/services', items: SERVICES },
  ];

  constructor() {
    // After a page change, keyboard and screen reader users continue from the new page, not from the old link.
    const pageChanges = inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      skip(1),
      takeUntilDestroyed(),
    );
    afterNextRender(() =>
      pageChanges.subscribe(() => {
        this.menuOpen.set(false);
        this.main().nativeElement.focus({ preventScroll: true });
      }),
    );
  }
}
