import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PROCESS } from '../../content/home';
import { play } from './story/play';

/** How a project runs. One shop is built in five steps, and one stage is on the screen at a time. */
@Component({
  selector: 'app-stages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="part wrap build">
      <h2>Five stages. You decide at the end of each one.</h2>
      <div class="slot" [attr.data-form]="'stage' + (at() + 1)"></div>
      <div class="now">
        @for (stage of stages; track stage.name) {
          <article [class.on]="$index === at()">
            <h3>{{ stage.name }}</h3>
            <p>{{ stage.we }}</p>
            <dl>
              <div><dt>You receive</dt><dd>{{ stage.get }}</dd></div>
              <div class="you"><dt>You decide</dt><dd>{{ stage.decide }}</dd></div>
            </dl>
          </article>
        }
      </div>
      <ol class="way" [style.--at]="at() / (stages.length - 1)">
        @for (stage of stages; track stage.name) { <li><button type="button" [class.done]="$index < at()" [attr.aria-pressed]="$index === at()" (click)="show($index)"><span>{{ stage.name }}</span></button></li> }
      </ol>
    </section>
  `,
  styles: `
    :host { display: block; }
    .build { display: grid; grid-template: 'head head' auto 'pic now' 1fr 'way way' auto / 1.15fr 1fr; gap: 1.2rem clamp(2rem, 5vw, 6rem); align-items: center; }
    h2 { grid-area: head; max-width: 19ch; }
    .slot { grid-area: pic; height: min(64svh, 35rem); }

    /* All five lie in one place, so the page keeps its height. */
    .now { grid-area: now; display: grid; }
    article { grid-area: 1 / 1; visibility: hidden; opacity: 0; translate: 0 1.2rem; transition: opacity 0.35s, translate 0.6s var(--ease), visibility 0.35s; }
    .on { visibility: visible; opacity: 1; translate: 0; transition-delay: 0.15s; }
    article h3 { font-size: clamp(1.9rem, 1.4rem + 1.6vw, 3rem); font-stretch: 116%; letter-spacing: -0.04em; line-height: 1.05; }
    p { max-width: 32rem; margin-top: 0.7rem; color: var(--ink-soft); }
    dl { display: grid; gap: 1.3rem; margin-top: 1.5rem; }
    dt { color: var(--ink-soft); font-size: 0.95rem; }
    dd { font-weight: 620; line-height: 1.35; }
    .you { padding: 1.2rem 1.5rem 1.35rem; border-radius: 4px 2rem 4px 2rem; background: linear-gradient(160deg, #1c3fae, #0b1534); color: #fff; }
    .you dt { color: #c9d9ff; }
    .you dd { margin-top: 0.2rem; font-size: clamp(1.35rem, 1.1rem + 0.8vw, 1.9rem); font-weight: 680; font-stretch: 112%; letter-spacing: -0.03em; line-height: 1.12; text-wrap: balance; }

    /* The way through the project: five points on a line that fills up. */
    .way { --half: 10%; grid-area: way; position: relative; display: grid; grid-template-columns: repeat(5, 1fr); margin-top: 1rem; list-style: none; }
    .way::before, .way::after { content: ''; position: absolute; top: 1.35rem; left: var(--half); width: calc(100% - 2 * var(--half)); height: 4px; border-radius: 2px; background: #c9d9ff; }
    .way::after { background: var(--live); scale: var(--at) 1; transform-origin: left; transition: scale 0.7s var(--ease); }
    button { position: relative; z-index: 1; display: grid; justify-items: center; gap: 0.55rem; width: 100%; padding: 0.75rem 0.2rem; border: 0; background: none; color: var(--ink-soft); font: 600 1rem / 1.25 var(--font); cursor: pointer; }
    button::before { content: ''; width: 1.3rem; height: 1.3rem; border: 4px solid #a9c0ee; border-radius: 50%; background: #fff; transition: background 0.4s, border-color 0.4s, scale 0.5s var(--ease); }
    button:hover, [aria-pressed='true'] { color: var(--ink); }
    button:hover::before { border-color: var(--live); }
    .done::before, [aria-pressed='true']::before { border-color: var(--live); background: var(--live); }
    [aria-pressed='true']::before { scale: 1.35; box-shadow: inset 0 0 0 3px #fff; }

    @media (max-width: 899px) {
      .build { grid-template: 'head' 'pic' 'way' 'now' / minmax(0, 1fr); }
      .slot { height: 19rem; }
      .way { margin: 0 -0.6rem; }
    }
    @media (max-width: 599px) { button span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
    @media (scripting: none) { article { grid-area: auto; visibility: visible; opacity: 1; translate: 0; margin-bottom: 2.5rem; } .way { display: none; } }
  `,
})
export class Stages {
  protected readonly stages = PROCESS.map((stage) => ({ ...stage, we: `We ${stage.we[0].toLowerCase()}${stage.we.slice(1)}` }));
  protected readonly at = signal(0);
  private readonly stop = play(this.at, () => PROCESS.length, 4600);

  protected show(stage: number): void {
    this.stop();
    this.at.set(stage);
  }
}
