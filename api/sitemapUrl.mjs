/**
 * Final page path for a sitemap <loc>, or null when the address is not the
 * canonical URL (http, apex, /exclusivo, /loja, /viagens, trailing slash,
 * other case, query, hash, or a page that 301s elsewhere).
 * Search Console, 07/12/2026. Plain .mjs: a sibling .ts import crashes the
 * Vercel function (package.json "type": "module", same as 20/11/2026).
 */
const REDIRECTING_PAGES = new Set([
  '/galeria/senhor-televisao-carlos-cruz-20260920',
  '/galeria/helena-isabel-20260707',
]);

export function sitemapPagePath(loc) {
  const raw = loc.trim();
  let path = raw;
  if (/^https?:\/\//i.test(raw)) {
    let u;
    try {
      u = new URL(raw);
    } catch {
      return null;
    }
    if (u.protocol !== 'https:' || u.host !== 'www.olhaqueduas.com') return null;
    if (u.search || u.hash) return null;
    path = u.pathname;
  }
  if (!path.startsWith('/') || path.includes('?') || path.includes('#')) return null;
  if (path.length > 1 && path.endsWith('/')) return null;
  if (path !== path.toLowerCase()) return null;
  if (/^\/(exclusivo|loja|viagens)(\/|$)/.test(path)) return null;
  if (/^\/programas\/olha-que-duas-e-eu(\/|$)/.test(path)) return null;
  if (REDIRECTING_PAGES.has(path)) return null;
  if (path.includes('//') || /[\s\\]/.test(path)) return null;
  return path;
}

export function filterSitemapEntries(entries) {
  const out = [];
  for (const e of entries) {
    const loc = sitemapPagePath(e.loc);
    if (loc) out.push({ ...e, loc });
  }
  return out;
}
