import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES } from '../../content/catalog';
import { SERVICE_CONTENT } from '../../content/services';
import { SERVICE_FORM } from '../../core/scene/looks';
import { StageDirective } from '../../core/scene/stage';

const NUMBERS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

/** All services. Pointing at one shows what a client gets from it, and gives the blades its shape. */
@Component({
  selector: 'app-service-index',
  imports: [RouterLink, StageDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let item = service();
    <section class="chapter" [appStage]="form()" stageName="Services" stageLayout="ends">
      <div class="wrap">
        <h2>{{ count }} things we do, and what you get from each</h2>
        <div class="cols">
          <ul>
            @for (one of services; track one.slug) {
              <li><a [routerLink]="'/services/' + one.slug" [class.on]="at() === $index" (pointerenter)="at.set($index)" (focus)="at.set($index)"><strong>{{ one.name }}</strong><span>{{ one.summary }}</span></a></li>
            }
          </ul>
          <!-- The links already lead to all of this. -->
          <div class="glass" aria-hidden="true">
            <h3>{{ item.name }}</h3>
            <p>You receive</p>
            <div class="checks">@for (part of content().receive; track part[0]) { <p>{{ part[0] }}</p> }</div>
            <a class="btn" tabindex="-1" [routerLink]="'/services/' + item.slug">Read the full page</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    h2 { max-width: 15ch; }
    .cols { display: grid; gap: 1.5rem 3rem; margin-top: 2rem; }
    ul { list-style: none; }
    li a { position: relative; display: grid; padding: 0.55rem 0; border-top: 1px solid var(--line); color: var(--ink); line-height: 1.3; text-decoration: none; }
    li a::before { content: ''; position: absolute; inset: -1px 0 auto; height: 3px; background: var(--live); transform: scaleX(0); transform-origin: left; transition: transform 0.5s var(--ease); }
    li a:hover::before, .on::before { transform: none !important; }
    strong { font-size: clamp(1.15rem, 1rem + 0.55vw, 1.5rem); font-weight: 560; font-stretch: 92%; letter-spacing: -0.015em; transition: font-stretch 0.45s var(--ease); }
    .on strong { font-stretch: 116%; }
    span { color: var(--ink-soft); font-size: 0.95rem; }
    .glass { display: none; }
    @media (min-width: 56.26rem) {
      .cols { grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); }
      .glass { position: sticky; bottom: 1.5rem; display: grid; gap: 0.9rem; align-self: end; justify-self: end; justify-items: start; width: min(100%, 22rem); }
    }
    /* The picture stands between the heading and the list. */
    @media (max-width: 56.25rem) { .cols { margin-top: 34svh; } ul { padding: 0.4rem 1.1rem 1rem; border-radius: 4px 2rem 4px 2rem; background: light-dark(#ffffffe6, #08294ae0); } li:first-child a { border-top: 0; } }
  `,
})
export class ServiceIndex {
  protected readonly services = SERVICES;
  protected readonly count = NUMBERS[SERVICES.length];
  protected readonly at = signal(0);
  protected readonly service = computed(() => SERVICES[this.at()]);
  protected readonly content = computed(() => SERVICE_CONTENT[this.service().slug]);
  protected readonly form = computed(() => SERVICE_FORM[this.service().slug]);
}
