import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Added } from '../../../content/story';
import { play } from './play';
import { Shelf } from './shelf';

/** What we add online, told as one evening of one customer. One moment is open at a time. */
@Component({
  selector: 'app-evening',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="way" role="group" aria-label="One customer’s evening">
      @for (item of items(); track item[0]) { <button type="button" [class.past]="$index <= shelf.moment()" [attr.aria-pressed]="$index === shelf.moment()" (click)="choose($index)">{{ item[3] }}</button> }
    </div>
    <div class="open">
      @for (item of items(); track item[0]) { <p [class.on]="$index === shelf.moment()"><a [routerLink]="'/' + item[2]">{{ item[0] }}</a> {{ item[1] }}</p> }
    </div>
  `,
  styles: `
    :host { display: grid; gap: 0.8rem; }
    .way { display: grid; grid-template-columns: repeat(5, 1fr); }
    button { position: relative; min-height: 2.75rem; padding: 1.3rem 0.5rem 0 0; border: 0; background: none; color: #ffffffb8; font: 500 0.95rem/1.2 var(--font); text-align: left; vertical-align: top; cursor: pointer; }
    button::before { content: ''; position: absolute; inset: 0.38rem 0 auto; height: 3px; background: #ffffff40; }
    button:last-child::before { right: auto; width: 0.8rem; }
    button::after { content: ''; position: absolute; left: 0; top: 0; width: 0.95rem; height: 0.95rem; border: 3px solid #7f93c9; border-radius: 50%; background: #17295a; transition: background 0.4s, border-color 0.4s, scale 0.4s; }
    .past::before { background: #7fa6ff; }
    .past::after { border-color: #a9c5ff; background: #a9c5ff; }
    [aria-pressed='true'] { color: #fff; font-weight: 640; }
    [aria-pressed='true']::before { background: #ffffff40; }
    [aria-pressed='true']::after { border-color: #fff; background: #2459eb; scale: 1.25; }
    .open { display: grid; }
    p { grid-area: 1 / 1; color: var(--ink-soft); line-height: 1.4; opacity: 0; visibility: hidden; translate: 0 0.5rem; transition: opacity 0.35s, translate 0.5s var(--ease), visibility 0.35s; }
    .on { opacity: 1; visibility: visible; translate: 0; }
    a { display: block; width: fit-content; color: #fff; font-size: 1.18rem; font-weight: 640; letter-spacing: -0.015em; text-decoration-color: #ffffff59; }
    a:hover { text-decoration-color: currentColor; }
    @media (max-width: 430px) { button { padding-right: 0.3rem; font-size: 0.86rem; } }
    @media (scripting: none) { .way { display: none; } .open { gap: 0.65rem; } p { grid-area: auto; opacity: 1; visibility: visible; translate: 0; } }
  `,
})
export class Evening {
  readonly items = input.required<readonly Added[]>();
  protected readonly shelf = inject(Shelf);
  private readonly stop = play(this.shelf.moment, () => this.items().length, 2800);

  protected choose(moment: number): void {
    this.stop();
    this.shelf.moment.set(moment);
  }
}
