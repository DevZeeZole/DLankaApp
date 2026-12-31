import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, PLATFORM_ID, afterNextRender, inject, output, signal, viewChild, viewChildren } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CHAPTERS, FACETS, OPENING, WAYS, waysText } from '../../../content/story';
import { PlanStore } from '../../../core/plan-store';
import { Dive, smooth } from './dive';
import { Evening } from './evening';
import { Piece } from './piece';
import { Shelf, TRADES } from './shelf';

/** The first screen, the dive, and seven chapters of one growing business. */
@Component({
  selector: 'app-story',
  imports: [ReactiveFormsModule, RouterLink, Evening, Piece],
  providers: [Shelf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './story.html',
  styleUrl: './story.scss',
})
export class Story {
  /** How much of the story is visible, 0 to 1. The line of the page follows it. */
  readonly shown = output<number>();

  protected readonly opening = OPENING;
  protected readonly facets = FACETS;
  protected readonly chapters = CHAPTERS;
  protected readonly ways = WAYS;
  protected readonly waysText = waysText;
  protected readonly trades = TRADES;
  /** The examples of all chapters work on it. */
  protected readonly shelf = inject(Shelf);
  protected readonly company = inject(PlanStore).form.controls.company;
  /** The chapter on the screen. */
  protected readonly active = signal(0);

  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly words = viewChild.required<ElementRef<HTMLElement>>('words');
  private readonly deep = viewChild.required<ElementRef<HTMLElement>>('deep');
  private readonly story = viewChild.required<ElementRef<HTMLElement>>('story');
  private readonly bench = viewChild.required<ElementRef<HTMLElement>>('bench');
  private readonly articles = viewChildren<ElementRef<HTMLElement>>('chapter');
  private readonly pieces = viewChildren(Piece, { read: ElementRef<HTMLElement> });
  private dive?: Dive;

  constructor() {
    const ended = new AbortController(), { signal } = ended;
    inject(DestroyRef).onDestroy(() => ended.abort());
    // Typed before the page was ready.
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      const early = document.querySelector<HTMLInputElement>('#me')?.value;
      if (early && !this.company.value) this.company.setValue(early);
    }
    afterNextRender(() => {
      const wide = matchMedia('(min-width: 900px)');
      const follow = () => { this.sink(); this.follow(); };
      const lay = () => { this.lay(wide.matches); follow(); };
      this.dive = new Dive(this.hero().nativeElement.closest<HTMLElement>('app-home')!, this.hero().nativeElement);
      addEventListener('scroll', follow, { signal, passive: true });
      addEventListener('resize', follow, { signal });
      wide.addEventListener('change', lay, { signal });
      lay();
    });
  }

  /** Again after the page has learned that there is no picture. */
  refresh(): void { this.sink(); }

  /** From the first screen through the dive, at one even pace. Any touch of the visitor ends it. */
  protected enter(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    input.blur();
    if (!this.dive?.on) return this.articles()[0].nativeElement.scrollIntoView();
    const from = scrollY, way = this.dive.left(), began = performance.now(), touched = new AbortController();
    for (const name of ['wheel', 'touchstart', 'keydown']) addEventListener(name, () => touched.abort(), { signal: touched.signal, passive: true });
    const step = (time: number) => {
      if (touched.signal.aborted) return;
      const k = Math.min(1, Math.max(0, time - began) / 3200);
      scrollTo({ top: from + way * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2), behavior: 'instant' });
      if (k < 1) requestAnimationFrame(step); else touched.abort();
    };
    requestAnimationFrame(step);
  }

  /** Wide screens: one bench stays while the words move. Phones: each chapter carries its own example. */
  private lay(wide: boolean): void {
    this.pieces().forEach((piece, i) => {
      const place = wide ? this.bench().nativeElement : this.articles()[i].nativeElement.querySelector('.here')!;
      if (piece.nativeElement.parentElement !== place) place.append(piece.nativeElement);
    });
  }

  private follow(): void {
    let best = 0, near = Infinity;
    this.articles().forEach(({ nativeElement }, i) => {
      const r = nativeElement.getBoundingClientRect(), away = Math.abs(r.top + r.height / 2 - innerHeight / 2);
      if (away < near) { near = away; best = i; }
    });
    this.active.set(best);
  }

  /** The dive: the words step aside, one line is said on the way, then chapter one is there. */
  private sink(): void {
    const on = !!this.dive?.on, at = this.dive?.at() ?? 0, words = this.words().nativeElement;
    const set = (element: HTMLElement, opacity: number) => {
      element.style.opacity = String(opacity);
      element.style.visibility = opacity < 0.02 ? 'hidden' : 'visible';
    };
    const story = on ? smooth((at - 0.84) / 0.16) : 1;
    set(words, on ? 1 - smooth(at / 0.26) : 1);
    words.style.translate = on ? `${-60 * smooth(at / 0.3)}px 0` : 'none';
    set(this.deep().nativeElement, on ? smooth((at - 0.46) / 0.12) * (1 - smooth((at - 0.74) / 0.12)) : 0);
    set(this.story().nativeElement, story);
    this.shown.emit(story);
  }
}
