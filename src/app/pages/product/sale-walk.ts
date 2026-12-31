import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { moduleName } from '../../content/catalog';
import { HOME_STEPS } from '../../content/solutions';

/**
 * One sale followed through the business. Scrolling walks from step to step, and the thing beside the words becomes the next one.
 * Without scripts or with reduced motion the four steps are a plain list.
 */
@Component({
  selector: 'app-sale-walk',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="beside">
      <div class="pin wrap two">
        <div class="tale">
          <h2>Follow one sale through the business</h2>
          <ol>
            @for (step of steps; track step.title) {
              <li [class.now]="now() === $index" [class.past]="now() > $index" (focusin)="goTo($index)">
                <a [routerLink]="'/biz360/' + step.module">{{ name(step.module) }}</a>
                <h3>{{ step.title }}</h3>
                <p>{{ step.text }}</p>
                <p class="record"><span>{{ step.record[0] }}</span><strong>{{ step.record[1] }}</strong></p>
              </li>
            }
          </ol>
          <div class="dots" aria-hidden="true">@for (step of steps; track step.title) { <i [class.on]="now() >= $index"></i> }</div>
        </div>
        <div class="slot" [attr.data-form]="steps[now()].module"></div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .pin { padding-block: var(--top) var(--bottom); }
    .tale { display: grid; gap: clamp(1.5rem, 4vh, 3rem); }
    h2 { max-width: 12ch; }
    ol { display: grid; gap: 2rem; list-style: none; }
    li { display: grid; gap: 0.6rem; align-content: start; justify-items: start; }
    a { font-weight: 640; }
    li h3 { font-size: clamp(1.5rem, 1.1rem + 1.2vw, 2.2rem) !important; }
    li > p { max-width: 34ch; color: var(--ink-soft); font-size: var(--text-lg); line-height: 1.45; }
    .record { font-size: 1rem; }
    .record strong { display: block; color: var(--brand); font-size: clamp(2.6rem, 1.6rem + 3.4vw, 5rem); font-weight: 620; font-stretch: 118%; line-height: 1; letter-spacing: -0.045em; }
    .dots { display: none; }

    @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
      section { height: 400svh; }
      .pin { position: sticky; top: 0; height: 100svh; }
      li { grid-area: 1 / 1; opacity: 0; transform: translateY(2.5rem); pointer-events: none; transition: opacity 0.3s, transform 0.6s var(--ease); }
      li.past { transform: translateY(-2.5rem); }
      li.now, li:focus-within { opacity: 1; transform: none; pointer-events: auto; }
      /* The record writes itself. */
      .record strong { clip-path: inset(0 100% 0 0); }
      .now .record strong { clip-path: inset(-0.2em 0); transition: clip-path 0.7s 0.15s var(--ease); }
      .dots { display: flex; gap: 0.4rem; }
      i { width: 3.2rem; height: 4px; border-radius: 2px; background: #c9d9ff; }
      i::after { content: ''; display: block; height: 100%; border-radius: 2px; background: var(--live); transform: scaleX(0); transform-origin: left; transition: transform 0.6s var(--ease); }
      i.on::after { transform: none; }
      @media (max-width: 899px) { .pin { grid-template-rows: auto 1fr; align-content: start; } .tale { order: 2; align-content: start; gap: 1.2rem; } .pin .slot { height: 34svh; } }
    }
  `,
})
export class SaleWalk {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly steps = HOME_STEPS;
  protected readonly name = moduleName;
  protected readonly now = signal(0);
  private calm = false;

  constructor() {
    const destroyed = inject(DestroyRef);
    afterNextRender(() => {
      this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const look = () => {
        const box = this.element.getBoundingClientRect(), way = box.height - innerHeight;
        this.now.set(way > 0 ? Math.max(0, Math.min(3, Math.floor((-box.top / way) * 4))) : 0);
      };
      look();
      addEventListener('scroll', look, { passive: true });
      destroyed.onDestroy(() => removeEventListener('scroll', look));
    });
  }

  /** The keyboard reached a step that is not in view yet. */
  protected goTo(step: number): void {
    if (this.now() === step || this.calm) return;
    const box = this.element.getBoundingClientRect();
    scrollTo({ top: scrollY + box.top + ((box.height - innerHeight) * (step + 0.5)) / 4 });
  }
}
