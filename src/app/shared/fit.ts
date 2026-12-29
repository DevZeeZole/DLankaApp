import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SolutionSlug } from '../content/catalog';

/**
 * Points that help a visitor decide whether a page is about them. Each kind of business has its own arrangement:
 * price tags on a shelf, stations on a line, stops on a route, products in a shop window.
 */
@Component({
  selector: 'app-fit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ul [class]="kind()">@for (item of items(); track item) { <li><span>{{ item }}</span></li> }</ul>`,
  styles: `
    ul { display: grid; gap: 0.5rem; list-style: none; font-size: var(--fit-size, 1rem); line-height: 1.35; }
    .retail { display: flex; flex-wrap: wrap; gap: 0.7rem 0.6rem; padding-top: 0.75rem; border-top: 3px solid currentColor; }
    .retail li { position: relative; padding: 0.45rem 0.9rem 0.5rem 1.6rem; clip-path: polygon(0.7rem 0, 100% 0, 100% 100%, 0.7rem 100%, 0 50%); background: var(--ink); color: light-dark(#fff, #071c30); font-weight: 600; }
    .retail li::before { content: ''; position: absolute; left: 0.75rem; top: calc(50% - 0.2rem); width: 0.4rem; height: 0.4rem; border-radius: 50%; background: var(--live); }
    .manufacturing { gap: 0; }
    .manufacturing li { padding: 0.5rem 0 0.5rem 2.6rem; background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 6px) 0 50% / 1.7rem 0.7rem no-repeat; border-bottom: 1px solid color-mix(in srgb, currentColor 35%, transparent); }
    .manufacturing li:nth-child(2) { background-size: 1.7rem 1rem; }
    .manufacturing li:nth-child(3) { background-size: 1.7rem 1.35rem; }
    .manufacturing li:nth-child(4) { background-size: 1.7rem 1.8rem; background-image: repeating-linear-gradient(90deg, var(--live) 0 2px, transparent 2px 6px); }
    .distribution { gap: 0; }
    .distribution li { position: relative; padding: 0.4rem 0 0.4rem 1.9rem; }
    .distribution li::before { content: ''; position: absolute; left: 0.4rem; top: 0; bottom: 0; border-left: 2px dashed color-mix(in srgb, currentColor 60%, transparent); }
    .distribution li:first-child::before { top: 1rem; }
    .distribution li:last-child::before { bottom: calc(100% - 1rem); }
    .distribution li::after { content: ''; position: absolute; left: 0; top: 0.62rem; width: 0.9rem; height: 0.9rem; border-radius: 50%; background: var(--ink); }
    .distribution li:last-child::after { background: var(--live); }
    .online-stores { grid-template-columns: 1fr 1fr; }
    .online-stores li { display: grid; align-items: end; min-height: 4rem; padding: 0.7rem 0.8rem; border: 1px solid color-mix(in srgb, currentColor 55%, transparent); border-radius: 4px 1rem 4px 1rem; background: color-mix(in srgb, currentColor 9%, transparent); }
    @media (max-width: 30rem) { .retail { gap: 0.45rem; } ul { font-size: min(var(--fit-size, 0.95rem), 1.05rem); } .online-stores li { min-height: 4rem; } }
  `,
})
export class Fit {
  readonly kind = input.required<SolutionSlug>();
  readonly items = input.required<readonly string[]>();
}
