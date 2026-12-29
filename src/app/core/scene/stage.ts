import { Directive, ElementRef, OnDestroy, afterNextRender, computed, effect, inject, input } from '@angular/core';
import type { SceneState } from './formations';
import { FormName, LOOKS } from './looks';
import { Scene, Stage } from './scene';

/**
 * Marks a section that shows the blades. The section itself is clear; the picture is behind the page.
 * Without WebGL or scripts it has a sky of its own, so its text stays readable.
 * A first child with class "pin" stays on the screen while the visitor scrolls through the section.
 */
@Directive({
  selector: '[appStage]',
  host: { class: 'stage', '[class.day]': 'look().day', '[style.--sky-top]': 'look().top', '[style.--sky-horizon]': 'look().horizon' },
})
export class StageDirective implements Stage, OnDestroy {
  readonly appStage = input.required<FormName>();
  readonly stageName = input('');
  readonly stageLayout = input<SceneState['layout']>('side');
  readonly stageZoom = input(1);

  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly look = computed(() => LOOKS[this.appStage()]);
  private readonly scene = inject(Scene);

  constructor() {
    afterNextRender(() => this.scene.add(this));
    effect(() => { this.appStage(); this.scene.refresh(); });
  }

  form(): FormName { return this.appStage(); }
  name(): string { return this.stageName(); }
  layout(): SceneState['layout'] { return this.stageLayout(); }
  zoom(): number { return this.stageZoom(); }
  ngOnDestroy(): void { this.scene.remove(this); }
}
