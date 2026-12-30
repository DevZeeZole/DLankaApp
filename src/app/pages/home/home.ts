import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, ViewEncapsulation, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ARTICLE_SECTIONS } from '../../content/catalog';
import { FAQ, PROCESS } from '../../content/home';
import { COUNT_ON } from '../../content/story';
import { PublicApi } from '../../core/api/public-api';
import { SITE, SITE_ORIGIN } from '../../core/config/site.config';
import { PlanStore } from '../../core/plan-store';
import { SeoService } from '../../core/seo/seo.service';
import { ArticleList } from '../../shared/article-list';
import { Faq } from '../../shared/faq';
import { ReviewList } from '../../shared/review-list';
import { Needs } from './needs';
import { ProductDay } from './product-day';
import { Start } from './start';
import { Dive } from './story/dive';
import { Story } from './story/story';
import { Thread } from './story/thread';

const DESCRIPTION = 'Digital Lanka brings branding, marketing, websites, apps, business systems and automation together, so your business can grow one step at a time.';

/**
 * One story from the first counter to a business that earns in five ways, then the visitor's own list and brief.
 * One canvas stays behind the whole page and ends with it; the footer has the picture of the other pages.
 */
@Component({
  selector: 'app-home',
  imports: [RouterLink, ArticleList, Faq, Needs, ProductDay, ReviewList, Start, Story],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Its sections share one look. Every rule in the file is inside app-home.
  encapsulation: ViewEncapsulation.None,
  templateUrl: './home.html',
  styleUrl: './home.scss',
  host: { '[class.gl]': "picture() === 'drawn'", '[class.flat]': "picture() === 'none'", '[style.--fit]': 'fit()' },
})
export class Home {
  protected readonly stages = PROCESS.map((stage) => ({ ...stage, we: `We ${stage.we[0].toLowerCase()}${stage.we.slice(1)}` }));
  protected readonly countOn = COUNT_ON;
  protected readonly faq = FAQ;
  protected readonly picture = signal<'coming' | 'drawn' | 'none'>('coming');
  private readonly name = inject(PlanStore).businessName;
  /** Long names are set smaller on the sign of the shop. */
  protected readonly fit = computed(() => Math.max(0.4, Math.min(1, 11 / Math.max(11, this.name().length))).toFixed(2));

  private readonly api = inject(PublicApi);
  private readonly reviews = this.api.reviews();
  protected readonly cases = ARTICLE_SECTIONS[0];
  private readonly articles = this.api.articles(this.cases.kind);
  /** Newest case studies and chosen reviews. Without any, the section is not shown. */
  protected readonly work = computed(() => (this.articles()?.items ?? []).slice(0, 3));
  protected readonly featured = computed(() => (this.reviews()?.items ?? []).filter((review) => review.isFeatured).slice(0, 3));

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly line = viewChild.required<ElementRef<SVGSVGElement>>('line');
  private readonly dawn = viewChild.required<ElementRef<HTMLElement>>('dawn');
  private readonly story = viewChild.required(Story);
  private readonly zone = inject(NgZone);
  private readonly ended = new AbortController();
  private thread?: Thread;
  private opacity = 1;

  constructor() {
    const origin = inject(SITE_ORIGIN), page = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    inject(SeoService).apply({
      title: `${SITE.company} | Branding, marketing, technology and digital growth`,
      description: DESCRIPTION,
      path: '/',
      jsonLd: {
        '@type': 'Organization',
        name: SITE.company,
        description: DESCRIPTION,
        ...(origin ? { url: `${origin}/`, logo: `${origin}/apple-touch-icon.png` } : {}),
      },
    });
    inject(DestroyRef).onDestroy(() => this.ended.abort());
    afterNextRender(() => {
      this.zone.runOutsideAngular(() => this.follow(page));
      const begin = () => void this.draw(page);
      // The page comes first. Older Safari has no requestIdleCallback.
      if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 1500 });
      else setTimeout(begin, 300);
    });
  }

  /** The story fades in during the dive, and the line with it. */
  protected fade(opacity: number): void {
    this.opacity = opacity;
    this.thread?.show(opacity);
  }

  private follow(page: HTMLElement): void {
    const thread = this.thread = new Thread(page, this.line().nativeElement, matchMedia('(min-width: 900px)')), { signal } = this.ended;
    thread.show(this.opacity);
    const watch = new ResizeObserver(() => thread.lay());
    watch.observe(page);
    signal.addEventListener('abort', () => watch.disconnect());
    addEventListener('scroll', () => thread.grow(), { signal, passive: true });
  }

  private async draw(page: HTMLElement): Promise<void> {
    const { signal } = this.ended;
    try {
      const { drawStory } = await import('./story/engine');
      if (signal.aborted) return;
      const stop = this.zone.runOutsideAngular(() => drawStory({
        page,
        canvas: this.canvas().nativeElement,
        dawn: this.dawn().nativeElement,
        dive: new Dive(page, page.querySelector<HTMLElement>('.hero')!),
        labels: [...page.querySelectorAll<HTMLElement>('.facets li')],
        calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
        onReady: () => this.picture.set('drawn'),
      }));
      signal.addEventListener('abort', stop);
    } catch {
      // Without the picture the page keeps its own sky, and there is nothing to dive into.
      this.picture.set('none');
      setTimeout(() => this.story().refresh());
    }
  }
}
