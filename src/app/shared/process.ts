import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROCESS } from '../content/home';

/** The stages of a project: what we do, what the client receives, and what the client decides. */
@Component({
  selector: 'app-process',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap section">
      <div class="intro"><h2>Five stages. You decide at the end of each one.</h2><p class="lead">The same steps for a business system, a website, a brand or a campaign.</p></div>
      <ol>
        @for (stage of stages; track stage.name) {
          <li>
            <h3>{{ stage.name }}</h3>
            @if (!short()) { <p>{{ stage.we }}</p> }
            <dl><div><dt>You receive</dt><dd>{{ stage.get }}</dd></div>@if (!short()) { <div class="you"><dt>You decide</dt><dd>{{ stage.decide }}</dd></div> }</dl>
          </li>
        }
      </ol>
      @if (short()) { <p class="all"><a routerLink="/plan-a-project" fragment="stages">See every stage in detail</a></p> }
    </section>
  `,
  styles: `
    ol { display: grid; gap: 2rem; list-style: none; }
    li { position: relative; display: grid; gap: 0.7rem; align-content: start; padding-top: 1.2rem; border-top: 1px solid var(--line); }
    li::before { content: ''; position: absolute; inset: -2px 0 auto; height: 3px; background: var(--brand); transform-origin: left; }
    .all { margin-top: 1.6rem; font-weight: 620; }
    p, dt { color: var(--ink-soft); }
    dt { font-size: var(--text-sm); }
    dl { display: grid; gap: 0.7rem; align-content: start; }
    dd { font-weight: 600; line-height: 1.35; }
    .you { padding: 0.7rem 0.9rem; border-radius: 4px 1rem 4px 1rem; background: var(--tint); }
    @media (min-width: 40rem) and (max-width: 68.7rem) { li { grid-template-columns: 1fr 1.4fr 1.4fr; gap: 1.4rem; } }
    /* The rows of the five stages line up. */
    @media (min-width: 68.75rem) { ol { grid-template-columns: repeat(5, minmax(0, 1fr)); grid-template-rows: auto auto auto; gap: 0 1.6rem; } li { grid-row: span 3; grid-template-rows: subgrid; } }
    @media (prefers-reduced-motion: no-preference) {
      @supports (animation-timeline: view()) { li::before { animation: run linear both; animation-timeline: view(); animation-range: entry 40% cover 38%; } }
    }
    @keyframes run { from { transform: scaleX(0); } }
  `,
})
export class Process {
  /** Names and results only. The full version is on the page "Plan a project". */
  readonly short = input(false, { transform: booleanAttribute });
  protected readonly stages = PROCESS;
}
