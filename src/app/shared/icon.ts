import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Line icons on a 24 × 24 grid. Modules, solutions and services use their slug as the name. */
const ICONS = {
  'point-of-sale': 'M4 4h16v10H4zM8 14l-1.5 6h11L16 14M8 8h5M16 8h.01M10 17.5h4',
  inventory: 'M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9zM3.5 7.5L12 12l8.5-4.5M12 12v9M7.7 5.3l8.6 4.5',
  sales: 'M4 20V4M4 20h16M8 16l4-5 3 2.5L20 7M16 7h4v4',
  production: 'M3 20V10l5 3.5V10l5 3.5V4h4l1 16zM3 20h18M8 17h.01M12 17h.01',
  payroll: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6 1.2 0 2.300.3 3.200.7M14 14.500h7.500v5.500H14zM17.700 17.200h.01',
  'e-commerce': 'M3 4h2.500l2.300 11h10.400L20.500 7.500H6.300M9 20h.01M17 20h.01',
  retail: 'M4 10v10h16V10M3 10l2-6h14l2 6zM9.500 20v-6h5v6',
  manufacturing: 'M3 20V10l5 3.5V10l5 3.5V4h4l1 16zM3 20h18',
  distribution: 'M2.500 6h11v11h-11zM13.500 10h4.500l3.500 3.500V17h-8M7 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.500 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  'online-stores': 'M3 4.500h18v15H3zM3 9h18M6 6.800h.01M8.500 6.800h.01M9 12.500h6l-.7 4H9.700z',
  'custom-software': 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 4.500l-3 15',
  'web-and-mobile-apps': 'M3 4.500h14V8M3 4.500V16h9M7 20h5M15 8h6v12h-6zM18 17.500h.01',
  integrations: 'M9 3v5M15 3v5M6.500 8h11v3.500a5.500 5.500 0 0 1-11 0zM12 17v4',
  layers: 'M12 3l9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5',
  branches: 'M6 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM18 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM12 20.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM6 8.500c0 4 6 2.500 6 7M18 8.500c0 4-6 2.500-6 7',
  shield: 'M12 3l7.500 3v5.500c0 4.500-3 7.700-7.500 9.500-4.500-1.800-7.500-5-7.500-9.500V6zM8.500 12l2.500 2.500 4.500-5',
  roles: 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 20c.3-3.700 3.200-6 7-6s6.700 2.300 7 6',
  history: 'M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 7.500V12l3 2',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  arrow: 'M4 12h16M14 6l6 6-6 6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
} as const;

export type IconName = keyof typeof ICONS;

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="path()" /></svg>`,
  styles: `
    :host { display: inline-grid; flex: none; width: 1.5em; height: 1.5em; }
    svg { width: 100%; height: 100%; }
    path { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  protected readonly path = computed(() => ICONS[this.name()]);
}
