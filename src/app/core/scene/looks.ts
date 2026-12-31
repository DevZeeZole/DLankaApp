/** The shapes the blades of the footer can take. The shapes themselves are in formations.ts. The pages have an engine of their own, in pages/home/story. */
export type FormName = 'skyline';

/** Sky at the top and at the horizon. */
export const LOOKS: Record<FormName, { top: string; horizon: string }> = { skyline: { top: '#0b1534', horizon: '#2a4f9f' } };
