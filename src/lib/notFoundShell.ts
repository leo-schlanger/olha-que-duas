/**
 * dist/404.html (Search Console, 27/11/2026): vercel.json only rewrites the SPA routes, so any
 * other path gets this file with status 404 instead of a 200 soft 404. Same shell as index.html
 * (the SPA renders «Página não encontrada»), with noindex and no canonical.
 */
export function notFoundShell(html: string): string {
  const out = html
    .replace(/<title>[\s\S]*?<\/title>/, "<title>Página não encontrada | Olha que Duas</title>")
    .replace(/<meta name="(title|description)" content="[^"]*"\s*\/?>/g, (_m, name: string) =>
      `<meta name="${name}" content="${name === "title" ? "Página não encontrada | Olha que Duas" : "A página que procura não existe ou foi movida."}" />`)
    .replace(/<meta name="(robots|googlebot|bingbot)" content="[^"]*"\s*\/?>/g, '<meta name="$1" content="noindex, follow" />')
    .replace(/\s*<link rel="canonical"[^>]*>/, "");
  if (/rel="canonical"/.test(out) || (out.match(/content="noindex, follow"/g) ?? []).length < 2 || /content="index\b/.test(out) || !out.includes("<title>Página não encontrada | Olha que Duas</title>")) {
    throw new Error("404.html: robots/googlebot/canonical tags not found in index.html");
  }
  return out;
}
