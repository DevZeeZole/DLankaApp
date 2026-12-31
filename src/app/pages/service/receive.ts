import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ServiceSlug } from '../../content/catalog';
import { Pair } from '../../content/home';
import { SITE } from '../../core/config/site.config';
import { play } from '../home/story/play';

/** What the client receives. With each of the five things one more part of the object is put in place. */
@Component({
  selector: 'app-receive',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap two">
      <div class="slot" [attr.data-form]="slug() + '-' + (at() + 1)"></div>
      <div class="words">
        <h2>What you receive</h2>
        <ol>@for (part of parts(); track part[0]) { <li><button type="button" [class.done]="$index < at()" [attr.aria-pressed]="$index === at()" (click)="show($index)"><b>{{ part[0] }}</b><span>{{ part[1] }}</span></button></li> }</ol>
        @if (slug() === 'business-systems') { <p><a routerLink="/biz360">See the modules of {{ product }}</a></p> }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    ol { width: 100%; border-bottom: 1px solid var(--line); list-style: none; }
    li { border-top: 1px solid var(--line); }
    button { position: relative; display: grid; gap: 0.15rem; width: 100%; padding: 1rem 0; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: padding 0.5s var(--ease); }
    button::before { content: ''; position: absolute; inset: -1px auto -1px 0; width: 4px; background: var(--live); scale: 1 0; transform-origin: top; transition: scale 0.5s var(--ease); }
    [aria-pressed='true'] { padding-left: 1.2rem; }
    [aria-pressed='true']::before { scale: 1; }
    b { font-size: 1.25rem; font-weight: 640; font-stretch: 106%; letter-spacing: -0.02em; line-height: 1.25; transition: color 0.4s; }
    .done b, [aria-pressed='true'] b { color: var(--brand); }
    span { color: var(--ink-soft); }
    @media (max-width: 899px) { .words h2 { order: -1; } }
  `,
})
export class Receive {
  readonly slug = input.required<ServiceSlug>();
  readonly parts = input.required<readonly Pair[]>();
  protected readonly product = SITE.product;
  protected readonly at = signal(0);
  private readonly stop = play(this.at, () => this.parts().length, 3400);

  protected show(part: number): void {
    this.stop();
    this.at.set(part);
  }
}
