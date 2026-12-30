import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The mark: a ring of seven parts, one for each module. One part can be lit. */
@Component({
  selector: 'app-ring-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      @for (i of parts; track i) { <circle cx="24" cy="24" r="17" pathLength="360" [attr.transform]="'rotate(' + ((i * 360) / 7 - 87) + ' 24 24)'" [class.on]="lit() === i" /> }
    </svg>
  `,
  styles: `
    :host { display: block; flex: none; width: 2.25rem; height: 2.25rem; }
    circle { fill: none; stroke: currentColor; stroke-width: 6; stroke-dasharray: 39 321; transition: stroke 0.4s, stroke-width 0.4s; }
    .on { stroke: var(--live); stroke-width: 9; }
  `,
})
export class RingMark {
  readonly lit = input(-1);
  protected readonly parts = [0, 1, 2, 3, 4, 5, 6];
}
