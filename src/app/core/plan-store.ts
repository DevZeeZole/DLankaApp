import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { SERVICES, ServiceSlug } from '../content/catalog';
import { Visitor } from './visitor';
import { GOALS, GoalSlug, PROBLEMS } from '../content/home';

export const UNSURE = 'unsure';

/** The project brief a visitor puts together. Kept while they look around the site, and only in this browser tab until they send it. */
@Injectable({ providedIn: 'root' })
export class PlanStore {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly form = this.fb.group({
    goal: [''],
    problem: [''],
    services: this.fb.control<string[]>([]),
    now: [''],
    want: this.fb.control<string[]>([]),
    when: [''],
    contactName: ['', [Validators.required, Validators.maxLength(80), Validators.pattern(/\S/)]],
    company: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', Validators.maxLength(30)],
    businessType: ['', Validators.required],
    more: ['', Validators.maxLength(700)],
    website: [''],
  });
  readonly value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), { initialValue: this.form.getRawValue() });
  /** What just happened, said next to the brief. */
  readonly says = signal('');
  readonly sent = signal(false);
  /** The visitor has chosen services. Until then a service page may suggest its own. */
  private chosen = false;

  constructor() {
    const visitor = inject(Visitor);
    this.form.controls.company.valueChanges.subscribe((name) => visitor.business.set(name.trim()));
  }

  /** What the examples call the visitor's business. */
  readonly businessName = computed(() => this.value().company.trim() || 'Your business');

  /** The brief without the contact details. An empty answer is shown as open, except for the last three, which only appear when they are there. */
  readonly lines = computed((): (readonly [string, string])[] => {
    const plan = this.value(), problem = PROBLEMS.find((item) => item.id === plan.problem);
    const services = plan.services.map((slug) => SERVICES.find((item) => item.slug === slug)?.name ?? 'Not sure yet');
    return [
      ['Goal', GOALS.find((item) => item.slug === plan.goal)?.name ?? ''],
      ['What we need', services.join(', ')],
      ['Today we use', plan.now],
      ['What matters most', plan.want.join(', ')],
      ['When', plan.when],
      ['The problem', problem?.say ?? ''],
      ['First idea', problem?.build ?? ''],
      ['Also', plan.more.trim()],
    ];
  });
  readonly text = computed(() => 'PROJECT BRIEF\n' + this.lines().filter((line) => line[1]).map((line) => line.join(': ')).join('\n'));
  /** Part of the brief that is filled in, 0 to 1. */
  readonly filled = computed(() => {
    const plan = this.value();
    const parts = [plan.goal, plan.services.length, plan.now, plan.want.length, plan.when, plan.contactName.trim(), plan.company.trim(), plan.email.trim(), plan.businessType];
    return parts.filter(Boolean).length / parts.length;
  });

  /** Another goal: a problem that belongs to the old one leaves the brief, with its services. */
  setGoal(goal: GoalSlug | ''): void {
    const { problem, services } = this.form.controls;
    const old = PROBLEMS.find((item) => item.id === problem.value);
    this.form.controls.goal.setValue(goal);
    if (!old || old.goal === goal) return;
    problem.setValue('');
    services.setValue(services.value.filter((slug) => !old.services.some((other) => other === slug)));
  }
  choose(field: 'now' | 'when', answer: string): void {
    const control = this.form.controls[field];
    control.setValue(control.value === answer ? '' : answer);
  }
  toggle(field: 'services' | 'want', answer: string): void {
    const control = this.form.controls[field], had = control.value.includes(answer);
    if (field === 'services') this.chosen = true;
    control.setValue(had ? control.value.filter((other) => other !== answer) : [...control.value, answer]);
  }
  /** A new list instead of the old one. */
  setServices(services: readonly string[]): void {
    this.chosen = true;
    this.form.controls.services.setValue([...services]);
  }
  addProblem(id: string): void {
    const problem = PROBLEMS.find((item) => item.id === id)!;
    const services = problem.services.filter((slug) => SERVICES.some((item) => item.slug === slug));
    this.setGoal(problem.goal);
    this.form.controls.problem.setValue(id);
    this.add(services);
  }
  addService(slug: ServiceSlug): void { this.add([slug]); }
  /** The service whose page is open, as long as the visitor has not chosen anything. */
  suggest(slug: ServiceSlug): void {
    if (!this.chosen) this.form.controls.services.setValue([slug]);
  }

  private add(services: readonly string[]): void {
    const control = this.form.controls.services;
    control.setValue([...new Set([...(this.chosen ? control.value : []), ...services])]);
    this.chosen = true;
    this.sent.set(false);
    this.says.set('Added to your brief.');
  }
}

/** Brings the planner or the letter of this page to the screen and puts the keyboard there. False on a page without one. */
export function showPlanner(): boolean {
  const planner = document.getElementById('planner') ?? document.getElementById('start');
  planner?.scrollIntoView();
  planner?.focus({ preventScroll: true });
  return !!planner;
}
