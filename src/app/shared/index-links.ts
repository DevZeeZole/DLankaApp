import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogItem } from '../content/catalog';

/** Large links to a set of pages. Pointing at one tells the page, which changes the picture behind them. */
@Component({
  selector: 'app-index-links',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (item of items(); track item.slug; let i = $index) {
        <li><a [routerLink]="base() + '/' + item.slug" (pointerenter)="point.emit(i)" (focus)="point.emit(i)"><strong>{{ item.name }}</strong><span>{{ item.summary }}</span></a></li>
      }
    </ul>
  `,
  styles: `
    :host { display: block; width: 100%; }
    ul { list-style: none; }
    a { position: relative; display: block; padding: 0.75rem 0; border-top: 1px solid color-mix(in srgb, var(--ink) 35%, transparent); color: var(--ink); line-height: 1.35; text-decoration: none; }
    a::before { content: ''; position: absolute; inset: -1px 0 auto; height: 3px; background: var(--live); transform: scaleX(0); transform-origin: left; transition: transform 0.55s var(--ease); }
    a:hover::before, a:focus-visible::before { transform: none; }
    strong { display: block; font-size: clamp(1.3rem, 1.1rem + 0.8vw, 1.95rem); font-weight: 560; font-stretch: 92%; line-height: 1.2; letter-spacing: -0.02em; transition: font-stretch 0.45s var(--ease); }
    a:hover strong, a:focus-visible strong { font-stretch: 122%; }
    span { color: var(--ink-soft); font-size: 0.98rem; }
    /* A long list reaches the blades on a phone. */
    @media (max-width: 56.25rem) { ul { padding: 0.3rem 1.1rem 0.6rem; border-radius: 4px 2rem 4px 2rem; background: light-dark(#ffffffe6, #08294ae0); } li:first-child a { border-top: 0; } }
  `,
})
export class IndexLinks {
  readonly items = input.required<readonly CatalogItem[]>();
  readonly base = input.required<string>();
  readonly point = output<number>();
}
