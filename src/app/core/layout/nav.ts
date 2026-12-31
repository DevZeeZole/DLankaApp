import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { MODULES, ModuleSlug, SERVICES, SOLUTIONS } from '../../content/catalog';
import { SITE } from '../config/site.config';
import { TillStore } from '../till-store';
import { RingMark } from './ring-mark';

/** The modules in their order around the mark: a sale travels from the first to the fourth. */
const RING: readonly ModuleSlug[] = ['point-of-sale', 'inventory', 'e-commerce', 'production', 'sales', 'payroll', 'accounts'];

/**
 * One glass surface that floats over the page. It opens into the menu, shrinks while the visitor reads down,
 * and on phones it is a dock at the bottom of the screen.
 */
@Component({
  selector: 'app-nav',
  imports: [RouterLink, RingMark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav.html',
  styleUrl: './nav.scss',
})
export class Nav {
  private readonly sale = inject(TillStore).step;
  /** The module pointed at in the menu, or -1. */
  private readonly pointed = signal(-1);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly site = SITE;
  protected readonly groups = [
    { name: 'Capabilities', path: '/services', text: 'Software, marketing, web and technology, and what you get from each.', items: SERVICES },
    { name: 'Products', title: SITE.product, path: '/biz360', text: 'Our business management platform and its seven modules.', items: MODULES },
    { name: 'Industries', path: '/solutions', text: 'What we set up for your kind of work.', items: SOLUTIONS },
  ];
  protected readonly links = [
    { name: 'Our work', path: '/case-studies' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  /** Names of the pages that are not in the menu, for the small bar. */
  private readonly rest: Record<string, string> = { blog: 'Blog', reviews: 'Reviews', 'write-a-review': 'Review', 'plan-a-project': 'Your brief', 'book-a-demo': 'Demo' };

  /** Path of the open group, "all" on phones, or empty. */
  protected readonly open = signal('');
  /** Stays on the last group while the surface closes. Starts with all of them, for search engines. */
  protected readonly shown = signal('all');
  protected readonly small = signal(false);
  private hovered = 0;
  private byHover = false;

  private readonly path;
  protected readonly home;
  /** Menu entry of this page. */
  protected readonly here;
  protected readonly where;
  /** Part of the mark that is lit: the module this page or section is about. */
  protected readonly lit;

  constructor() {
    const router = inject(Router);
    const clean = (url: string) => url.split(/[?#]/)[0];
    const arrivals = router.events.pipe(filter((event) => event instanceof NavigationEnd));
    this.path = toSignal(arrivals.pipe(map(() => clean(router.url))), { initialValue: clean(router.url) });
    this.home = computed(() => this.path() === '/');
    this.here = computed(() => '/' + this.path().split('/')[1]);
    this.where = computed(() => {
      const [, base, slug] = this.path().split('/');
      const group = this.groups.find((g) => g.path === `/${base}`);
      const page = group?.items.find((i) => i.slug === slug)?.name ?? group?.name ?? this.links.find((l) => l.path === `/${base}`)?.name;
      return page || this.rest[base] || (this.home() ? 'Home' : SITE.company);
    });
    this.lit = computed(() => {
      if (this.pointed() >= 0) return this.pointed();
      if (this.sale() >= 0) return this.sale();
      return RING.indexOf(this.path().split('/')[2] as ModuleSlug);
    });
    arrivals.pipe(takeUntilDestroyed()).subscribe(() => this.close());

    const destroyed = inject(DestroyRef);
    afterNextRender(() => {
      let last = scrollY;
      const onScroll = () => {
        // Down makes it small, up brings it back.
        if (Math.abs(scrollY - last) < 12) return;
        this.small.set(scrollY > 160 && scrollY > last);
        last = scrollY;
      };
      const outside = (event: Event) => { if (this.open() && !this.element.contains(event.target as Node)) this.close(); };
      addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('pointerdown', outside);
      destroyed.onDestroy(() => { removeEventListener('scroll', onScroll); document.removeEventListener('pointerdown', outside); });
    });
  }

  protected press(group: string): void {
    // A mouse has opened the group already by pointing at it. The click then keeps it open.
    if (this.open() === group && !this.byHover) return this.close();
    this.show(group, false);
  }

  protected point(event: PointerEvent, group: string): void {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(this.hovered);
    this.hovered = window.setTimeout(() => { if (this.open() !== group) this.show(group, true); }, 130);
  }

  protected leave(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(this.hovered);
    this.hovered = window.setTimeout(() => { if (this.byHover) this.close(); }, 260);
  }

  /** The keyboard has moved on to the page. */
  protected blur(event: FocusEvent): void {
    if (event.relatedTarget && !this.element.contains(event.relatedTarget as Node)) this.close();
  }

  protected close(toButton = false): void {
    clearTimeout(this.hovered);
    const opened = this.open();
    if (!opened) return;
    if (toButton) this.element.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
    this.open.set('');
    this.byHover = false;
    this.light('');
  }

  protected light(slug: string): void {
    this.pointed.set(RING.indexOf(slug as ModuleSlug));
  }

  private show(group: string, byHover: boolean): void {
    clearTimeout(this.hovered);
    this.byHover = byHover;
    this.shown.set(group);
    this.open.set(group);
  }
}
