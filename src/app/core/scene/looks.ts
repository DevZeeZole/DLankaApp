import { ModuleSlug, ServiceSlug, SolutionSlug } from '../../content/catalog';

/** Every shape the 360 blades can take. The shapes themselves are in formations.ts. */
export type FormName =
  | 'ring' | 'wave' | 'eco'
  | 'receipt' | 'crates' | 'store' | 'gears' | 'chart' | 'calendar' | 'cheques'
  | 'aisle' | 'line' | 'route' | 'wall'
  | 'custom' | 'links' | 'phone' | 'cloud' | 'shield' | 'frames'
  | 'stars' | 'lines' | 'stairs' | 'fallen' | 'fan' | 'skyline';

/** Sky at the top and at the horizon. A day sky gets dark text. */
export interface Look { top: string; horizon: string; day?: true }

export const LOOKS: Record<FormName, Look> = {
  ring: { top: '#0a3459', horizon: '#8cc8e6' },
  wave: { top: '#0e436d', horizon: '#6db5da' },
  eco: { top: '#c4e4f4', horizon: '#f4fbff', day: true },
  receipt: { top: '#0b385f', horizon: '#6fb6da' },
  crates: { top: '#0c3f68', horizon: '#7cc0e0' },
  store: { top: '#07233e', horizon: '#1f6596' },
  gears: { top: '#123b5c', horizon: '#3f7ea6' },
  chart: { top: '#0b365c', horizon: '#5fb0d8' },
  calendar: { top: '#103f66', horizon: '#78b9d8' },
  cheques: { top: '#0b385f', horizon: '#6fb6da' },
  aisle: { top: '#0f4a78', horizon: '#5fb0d8' },
  line: { top: '#123b5c', horizon: '#3f7ea6' },
  route: { top: '#154c78', horizon: '#6fb8da' },
  wall: { top: '#07233e', horizon: '#1f6596' },
  custom: { top: '#d6ecf7', horizon: '#f8fcff', day: true },
  links: { top: '#d6ecf7', horizon: '#f8fcff', day: true },
  phone: { top: '#0b385f', horizon: '#6fb6da' },
  cloud: { top: '#0a2f50', horizon: '#4c96bd' },
  shield: { top: '#103f66', horizon: '#78b9d8' },
  frames: { top: '#d6ecf7', horizon: '#f8fcff', day: true },
  stars: { top: '#0b365c', horizon: '#5aa9d0' },
  lines: { top: '#0d3d66', horizon: '#5aa9d0' },
  stairs: { top: '#0b385f', horizon: '#6fb6da' },
  fallen: { top: '#0a2f50', horizon: '#4c96bd' },
  fan: { top: '#061f38', horizon: '#2f86bd' },
  skyline: { top: '#04182c', horizon: '#134a75' },
};

/** The seven modules in their order around the ring: a sale travels from the first to the fourth. */
export const RING: readonly ModuleSlug[] = ['point-of-sale', 'inventory', 'e-commerce', 'production', 'sales', 'payroll', 'accounts'];

export const MODULE_FORM: Record<ModuleSlug, FormName> = {
  'point-of-sale': 'receipt', inventory: 'crates', 'e-commerce': 'store', production: 'gears', sales: 'chart', payroll: 'calendar', accounts: 'cheques',
};
export const SOLUTION_FORM: Record<SolutionSlug, FormName> = {
  retail: 'aisle', manufacturing: 'line', distribution: 'route', 'online-stores': 'wall',
};
export const SERVICE_FORM: Record<ServiceSlug, FormName> = {
  'business-systems': 'ring', 'custom-software': 'custom', 'websites-and-stores': 'store', 'mobile-apps': 'phone', 'ui-ux-design': 'frames',
  'integrations-and-automation': 'links', 'ai-and-data': 'chart', 'cloud-and-security': 'cloud', 'support-and-care': 'shield',
  'saas-products': 'calendar', 'digital-marketing': 'stairs', 'brand-identity': 'stars', 'creative-campaigns': 'fan', 'technology-consulting': 'route',
};
