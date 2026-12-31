import { ChangeDetectionStrategy, Component, PLATFORM_ID, booleanAttribute, effect, inject, input } from '@angular/core';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { MODULES } from '../../content/catalog';
import { TillStore } from '../../core/till-store';
import { CIRCLE_CHANGED } from '../home/story/circle';
import { wheel } from '../home/story/wheel';

/** The ring of the seven modules, with their names around it. One stands in front, and others can be marked. A page shows only one. */
@Component({
  selector: 'app-live-ring',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="slot" data-form="ring">
      <ul>
        @for (item of modules; track item.slug) {
          <li [attr.data-part]="$index" [class.on]="$index === front()" [class.near]="partners().includes(item.slug)">
            {{ item.name }}
            @if (live()) {
              @switch (item.slug) {
                @case ('point-of-sale') { <b>{{ till.total() ? (till.total() | number) + ' to pay' : till.paid() ? (till.paid() | number) + ' paid' : 'Ready' }}</b> }
                @case ('inventory') { <b>{{ till.shown().name }}, {{ till.shownStock() }} left</b> }
                @case ('e-commerce') { <b>{{ till.shownStock() ? till.shownStock() + ' available' : 'Sold out' }}</b> }
                @case ('production') { <b>Planner sees {{ till.shownStock() }}</b> }
              }
            }
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host { display: block; }
    /* Without the picture the names are a plain list. With it, each stands at its part of the ring. */
    ul { position: absolute; inset: 0; display: flex; flex-wrap: wrap; place-content: center; gap: 0.6rem; list-style: none; }
    li { padding: 0.4rem 0.8rem 0.45rem; border: 1.5px solid #b9caf5; border-radius: 4px 0.9rem 4px 0.9rem; background: #fff; color: #0b1534; font-size: 0.95rem; font-weight: 620; line-height: 1.3; white-space: nowrap; transition: background 0.4s, border-color 0.4s, color 0.4s; }
    b { display: block; color: #46527a; font-size: 0.88rem; font-weight: 520; }
    .near { border-color: #2459eb; color: #1a49cf; }
    .on { border-color: #2459eb; background: #2459eb; color: #fff; }
    .on b { color: #fff; }
    :host-context(.gl) ul { display: block; }
    :host-context(.gl) li { position: absolute; left: 0; top: 0; }
    @media (min-width: 900px) and (max-width: 1280px) { li { padding: 0.3rem 0.55rem; font-size: 0.84rem; } b { font-size: 0.78rem; } }
    @media (max-width: 899px) {
      :host-context(.gl) li { visibility: hidden; opacity: 0; transition: opacity 0.4s, visibility 0.4s; }
      :host-context(.gl) .on { visibility: visible; opacity: 1; }
    }
  `,
})
export class LiveRing {
  /** The module in front, by its place in the list of modules. */
  readonly front = input(0);
  readonly partners = input<readonly string[]>([]);
  /** The names show the numbers of the example till. */
  readonly live = input(false, { transform: booleanAttribute });
  protected readonly modules = MODULES;
  protected readonly till = inject(TillStore);

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    effect(() => {
      wheel.part = this.front();
      if (browser) dispatchEvent(new Event(CIRCLE_CHANGED));
    });
  }
}
