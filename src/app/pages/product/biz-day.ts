import { ChangeDetectionStrategy, Component, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { moduleName } from '../../content/catalog';
import { BIZ_DAY, DemoKey } from '../../content/home';
import { Paper } from '../../shared/paper';

/** One working day in Biz360: the hour, what happens, and the document it leaves. */
@Component({
  selector: 'app-biz-day',
  imports: [RouterLink, Paper],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="hours" role="group" aria-label="One day with Biz360">
      @for (hour of day; track hour.time) { <button type="button" [attr.aria-pressed]="at() === $index" (click)="at.set($index)"><span>{{ hour.time }}</span>{{ name(hour.module) }}</button> }
    </div>
    <div class="moments" aria-live="polite">
      @for (hour of day; track hour.time) {
        <article [class.shown]="at() === $index">
          <div class="text">
            <p class="soft">{{ name(hour.module) }}, {{ hour.time }}</p>
            <h3 class="large">{{ hour.title }}</h3>
            <p class="lead">{{ hour.text }}</p>
            <p class="actions">
              <a class="btn" routerLink="/book-a-demo">Book a demo</a>
              <button type="button" class="btn btn--quiet" (click)="example.emit('till')">Try the till</button>
            </p>
            <p><a [routerLink]="'/biz360/' + hour.module">More about {{ name(hour.module).toLowerCase() }}</a></p>
          </div>
          <app-paper [content]="hour.paper" />
        </article>
      }
    </div>
  `,
  styles: `
    .hours { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-bottom: 2.2rem; }
    .hours button { position: relative; align-self: start; height: 100%; padding: 1.3rem 0.6rem 0.9rem 0; border: 0; background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--brand) 50%, transparent) 0 1.5px, transparent 1.5px 10px) 0 0 / 100% 10px no-repeat; color: inherit; font: 560 clamp(0.95rem, 0.7rem + 1vw, 1.08rem) / 1.3 var(--font); text-align: left; vertical-align: top; cursor: pointer; }
    .hours button::before { content: ''; position: absolute; inset: 0 0.8rem auto 0; height: 10px; background: repeating-linear-gradient(90deg, var(--live) 0 2.5px, transparent 2.5px 10px); clip-path: inset(0 100% 0 0); transition: clip-path 0.6s var(--ease); }
    .hours [aria-pressed='true']::before { clip-path: inset(0); }
    .hours [aria-pressed='true'] { font-weight: 680; }
    .hours span { display: block; font-size: 0.92rem; font-weight: 450; }
    .hours span, .soft { color: var(--ink-soft); }
    .soft { font-size: 0.95rem; }
    .moments { display: grid; }
    article { grid-area: 1 / 1; display: grid; gap: 2rem; align-items: center; visibility: hidden; }
    .shown { visibility: visible; }
    .text { display: grid; gap: 1rem; align-content: center; }
    @media (min-width: 47.5rem) { .hours { grid-template-columns: repeat(7, minmax(0, 1fr)); } article { grid-template-columns: minmax(0, 1.4fr) minmax(0, 25rem); min-height: 21rem; } }
    @media (max-width: 47.49rem) { article { align-content: start; } }
    @media (prefers-reduced-motion: no-preference) { .shown app-paper { animation: print 0.7s var(--ease); } }
    @keyframes print { from { transform: translateY(-2.5rem); } }
  `,
})
export class BizDay {
  readonly example = output<DemoKey>();
  protected readonly day = BIZ_DAY;
  protected readonly name = moduleName;
  protected readonly at = signal(2);
}
