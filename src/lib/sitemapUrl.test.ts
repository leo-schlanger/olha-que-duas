import { describe, expect, it } from "vitest";
import { filterSitemapEntries, sitemapPagePath } from "../../api/sitemapUrl.mjs";

// Search Console (07/12/2026): the sitemap may only list the final canonical URL.
const KEEP = [
  "/",
  "/programas",
  "/programas/mente-aberta",
  "/programas/mente-aberta/uma-peca",
  "/galeria/rock-in-rio-lisboa-20260620",
  "/noticias",
  "/kids/jogos/quiz",
  "/sitemap-site.xml",
  "/sitemap-programas.xml",
  "/sitemap-google-news.xml",
  "https://www.olhaqueduas.com/",
  "https://www.olhaqueduas.com/servicos",
];

const DROP = [
  "http://www.olhaqueduas.com/programas",
  "http://olhaqueduas.com/",
  "https://olhaqueduas.com/programas",
  "https://olhaqueduas.com/",
  "https://www.olhaqueduas.com/programas/",
  "https://www.olhaqueduas.com/Programas",
  "https://www.olhaqueduas.com/programas?tipo=ler",
  "https://www.olhaqueduas.com/?assunto=dedicatorias",
  "https://www.olhaqueduas.com/programas#tipo=ler",
  "/exclusivo",
  "/exclusivo/",
  "/exclusivo/mente-aberta",
  "/Exclusivo/Mente-Aberta",
  "/loja",
  "/viagens/",
  "/VIAGENS",
  "/programas/",
  "/Programas",
  "/programas?tipo=ler",
  "/?assunto=dedicatorias",
  "/galeria/helena-isabel-20260707",
  "/galeria/senhor-televisao-carlos-cruz-20260920",
  "/Galeria/Helena-Isabel-20260707/",
  "/programas/olha-que-duas-e-eu",
  "/programas/olha-que-duas-e-eu/x",
  "https://example.com/programas",
];

describe("sitemap page URLs are the final canonical form", () => {
  it.each(KEEP)("keeps %s", (loc) => {
    const path = sitemapPagePath(loc);
    expect(path).toBeTruthy();
    expect(path).toBe(new URL(loc, "https://www.olhaqueduas.com").pathname);
  });

  it.each(DROP)("drops %s", (loc) => {
    expect(sitemapPagePath(loc)).toBeNull();
  });

  it("filters a mixed list and rewrites an absolute canonical to the path", () => {
    const out = filterSitemapEntries([
      { loc: "https://www.olhaqueduas.com/servicos" },
      { loc: "/exclusivo/mente-aberta" },
      { loc: "/galeria/helena-isabel-20260707" },
      { loc: "/programas/" },
      { loc: "http://www.olhaqueduas.com/kids" },
      { loc: "/kids" },
    ]);
    expect(out.map((e) => e.loc)).toEqual(["/servicos", "/kids"]);
  });
});
