import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NEEDS, RECEIVE, TODAY } from '../../content/story';
import { PlanStore } from '../../core/plan-store';
import { CIRCLE_CHANGED, circle } from './story/circle';

const ALL = NEEDS.flatMap((group) => group.services);

/** The end of the story turns into a question, and the circle of services answers it. The choice is the start of the brief. */
@Component({
  selector: 'app-needs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="sum wrap">
      <h2>One counter became five ways to earn, under one name: <span class="nm">{{ store.businessName() }}</span></h2>
      <p class="lead">We cannot promise you a number. We can build the business that is ready for it, one gap at a time.</p>
      <h3 id="today">Where are you today?</h3>
      <div class="chips" role="group" aria-labelledby="today">@for (item of today; track item.name) { <button type="button" [attr.aria-pressed]="stand() === $index" (click)="choose($index)">{{ item.name }}</button> }</div>
    </section>

    <section class="part wrap two" id="needs">
      <div class="words">
        <h2>Everything digital, full circle</h2>
        <p class="lead">{{ all.length }} services. Tap what you need, and each one fills its part of the circle.</p>
        <div class="pick">
          @for (group of groups; track group.name) {
            <div role="group" [attr.aria-label]="group.name">
              <h3 class="name">{{ group.name }}</h3>
              <div class="chips">@for (item of group.services; track item.slug) { <button type="button" [attr.aria-pressed]="chosen().includes(item.slug)" (click)="toggle(item.slug)">{{ item.name }}</button> }</div>
            </div>
          }
        </div>
        <div class="actions"><button class="btn" type="button" (click)="everything()">{{ full() ? 'Start again' : 'I need all of it' }}</button><a class="btn btn--quiet" href="/#start" (click)="go($event, 'start')">Send my list</a></div>
      </div>
      <div class="slot" data-form="circle"><p class="say" aria-live="polite"><b>{{ says()[0] }}</b><span>{{ says()[1] }}</span></p></div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .sum { padding-block: 1.5rem 3rem; text-align: center; }
    .sum h2 { max-width: 22ch; margin-inline: auto; }
    .sum .lead { max-width: 46ch; margin: 1.2rem auto 2.6rem; }
    .sum h3 { margin-bottom: 1rem; }
    .sum .chips { justify-content: center; max-width: 52rem; margin-inline: auto; }
    .nm { overflow-wrap: anywhere; }
    .pick { display: grid; gap: 1.05rem; width: 100%; }
    .pick h3 { margin-bottom: 0.45rem; font-size: 1.02rem; }
    /* On phones the circle stands between the question and the answers. */
    @media (max-width: 899px) { .part .words { display: contents; } .part .words > * { order: 1; } .part .words > h2, .part .words > .lead { order: -1; } }
  `,
})
export class Needs {
  protected readonly store = inject(PlanStore);
  protected readonly all = ALL;
  protected readonly groups = NEEDS;
  protected readonly today = TODAY;
  protected readonly stand = signal(-1);
  protected readonly chosen = computed(() => this.store.value().services);
  private readonly count = computed(() => ALL.filter((item) => this.chosen().includes(item.slug)).length);
  protected readonly full = computed(() => this.count() === ALL.length);
  /** The one just tapped. */
  private readonly last = signal('');
  protected readonly says = computed((): readonly [string, string] => {
    if (this.full()) return ['Full circle', 'Every digital need, in one place'];
    const item = ALL.find((service) => service.slug === this.last() && this.chosen().includes(service.slug));
    if (item) return [item.name, RECEIVE[item.slug]];
    return [this.count() ? `${this.count()} chosen` : 'What do you need?', 'Tap one to see what you receive'];
  });
  private readonly timers: number[] = [];

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    effect(() => {
      ALL.forEach((item, i) => { circle[i] = this.chosen().includes(item.slug); });
      if (browser) dispatchEvent(new Event(CIRCLE_CHANGED));
    });
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  protected toggle(slug: string): void {
    this.last.set(slug);
    this.store.toggle('services', slug);
  }

  protected choose(index: number): void {
    this.stand.set(index);
    this.last.set('');
    this.store.setServices(TODAY[index].next.filter((slug) => ALL.some((item) => item.slug === slug)));
    document.getElementById('needs')?.scrollIntoView();
  }

  /** The circle closes part by part. */
  protected everything(): void {
    this.last.set('');
    this.timers.splice(0).forEach(clearTimeout);
    if (this.full()) return this.store.setServices([]);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return this.store.setServices(ALL.map((item) => item.slug));
    ALL.filter((item) => !this.chosen().includes(item.slug)).forEach((item, i) => this.timers.push(window.setTimeout(() => {
      this.last.set(item.slug);
      if (!this.chosen().includes(item.slug)) this.store.toggle('services', item.slug);
    }, i * 90)));
  }

  protected go(event: Event, id: string): void {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView();
  }
}
