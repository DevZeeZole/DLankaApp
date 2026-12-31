import { Directive, ElementRef, OnDestroy, afterNextRender, computed, inject, input } from '@angular/core';
import { FormName, LOOKS } from './looks';
import { Scene, Stage } from './scene';

/**
 * Marks a section that shows the blades. The section itself is clear; the picture is behind the page.
 * Without WebGL or scripts it has a sky of its own, so its text stays readable.
 */
@Directive({
  selector: '[appStage]',
  host: { class: 'stage', '[style.--sky-top]': 'look().top', '[style.--sky-horizon]': 'look().horizon' },
})
export class StageDirective implements Stage, OnDestroy {
  readonly appStage = input.required<FormName>();

  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly look = computed(() => LOOKS[this.appStage()]);
  private readonly scene = inject(Scene);

  constructor() {
    afterNextRender(() => this.scene.add(this));
  }

  form(): FormName { return this.appStage(); }
  ngOnDestroy(): void { this.scene.remove(this); }
}
