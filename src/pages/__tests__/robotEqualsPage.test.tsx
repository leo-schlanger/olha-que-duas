import type { ComponentType } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ROUTE_TEXT } from "@/lib/routeText";
import { ROUTE_META } from "@/lib/routeMeta";

// Needs Worker, which jsdom lacks (/kids).
vi.mock("icecast-metadata-player", () => ({ default: class { stop = async () => undefined; detachAudioElement = async () => undefined; } }));

// Search engines get only what the visitor sees (qa 25/12/2026). The real page and the real
// middleware read the same fake database; every text and link of the robot must be on the page.
const DB = "https://db.test";
const SITE = "https://www.olhaqueduas.com";
const GOOGLE = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const shell = readFileSync(resolve(__dirname, "../../../index.html"), "utf8");
const stamp = "2026-12-01T10:00:00Z";

const program = (n: number, extra = {}) => ({
  id: `p${n}`, slug: `programa-${n}`, title: `Programa ${n}`, author: `Autora ${n}`, tagline: `Frase ${n}`, description: `Descrição ${n}`,
  long_description: `Texto longo ${n}.\n\nSegundo parágrafo ${n}.`, event_id: null as string | null, sort_order: n, is_published: true,
  created_at: stamp, updated_at: stamp, ...extra,
});
// 1-7 with pieces, 8 only on the radio, 9 with nothing.
const programs = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => program(n, n === 8 ? { event_id: "e8", tagline: "" } : {}));
const refOf = (n: number) => ({ slug: `programa-${n}`, title: `Programa ${n}`, author: `Autora ${n}`, is_published: true });
const posts = Array.from({ length: 21 }, (_, i) => {
  const n = (i % 7) + 1;
  return {
    id: `v${i}`, slug: `peca-${i}`, title: `Peça ${i}`, excerpt: `Resumo ${i}`, content: `<p>Corpo ${i}</p>`, program_id: `p${n}`, is_published: true,
    published_at: new Date(Date.UTC(2026, 10, 25 - i)).toISOString(), created_at: stamp, updated_at: stamp, exclusive_programs: refOf(n), program: refOf(n),
  };
});
const tables: Record<string, Record<string, unknown>[]> = {
  exclusive_programs: programs,
  vinagre_posts: posts,
  events: [{ id: "e8", is_active: true, schedule: [{ day_of_week: 1, time: "10:00", is_active: true }], schedule_dates: [] }],
  gallery_albums: [1, 2, 3].map((n) => ({
    id: n, slug: `album-${n}`, title: `Álbum ${n}`, location: n === 2 ? null : `Local ${n}`, description: n === 3 ? null : `Descrição do álbum ${n}`,
    event_date: `2026-0${7 - n}-04`, photo_count: 4 * n, is_published: true,
  })),
  gallery_videos: [{ id: 1, album_id: 1, title: "Vídeo um", youtube_url: "https://youtu.be/dQw4w9WgXcQ", display_order: 1 }],
  blog_posts: Array.from({ length: 30 }, (_, i) => ({ id: i, slug: `noticia-${i}`, title: `Notícia ${i}`, summary: `Sumário ${i}`, category: "geral", is_published: true, published_at: stamp })),
};

/** Minimal PostgREST: equality filters, limit/offset and the exact count of HEAD. */
function rest(url: URL, method: string) {
  let rows = tables[url.pathname.split("/").pop() ?? ""] ?? [];
  for (const [key, value] of url.searchParams) {
    if (!value.startsWith("eq.")) continue;
    const at = (row: Record<string, unknown>) => key.split(".").reduce<unknown>((v, k) => (v as Record<string, unknown>)?.[k], row);
    rows = rows.filter((row) => String(at(row)) === value.slice(3));
  }
  const total = rows.length;
  const from = Number(url.searchParams.get("offset") ?? 0);
  rows = rows.slice(from, from + Number(url.searchParams.get("limit") ?? 1000));
  return new Response(method === "HEAD" ? null : JSON.stringify(rows), {
    headers: { "content-type": "application/json", "content-range": `0-${Math.max(rows.length - 1, 0)}/${total}` },
  });
}

const PAGES: Record<string, () => Promise<{ default: ComponentType }>> = {
  "/": () => import("../Index"),
  "/programas": () => import("../Exclusivo"),
  "/noticias": () => import("../Blog"),
  "/galeria": () => import("../Gallery"),
  "/servicos": () => import("../Servicos"),
  "/kids": () => import("../Kids"),
  "/kids/historias": () => import("../KidsStories"),
  "/kids/jogos": () => import("../KidsGames"),
  "/kids/jogos/quiz": () => import("../KidsQuiz"),
  "/kids/jogos/memoria": () => import("../KidsMemory"),
  "/kids/jogos/pacman": () => import("../KidsPacman"),
  "/kids/jogos/snake": () => import("../KidsSnake"),
  "/rockinrio": () => import("../RockInRio"),
  "/auditoria-gratuita": () => import("../Auditoria"),
  "/faq": () => import("../FAQ"),
  "/newsletter": () => import("../Newsletter"),
  "/privacidade": () => import("../PrivacyPolicy"),
  "/termos": () => import("../TermsOfService"),
};
const programPage = () => import("../ExclusivoPrograma");
const albumPage = () => import("../GalleryAlbum");

beforeAll(() => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  window.scrollTo = () => undefined;
  // Only the methods the games call while drawing; the text is outside the canvas.
  HTMLCanvasElement.prototype.getContext = vi.fn(
    () => new Proxy({}, { get: () => () => ({ addColorStop: () => undefined }), set: () => true }),
  ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});
beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", DB);
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "anon");
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input), SITE);
    if (url.pathname.includes("/rest/v1/")) return rest(url, init?.method ?? "GET");
    return url.href === `${SITE}/` ? new Response(shell) : new Response("{}");
  }));
});
afterEach(() => cleanup());

const norm = (s: string | null | undefined) => (s ?? "").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const hrefs = (el: ParentNode) => [...el.querySelectorAll("a[href]")].map((a) => new URL(a.getAttribute("href")!, SITE).href.split("#")[0].replace(/\/$/, ""));

async function robot(path: string) {
  const { default: middleware } = await import("../../../middleware");
  const res = await middleware(new Request(SITE + path, { headers: { "user-agent": GOOGLE } }));
  expect(res?.status).toBe(200);
  return new DOMParser().parseFromString(await res!.text(), "text/html").querySelector("#root")!;
}

async function page(path: string, load: () => Promise<{ default: ComponentType }>, route = path) {
  const Page = (await load()).default;
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={<Page />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  ).container;
}

/** Same h1, and every text and internal link of the robot is on the page. */
async function expectRobotEqualsPage(path: string, load: () => Promise<{ default: ComponentType }>, route = path) {
  const bot = await robot(path);
  const site = await page(path, load, route);
  await waitFor(() => {
    expect(norm(site.querySelector("h1")?.textContent)).toBe(norm(bot.querySelector("h1")!.textContent));
    const text = norm(site.textContent);
    const missing = [...bot.querySelectorAll("h1,h2,h3,p,a,li:not(:has(p))")].map((el) => el.textContent!).filter((t) => !text.includes(norm(t)));
    expect(missing).toEqual([]);
    const links = new Set(hrefs(site));
    expect(hrefs(bot).filter((l) => l.startsWith(SITE) && !links.has(l))).toEqual([]);
  }, { timeout: 5000 });
  return { bot, site };
}

const under = (el: ParentNode, prefix: string) => new Set(hrefs(el).filter((l) => l.startsWith(SITE + prefix)));

describe("fixed routes", () => {
  it("every fixed route has its text and is compared here", () => {
    const all = ["/", ...Object.keys(ROUTE_META)].sort();
    expect(Object.keys(ROUTE_TEXT).sort()).toEqual(all);
    expect(Object.keys(PAGES).sort()).toEqual(all);
  });

  it.each(Object.keys(PAGES))("%s", async (path) => {
    await expectRobotEqualsPage(path, PAGES[path]);
  }, 20_000);

  it("/programas: the same pieces and programs, no more and no fewer", async () => {
    const { bot, site } = await expectRobotEqualsPage("/programas", PAGES["/programas"]);
    expect(under(bot, "/programas/")).toEqual(under(site, "/programas/"));
    expect(under(bot, "/programas/").size).toBe(7 + 8);
  });

  it("/noticias: the 12 of the first page", async () => {
    const { bot, site } = await expectRobotEqualsPage("/noticias", PAGES["/noticias"]);
    expect(under(bot, "/noticias/").size).toBe(12);
    expect(under(bot, "/noticias/")).toEqual(under(site, "/noticias/"));
  });

  it("home: the six featured programs and no pieces", async () => {
    const { bot, site } = await expectRobotEqualsPage("/", PAGES["/"]);
    expect(under(bot, "/programas/").size).toBe(6);
    expect(under(bot, "/programas/")).toEqual(under(site, "/programas/"));
  });

  it("/faq: every question and answer is in the raw HTML", async () => {
    const { bot, site } = await expectRobotEqualsPage("/faq", PAGES["/faq"]);
    const { faqData } = await import("@/lib/faqContent");
    const total = faqData.flatMap((c) => c.items).length;
    expect(bot.querySelectorAll("h3")).toHaveLength(total);
    expect(site.querySelectorAll("section button")).toHaveLength(total);
  });
});

describe("programs and albums", () => {
  it.each([1, 2, 3, 4, 5, 6, 7])("programa-%i has pieces: same list, no long text", async (n) => {
    const { bot, site } = await expectRobotEqualsPage(`/programas/programa-${n}`, programPage, "/programas/:programSlug");
    expect(bot.textContent).not.toContain("Texto longo");
    expect(site.textContent).not.toContain("Texto longo");
    expect(under(bot, `/programas/programa-${n}/`).size).toBe(3);
  });

  it("programa-8 is only on the radio: the page shows the long text and so does the robot", async () => {
    const { bot, site } = await expectRobotEqualsPage("/programas/programa-8", programPage, "/programas/:programSlug");
    for (const el of [bot, site]) expect(el.textContent).toContain("Segundo parágrafo 8.");
  });

  it.each([1, 2, 3])("album-%i", async (n) => {
    await expectRobotEqualsPage(`/galeria/album-${n}`, albumPage, "/galeria/:slug");
  });
});

it("radio program with the events query down: load error, never «não está disponível»", async () => {
  const good = fetch;
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) =>
    String(input instanceof Request ? input.url : input).includes("/rest/v1/events") ? new Response('{"message":"x"}', { status: 500 }) : good(input, init)));
  const site = await page("/programas/programa-8", programPage, "/programas/:programSlug");
  await waitFor(() => expect(site.textContent).toContain("Não foi possível carregar"));
  expect(site.textContent).not.toContain("não está disponível");
});
