import { ChangeDetectionStrategy, Component, ElementRef, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { moduleName } from '../../content/catalog';
import { HOME_STEPS } from '../../content/solutions';
import { Scene } from '../../core/scene/scene';
import { StageDirective } from '../../core/scene/stage';

/**
 * One sale followed through the business. Scrolling walks along the wave of blades, from step to step.
 * Without scripts or with reduced motion the four steps are a plain list.
 */
@Component({
  selector: 'app-sale-walk',
  imports: [RouterLink, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="later" appStage="wave" stageName="Biz360" stageLayout="ends">
      <div class="pin">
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
    </section>
  `,
  styles: `
    .pin { display: grid; gap: clamp(1.5rem, 4vh, 3rem); align-content: center; min-height: 100svh; padding: var(--top) max(var(--gutter), (100% - var(--page)) / 2) var(--bottom); }
    h2 { max-width: 12ch; }
    ol { display: grid; gap: 2rem; list-style: none; }
    li { display: grid; gap: 0.6rem; align-content: start; justify-items: start; }
    a { color: #bfe6fa; font-weight: 620; }
    h3 { font-size: clamp(1.4rem, 1.1rem + 1vw, 2rem); }
    li > p { max-width: 34ch; font-size: var(--text-lg); line-height: 1.45; }
    .record { font-size: 1rem; }
    .record strong { display: block; font-size: clamp(2.4rem, 1.6rem + 3vw, 4.6rem); font-weight: 560; font-stretch: 118%; line-height: 1; letter-spacing: -0.04em; }
    .dots { display: none; }
    @media (min-width: 56.26rem) { h2, ol { max-width: 46%; } h2 { max-width: 12ch; } }

    @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
      section { height: 440svh; }
      .pin { height: 100svh; }
      li { grid-area: 1 / 1; opacity: 0; transform: translateY(2.5rem); pointer-events: none; transition: opacity 0.3s, transform 0.6s var(--ease); }
      li.past { transform: translateY(-2.5rem); }
      li.now, li:focus-within { opacity: 1; transform: none; pointer-events: auto; }
      /* The record writes itself. */
      .record strong { clip-path: inset(0 100% 0 0); }
      .now .record strong { clip-path: inset(-0.2em 0); transition: clip-path 0.7s 0.15s var(--ease); }
      .dots { display: flex; gap: 0.4rem; }
      i { width: 3.2rem; height: 4px; background: #ffffff59; }
      i::after { content: ''; display: block; height: 100%; background: var(--live); transform: scaleX(0); transform-origin: left; transition: transform 0.6s var(--ease); }
      i.on::after { transform: none; }
      @media (max-width: 56.25rem) { .pin { grid-template-rows: 1fr auto auto; } }
    }
  `,
})
export class SaleWalk {
  private readonly scene = inject(Scene);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly steps = HOME_STEPS;
  protected readonly name = moduleName;
  protected readonly now = computed(() => (this.scene.form() === 'wave' ? Math.min(3, Math.floor(this.scene.progress() * 4)) : this.passed() ? 3 : 0));

  private passed(): boolean {
    this.scene.current();
    return (this.element.getBoundingClientRect?.().bottom ?? 1) < 1;
  }

  /** The keyboard reached a step that is not in view yet. */
  protected goTo(step: number): void {
    if (this.now() === step || this.scene.calm) return;
    const box = this.element.getBoundingClientRect();
    scrollTo({ top: scrollY + box.top + ((box.height - innerHeight) * (step + 0.5)) / 4 });
  }
}
