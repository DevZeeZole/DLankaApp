import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Crumb } from '../core/seo/seo.service';

@Component({
  selector: 'app-breadcrumbs',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Breadcrumb">
      <ol>
        @for (crumb of trail(); track crumb.path) {
          <li>
            @if ($last) { <span aria-current="page">{{ crumb.name }}</span> }
            @else { <a [routerLink]="crumb.path">{{ crumb.name }}</a> }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    ol { display: flex; flex-wrap: wrap; list-style: none; color: var(--ink-soft); font-size: var(--text-sm); }
    li + li::before { content: '/'; margin-inline: 0.5rem; }
    a { color: inherit; }
  `,
})
export class Breadcrumbs {
  readonly trail = input.required<readonly Crumb[]>();
}
