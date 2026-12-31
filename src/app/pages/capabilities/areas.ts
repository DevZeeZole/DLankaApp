import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { SERVICE_AREAS } from '../../content/catalog';
import { IndexLinks } from '../../shared/index-links';

/** The four areas of work, one at a time. Pointing at a service turns the blades into its object. */
@Component({
  selector: 'app-areas',
  imports: [IndexLinks],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap two" id="areas">
      <div class="words">
        <h2>Four areas of work</h2>
        <div class="chips" role="group" aria-label="Areas">@for (area of areas; track area.name) { <button type="button" [attr.aria-pressed]="$index === at()" (click)="open($index)">{{ area.name }}</button> }</div>
        <div class="all">
          @for (area of areas; track area.name) {
            <article [class.on]="$index === at()">
              <h3 class="visually-hidden">{{ area.name }}</h3>
              <p class="lead">{{ area.text }}</p>
              <app-index-links [items]="area.items" base="/services" (point)="service.set($event)" />
            </article>
          }
        </div>
      </div>
      <div class="slot" [attr.data-form]="form()"></div>
    </section>
  `,
  styles: `
    :host { display: block; }
    /* All four lie in one place, so the page keeps its height. */
    .all { display: grid; width: 100%; }
    article { grid-area: 1 / 1; display: grid; gap: 1.2rem; align-content: start; visibility: hidden; opacity: 0; translate: 0 1rem; transition: opacity 0.35s, translate 0.6s var(--ease), visibility 0.35s; }
    .on { visibility: visible; opacity: 1; translate: 0; }
    @media (max-width: 899px) { .slot { order: -1; } }
    @media (scripting: none) { article { grid-area: auto; visibility: visible; opacity: 1; translate: 0; margin-bottom: 2rem; } h3.visually-hidden { position: static; width: auto; height: auto; clip-path: none; } }
  `,
})
export class Areas {
  protected readonly areas = SERVICE_AREAS;
  protected readonly at = signal(0);
  protected readonly service = signal(0);
  protected readonly form = computed(() => this.areas[this.at()].items[this.service()].slug);

  protected open(area: number): void {
    this.service.set(0);
    this.at.set(area);
  }
}
