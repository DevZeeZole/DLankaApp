import { InjectionToken, TransferState, inject, makeStateKey } from '@angular/core';

/** Names and copy used across the site. Change them here only. */
export const SITE = {
  company: 'Digital Lanka',
  product: 'Biz360',
  locale: 'en',
  description:
    'Digital Lanka is a technology and creative company: software and SaaS, digital marketing, branding, websites, mobile apps, automation and consulting.',
} as const;

/**
 * Fill these in once they are confirmed. Phone and email then appear in the footer and at the end of pages.
 * Until then an empty value is hidden there, and the contact page says that it is still to be added.
 * WhatsApp: the number with its country code, for example +94 77 123 4567.
 */
export const CONTACT: { phone: string; email: string; whatsapp: string; address: string; hours: string } = {
  phone: '',
  email: '',
  whatsapp: '',
  address: '',
  hours: '',
};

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
