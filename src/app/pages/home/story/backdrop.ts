import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, viewChild } from '@angular/core';
import { Thread } from './thread';

/**
 * The picture and the line behind a page that looks like the home page. It is the first child of the page, which needs
 * a .dawn between its night and its day, and an empty .slot[data-form] for each picture (forms.ts, objects.ts and places.ts).
 */
@Component({
  selector: 'app-backdrop',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="picture" aria-hidden="true"><canvas #canvas></canvas></div>
    <svg #line class="thread" aria-hidden="true">
      <defs><linearGradient id="thread" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#a9c5ff" /><stop offset=".3" stop-color="#5a86f5" /><stop offset="1" stop-color="#2459eb" /></linearGradient></defs>
      <path stroke="#7f9fe8" stroke-opacity=".28" stroke-width="2" /><path stroke="url(#thread)" stroke-width="3.5" /><circle visibility="hidden" r="7" fill="#fff" stroke="#2459eb" stroke-width="3.5" />
    </svg>
  `,
  styles: `:host { display: contents; }`,
})
export class Backdrop {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly line = viewChild.required<ElementRef<SVGSVGElement>>('line');
  private readonly ended = new AbortController();

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, zone = inject(NgZone);
    inject(DestroyRef).onDestroy(() => this.ended.abort());
    afterNextRender(() => zone.runOutsideAngular(() => {
      // Only now it is certain to stand in the page: inside an @if it is created before it is put there.
      const page = host.parentElement!;
      this.follow(page);
      const begin = () => void this.draw(page);
      if ('requestIdleCallback' in window) requestIdleCallback(begin, { timeout: 1500 });
      else setTimeout(begin, 300);
    }));
  }

  private follow(page: HTMLElement): void {
    const thread = new Thread(page, this.line().nativeElement, matchMedia('(min-width: 900px)')), { signal } = this.ended;
    const watch = new ResizeObserver(() => thread.lay());
    watch.observe(page);
    signal.addEventListener('abort', () => watch.disconnect());
    addEventListener('scroll', () => thread.grow(), { signal, passive: true });
  }

  private async draw(page: HTMLElement): Promise<void> {
    const { signal } = this.ended;
    try {
      const [{ drawStory }, { OBJECTS }, { PLACES }] = await Promise.all([import('./engine'), import('./objects'), import('./places')]);
      if (signal.aborted) return;
      const stop = drawStory({
        page,
        canvas: this.canvas().nativeElement,
        dawn: page.querySelector<HTMLElement>('.dawn')!,
        more: { ...OBJECTS, ...PLACES },
        calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
        onReady: () => page.classList.add('gl'),
      });
      signal.addEventListener('abort', stop);
    } catch {
      page.classList.add('flat');
    }
  }
}
