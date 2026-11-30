// Fails the build if any JSON-LD block in the generated HTML has a page URL on
// this site whose trailing slash does not match the trailingSlash setting.
// Guards against a new or upgraded theme component reintroducing the problem.
import fs from 'node:fs';
import path from 'node:path';

const JSON_LD = /<script[^>]*type="?application\/ld\+json"?[^>]*>([\s\S]*?)<\/script>/g;

function* htmlFiles(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith('.html')) yield full;
  }
}

function* strings(value) {
  if (typeof value === 'string') yield value;
  else if (Array.isArray(value)) for (const item of value) yield* strings(item);
  else if (value !== null && typeof value === 'object') {
    for (const item of Object.values(value)) yield* strings(item);
  }
}

// Same rule as normalizePageUrl in src/lib/structuredData.ts.
function isMismatched(value, siteUrl, trailingSlash) {
  if (value !== siteUrl && !value.startsWith(`${siteUrl}/`)) return false;
  const {pathname} = new URL(value);
  if (pathname === '/') return false;
  const lastSegment = pathname.replace(/\/$/, '').split('/').pop() ?? '';
  if (lastSegment.includes('.')) return false;
  return pathname.endsWith('/') !== trailingSlash;
}

export default function structuredDataCheck() {
  return {
    name: 'structured-data-check',
    async postBuild({outDir, siteConfig}) {
      const {url, trailingSlash} = siteConfig;
      if (typeof trailingSlash !== 'boolean') return;
      const violations = [];
      for (const file of htmlFiles(outDir)) {
        const html = fs.readFileSync(file, 'utf8');
        for (const [, body] of html.matchAll(JSON_LD)) {
          for (const value of strings(JSON.parse(body))) {
            if (isMismatched(value, url, trailingSlash)) {
              violations.push(`${path.relative(outDir, file)}: ${value}`);
            }
          }
        }
      }
      if (violations.length > 0) {
        throw new Error(
          `Structured data has ${violations.length} page URL(s) that do not match trailingSlash: ${trailingSlash}:\n  ${violations.slice(0, 20).join('\n  ')}`,
        );
      }
    },
  };
}
