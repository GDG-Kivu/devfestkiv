import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { EventConfigService } from '../../features/event/services/event-config.service';

const FALLBACK_SITE_URL = 'https://www.devfestkivu.site';
const DEFAULT_IMAGE_PATH = '/assets/DevFest2026og.png';
const DEFAULT_DESCRIPTION =
  'Rejoignez le DevFest Kivu : conférences, ateliers, innovation, networking et technologies Google à Bukavu.';

function resolveSiteUrl(): string {
  // 1. Browser runtime (matches current deployment origin)
  if (typeof window !== 'undefined' && window.location?.origin?.startsWith('http')) {
    return window.location.origin.replace(/\/$/, '');
  }

  // 2. Build-time prerender / SSR (Vercel automatically provides these env vars)
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
    ?.env;

  const explicit = env?.['PUBLIC_SITE_URL']?.trim();
  if (explicit) {
    return explicit.replace(/\/$/, '');
  }
  if (env?.['VERCEL_ENV'] === 'preview' && env?.['VERCEL_URL']) {
    return `https://${env['VERCEL_URL']}`;
  }
  if (env?.['VERCEL_PROJECT_PRODUCTION_URL']) {
    return `https://${env['VERCEL_PROJECT_PRODUCTION_URL']}`;
  }
  if (env?.['VERCEL_URL']) {
    return `https://${env['VERCEL_URL']}`;
  }

  return FALLBACK_SITE_URL;
}

@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly eventConfig = inject(EventConfigService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const siteUrl = resolveSiteUrl();
    const brand = `DevFest Kivu ${this.eventConfig.year}`;
    const pageTitle = this.buildTitle(snapshot);
    const fullTitle = pageTitle
      ? `${pageTitle} | ${brand}`
      : `${brand} | L'événement tech incontournable`;

    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    const description: string = route.data['description'] ?? DEFAULT_DESCRIPTION;
    const noindex: boolean = route.data['noindex'] === true;

    const rawImage: string | undefined = route.data['image'];
    const imagePath = rawImage ?? DEFAULT_IMAGE_PATH;
    const image = imagePath.startsWith('http')
      ? imagePath
      : `${siteUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
    const imageAlt: string =
      route.data['imageAlt'] ?? `Affiche du DevFest Kivu ${this.eventConfig.year}`;

    const path = snapshot.url.split(/[?#]/)[0];
    const url = `${siteUrl}${path}`;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({
      name: 'robots',
      content: noindex ? 'noindex, nofollow' : 'index, follow',
    });

    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:image:secure_url', content: image });
    this.meta.updateTag({ property: 'og:image:type', content: 'image/png' });
    this.meta.updateTag({ property: 'og:image:alt', content: imageAlt });

    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.meta.updateTag({ name: 'twitter:url', content: url });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    this.meta.updateTag({ name: 'twitter:image:alt', content: imageAlt });

    this.setCanonical(url);
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}