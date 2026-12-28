import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SITE, SITE_ORIGIN } from '../config/site.config';

export interface PageSeo {
  title: string;
  description: string;
  /** Path of the page, starting with "/". Leave out for pages that must not be indexed. */
  path?: string;
  jsonLd?: Record<string, unknown>;
  /** Default: website. */
  type?: 'website' | 'article';
  /** Picture for shared links. Full address. Default: public/share.png. */
  image?: { url: string; alt: string };
  /** Trail from the home page to this page. Also written as structured data. */
  crumbs?: readonly Crumb[];
}

export interface Crumb {
  name: string;
  path: string;
}

/** Sets every head tag of a page. Each page calls apply() once in its constructor. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly origin = inject(SITE_ORIGIN);

  apply(page: PageSeo): void {
    const url = this.origin && page.path ? this.origin + page.path : '';
    const image = page.image ?? (this.origin ? { url: `${this.origin}/share.png`, alt: SITE.company } : null);

    this.title.setTitle(page.title);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ name: 'robots', content: url ? 'index, follow' : 'noindex' });
    this.meta.updateTag({ property: 'og:type', content: page.type ?? 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE.company });
    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' });
    if (image) {
      this.meta.updateTag({ property: 'og:image', content: image.url });
      this.meta.updateTag({ property: 'og:image:alt', content: image.alt });
    } else {
      this.meta.removeTag("property='og:image'");
      this.meta.removeTag("property='og:image:alt'");
    }

    if (url) this.meta.updateTag({ property: 'og:url', content: url });
    else this.meta.removeTag("property='og:url'");

    this.replaceHeadElement('link[rel="canonical"]', url ? () => {
      const link = this.document.createElement('link');
      link.rel = 'canonical';
      link.href = url;
      return link;
    } : null);

    const graph = [page.jsonLd, this.breadcrumbs(page.crumbs)].filter((node) => !!node);
    const jsonLd = graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null;
    this.replaceHeadElement('script[type="application/ld+json"]', jsonLd ? () => {
      const script = this.document.createElement('script');
      script.type = 'application/ld+json';
      // "<" is escaped so content can never close the script element.
      script.textContent = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
      return script;
    } : null);
  }

  private breadcrumbs(crumbs: readonly Crumb[] | undefined): Record<string, unknown> | null {
    if (!crumbs || !this.origin) return null;
    return {
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: this.origin + crumb.path,
      })),
    };
  }

  private replaceHeadElement(selector: string, create: (() => HTMLElement) | null): void {
    this.document.head.querySelector(selector)?.remove();
    if (create) this.document.head.appendChild(create());
  }
}
