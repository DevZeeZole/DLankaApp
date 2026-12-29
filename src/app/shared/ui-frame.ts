import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * The window around a drawn interface. Its styles also reach what is put inside, so that all examples look like one product.
 * Always light, like a screen photographed on a page.
 */
@Component({
  selector: 'app-ui',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <p class="ui-bar">@if (name()) { <b>{{ name() }}</b> } @else { <i></i><i></i><i></i> }<span>{{ note() }}</span></p>
    <ng-content />
  `,
  styleUrl: './ui-frame.scss',
})
export class UiFrame {
  /** Empty: a browser window. */
  readonly name = input('');
  readonly note = input.required<string>();
}
