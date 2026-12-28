import { InjectionToken, TransferState, inject, makeStateKey } from '@angular/core';

/** Names and copy used across the site. Change them here only. */
export const SITE = {
  company: 'Digital Lanka',
  product: 'Biz360',
  locale: 'en',
  description:
    'Digital Lanka builds business software, including Biz360: point of sale, inventory, sales, production, payroll and e-commerce in one ERP.',
} as const;

/** Shown in the contact band and footer. Empty values are hidden. */
export const CONTACT: { phone: string; email: string } = { phone: '', email: '' };

export const SITE_ORIGIN_KEY = makeStateKey<string>('site-origin');

/** https://example.com → https://example.com ; empty or invalid → '' */
export function parseOrigin(value: string | undefined): string {
  if (!value || !URL.canParse(value)) return '';
  const url = new URL(value);
  return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : '';
}

/**
 * Public origin, from the SITE_URL environment variable on the server (app.config.server.ts) and handed to the
 * browser through TransferState. Empty = no public address yet, so pages are marked noindex.
 */
export const SITE_ORIGIN = new InjectionToken<string>('SITE_ORIGIN', {
  providedIn: 'root',
  factory: () => inject(TransferState).get(SITE_ORIGIN_KEY, ''),
});
