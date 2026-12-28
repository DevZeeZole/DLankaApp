import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** How a project runs, in order. */
@Component({
  selector: 'app-project-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap section">
      <h2>How a project runs</h2>
      <ol>
        @for (step of steps(); track step.title) {
          <li><h3>{{ step.title }}</h3><p>{{ step.text }}</p></li>
        }
      </ol>
    </section>
  `,
  styles: `
    ol { display: grid; gap: var(--space-2); margin-top: var(--space-4); list-style: none; counter-reset: step; }
    li { display: grid; gap: 0.5rem; align-content: start; padding: var(--space-3); border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); counter-increment: step; }
    li::before { content: counter(step); margin-bottom: 0.75rem; color: var(--brand); font-size: 3.2rem; font-weight: 800; line-height: 1; letter-spacing: -0.05em; }
    p { color: var(--ink-soft); }
    @media (min-width: 40rem) { ol { grid-template-columns: 1fr 1fr; } }
    @media (min-width: 64rem) { ol { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  `,
})
export class ProjectSteps {
  readonly steps = input.required<readonly { title: string; text: string }[]>();
}
