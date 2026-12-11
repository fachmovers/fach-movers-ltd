export function updatePageMeta(
  title: string,
  description: string,
  path: string,
  options?: {
    noindex?: boolean;
    jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  }
) {
  document.title = `${title} | Fach Movers & Logistics`;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.setAttribute('content', content);
    }
  };

  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', `${title} | Fach Movers & Logistics`);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', `${title} | Fach Movers & Logistics`);
  setMeta('meta[name="twitter:description"]', description);

  const baseOrigin =
    window.location.hostname === 'fachmovers.com' ||
    window.location.hostname === 'www.fachmovers.com'
      ? 'https://fachmovers.com'
      : window.location.origin;

  setMeta('meta[property="og:url"]', `${baseOrigin}${path}`);

  let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
  if (!robots) {
    robots = document.createElement('meta');
    robots.name = 'robots';
    document.head.appendChild(robots);
  }
  robots.content = options?.noindex ? 'noindex, nofollow' : 'index, follow';

  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${baseOrigin}${path}`;

  const existingScript = document.getElementById('dynamic-route-jsonld');
  if (options?.jsonLd) {
    const script = existingScript || document.createElement('script');
    script.id = 'dynamic-route-jsonld';
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': Array.isArray(options.jsonLd) ? options.jsonLd : [options.jsonLd],
    });
    if (!existingScript) {
      document.head.appendChild(script);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
}
