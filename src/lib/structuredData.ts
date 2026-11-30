// Docusaurus builds structured-data URLs by joining siteConfig.url and the raw
// permalink, without applying trailingSlash, so JSON-LD can point at URLs that
// redirect or 404. This makes every page URL on this site match the
// trailingSlash setting. URLs whose last segment has a file extension (images,
// downloads) and URLs on other sites are left alone. The build fails if any
// slip through (src/plugins/structured-data-check.mjs).

export function normalizePageUrl(
  value: string,
  siteUrl: string,
  trailingSlash: boolean | undefined,
): string {
  if (typeof trailingSlash !== 'boolean') return value;
  if (value !== siteUrl && !value.startsWith(`${siteUrl}/`)) return value;
  const url = new URL(value);
  if (url.pathname === '/') return url.toString();
  const lastSegment = url.pathname.replace(/\/$/, '').split('/').pop() ?? '';
  if (lastSegment.includes('.')) return value;
  if (trailingSlash && !url.pathname.endsWith('/')) url.pathname += '/';
  if (!trailingSlash && url.pathname.endsWith('/')) {
    url.pathname = url.pathname.replace(/\/+$/, '');
  }
  return url.toString();
}

export function normalizeStructuredData<T>(
  data: T,
  siteUrl: string,
  trailingSlash: boolean | undefined,
): T {
  const visit = (value: unknown): unknown => {
    if (typeof value === 'string') return normalizePageUrl(value, siteUrl, trailingSlash);
    if (Array.isArray(value)) return value.map(visit);
    if (value !== null && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, visit(v)]));
    }
    return value;
  };
  return visit(data) as T;
}
