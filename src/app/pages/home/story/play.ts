import { DestroyRef, ElementRef, WritableSignal, afterNextRender, inject } from '@angular/core';

/**
 * Moves a signal through its steps while the component is on the screen. It waits under the pointer and the keyboard,
 * and it ends for good when the visitor chooses a step. Call it in a constructor; it returns the function that ends it.
 */
export function play(at: WritableSignal<number>, count: () => number, every: number): () => void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, ended = new AbortController(), { signal } = ended;
  inject(DestroyRef).onDestroy(() => ended.abort());
  afterNextRender(() => {
    if (signal.aborted || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let seen = false, held = false;
    const watch = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }, { rootMargin: '-25% 0px' });
    watch.observe(host);
    for (const name of ['pointerenter', 'focusin']) host.addEventListener(name, () => { held = true; }, { signal });
    for (const name of ['pointerleave', 'focusout']) host.addEventListener(name, () => { held = false; }, { signal });
    const timer = setInterval(() => { if (seen && !held && !document.hidden) at.update((step) => (step + 1) % count()); }, every);
    signal.addEventListener('abort', () => { clearInterval(timer); watch.disconnect(); });
  });
  return () => ended.abort();
}
