import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { getBlogPostMetaConfig, useMetaTags } from "./useMetaTags";

// Aggregated news: noindex, follow in the SPA too (Leo, 21/11/2026).
describe("news pages in the SPA", () => {
  it("set robots and googlebot to noindex, follow and reset on leave", () => {
    const config = getBlogPostMetaConfig({ title: "Notícia", slug: "uma-noticia", summary: "Resumo" });
    expect(config.noindex).toBe("follow");
    const { unmount } = renderHook(() => useMetaTags(config));
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow");
    expect(document.querySelector('meta[name="googlebot"]')?.getAttribute("content")).toBe("noindex, follow");
    unmount();
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toMatch(/^index, follow/);
    expect(document.querySelector('meta[name="googlebot"]')?.getAttribute("content")).toMatch(/^index, follow/);
  });
});

// Not-found pages (noindex: true): no canonical; back to the home canonical on leave (27/11/2026).
describe("not-found pages in the SPA", () => {
  it("remove the canonical and restore it on leave", () => {
    const { unmount } = renderHook(() => useMetaTags({ title: "Página não encontrada", url: "https://www.olhaqueduas.com/noticias/x", noindex: true }));
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, nofollow");
    unmount();
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toMatch(/^https:\/\/www\.olhaqueduas\.com/);
  });

  it("news (noindex, follow) keep their own canonical", () => {
    renderHook(() => useMetaTags({ title: "Notícia", url: "https://www.olhaqueduas.com/noticias/uma", noindex: "follow" }));
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://www.olhaqueduas.com/noticias/uma");
  });
});
