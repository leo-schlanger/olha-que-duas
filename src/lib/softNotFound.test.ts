import { afterEach, describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import middleware from "../../middleware";
import { injectBody, pageBody } from "./crawlerBody";
import { ROUTE_META } from "./routeMeta";

// Soft 404 (Search Console, 24/12/2026): every kind of sitemap page must reach Google with text.
const root = resolve(__dirname, "../..");
const shell = readFileSync(resolve(root, "index.html"), "utf8");
const GOOGLE = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const TABLES: Record<string, unknown[]> = {
  exclusive_programs: [{ slug: "mente-aberta", title: "Mente Aberta", author: "Marluce", tagline: "Conversas", description: "Sobre a vida", long_description: "Texto longo", event_id: null }],
  vinagre_posts: [{ slug: "uma-peca", title: "Uma peça $&", excerpt: "Resumo", content: "<p>Texto</p>", exclusive_programs: { slug: "mente-aberta", title: "Mente Aberta", is_published: true } }],
  gallery_albums: [{ id: 1, slug: "um-album", title: "Um álbum", location: "Cascais", event_date: "2026-04-04", photo_count: 4, description: null }],
  gallery_videos: [{ title: "Vídeo", youtube_url: "https://youtu.be/abc" }],
  blog_posts: [{ slug: "uma-noticia", title: "Uma notícia" }],
};

afterEach(() => vi.unstubAllGlobals());

async function get(path: string, ua = GOOGLE, down = false) {
  vi.stubGlobal("fetch", vi.fn(async (input: string) => {
    const url = String(input);
    if (url === "https://www.olhaqueduas.com/") return new Response(shell);
    if (down) return new Response("", { status: 500 });
    const table = url.split("/rest/v1/")[1]?.split("?")[0] ?? "";
    return new Response(JSON.stringify(TABLES[table] ?? []));
  }));
  const res = await middleware(new Request(`https://www.olhaqueduas.com${path}`, { headers: { "user-agent": ua } }));
  return { res, text: res ? await res.text() : "" };
}

const rootHtml = (doc: string) => doc.match(/<div id="root">([\s\S]*?<\/main>)<\/div>/)?.[1] ?? "";

const PATHS = ["/", ...Object.keys(ROUTE_META), "/programas/mente-aberta", "/galeria/um-album"];

describe("search engines get the text of the page inside #root", () => {
  it.each(PATHS)("%s", async (path) => {
    const { res, text } = await get(path);
    expect(res?.status).toBe(200);
    expect(rootHtml(text)).toMatch(/<h1>[^<]+<\/h1>/);
    expect(rootHtml(text)).toContain("<p>");
  });

  it("lists link to the pages (and keep $ literal)", async () => {
    expect(rootHtml((await get("/programas/mente-aberta")).text)).toContain("/programas/mente-aberta/uma-peca\">Uma peça $&amp;</a>");
    expect(rootHtml((await get("/programas")).text)).toContain("/programas/mente-aberta\">Mente Aberta</a>");
    expect(rootHtml((await get("/galeria")).text)).toContain("/galeria/um-album\">Um álbum</a>");
    expect(rootHtml((await get("/noticias")).text)).toContain("/noticias/uma-noticia\">Uma notícia</a>");
    expect(rootHtml((await get("/galeria/um-album")).text)).toContain("4 fotos");
    expect(rootHtml((await get("/")).text)).toContain("/programas/mente-aberta/uma-peca");
  });

  it("database down: fixed pages and the home still have text", async () => {
    for (const path of ["/", "/servicos", "/noticias", "/galeria", "/programas"]) {
      expect(rootHtml((await get(path, GOOGLE, true)).text)).toContain("<h1>");
    }
  });

  it("people and social previews are untouched", async () => {
    for (const path of PATHS) {
      expect((await get(path, "Mozilla/5.0 Chrome/131")).res).toBeUndefined();
    }
    expect((await get("/", "facebookexternalhit/1.1")).res).toBeUndefined();
    expect((await get("/servicos", "facebookexternalhit/1.1")).text).not.toContain("<main>");
  });

  it("pageBody escapes and injectBody fills the empty root of index.html", () => {
    const body = pageBody({ h1: "<script>" });
    expect(body).not.toContain("<script>");
    expect(injectBody(shell, body)).toContain(`<div id="root">${body}</div>`);
  });
});

describe("static files and error states are not soft 404s", () => {
  const pages = readdirSync(resolve(root, "public"), { recursive: true }).map(String).filter((f) => f.endsWith(".html"));

  it.each(pages)("public/%s is noindex", (file) => {
    expect(readFileSync(resolve(root, "public", file), "utf8")).toMatch(/<meta name="robots" content="noindex/);
  });

  it.each(["GalleryAlbum", "BlogPost", "ExclusivoPost"])("%s does not say «not found» on a load error", (page) => {
    expect(readFileSync(resolve(root, `src/pages/${page}.tsx`), "utf8")).toContain("Não foi possível carregar");
  });
});
