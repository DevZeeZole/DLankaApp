import { TestBed } from '@angular/core/testing';
import { SITE_ORIGIN, parseOrigin } from '../config/site.config';
import { SeoService } from './seo.service';

const canonical = () => document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
const robots = () => document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content;

function seo(origin: string): SeoService {
  TestBed.configureTestingModule({ providers: [{ provide: SITE_ORIGIN, useValue: origin }] });
  return TestBed.inject(SeoService);
}

describe('SeoService', () => {
  it('writes one canonical link and allows indexing when the site has an address', () => {
    const service = seo('https://site.test');
    service.apply({ title: 'A', description: 'a', path: '/a' });
    service.apply({ title: 'B', description: 'b', path: '/b' });
    expect(document.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(canonical()?.href).toBe('https://site.test/b');
    expect(robots()).toBe('index, follow');
  });

  it('keeps pages out of search when there is no address or no path', () => {
    seo('').apply({ title: 'A', description: 'a', path: '/a' });
    expect(canonical()).toBeNull();
    expect(robots()).toBe('noindex');
    TestBed.resetTestingModule();
    seo('https://site.test').apply({ title: 'Missing', description: 'm' });
    expect(robots()).toBe('noindex');
  });

  it('escapes structured data', () => {
    seo('').apply({ title: 'A', description: 'a', jsonLd: { name: '</script><b>' } });
    expect(document.head.querySelector('script[type="application/ld+json"]')?.textContent).not.toContain('<');
  });

  it('accepts only http(s) origins', () => {
    expect(parseOrigin('https://site.test/path')).toBe('https://site.test');
    expect(parseOrigin('site.test')).toBe('');
    expect(parseOrigin(undefined)).toBe('');
  });
});
