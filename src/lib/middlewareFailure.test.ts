import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import middleware from "../../middleware";
import { ROUTE_META } from "./routeMeta";

// qa 25/12/2026: a database failure is never a 404, a noindex or a long wait for a search engine.
const shell = readFileSync(resolve(__dirname, "../../index.html"), "utf8");
const GOOGLE = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

const OK: Record<string, unknown[]> = {
  // Radio-only program: no pieces, kept by its event.
  exclusive_programs: [{ slug: "top-10", title: "Top 10", author: "Olha que Duas", tagline: "Contagem", description: "d", long_description: "Texto longo", event_id: "e1" }],
  vinagre_posts: [],
  events: [{ id: "e1", is_active: true, schedule: [{ day_of_week: 1, time: "10:00", is_active: true }], schedule_dates: [] }],
  gallery_albums: [{ id: 1, slug: "um-album", title: "Um álbum", event_date: "2026-04-04", photo_count: 4 }],
  gallery_videos: [],
  blog_posts: [{ slug: "uma-noticia", title: "Uma notícia" }],
};
const TABLES = Object.keys(OK);
const ok = (table: string) => new Response(JSON.stringify(OK[table] ?? []));

const FAILURES: Record<string, () => Response | Promise<Response>> = {
  "500 in JSON": () => new Response('{"message":"boom"}', { status: 500 }),
  "500 with a list": () => new Response("[]", { status: 500 }),
  "503 in HTML": () => new Response("<html>", { status: 503 }),
  "rejection": () => Promise.reject(new Error("network")),
  "200 that is not a list": () => new Response("null"),
};

const FIXED = ["/", ...Object.keys(ROUTE_META)];
const DETAIL = ["/programas/top-10", "/programas/top-10/uma-peca", "/galeria/um-album"];

afterEach(() => vi.unstubAllGlobals());

async function crawl(path: string, db: (table: string) => Response | Promise<Response>, ua = GOOGLE) {
  vi.stubGlobal("fetch", vi.fn(async (input: string) => {
    const url = String(input);
    return url.includes("/rest/v1/") ? db(url.split("/rest/v1/")[1].split("?")[0]) : new Response(shell);
  }));
  const started = Date.now();
  const res = await middleware(new Request(`https://www.olhaqueduas.com${path}`, { headers: { "user-agent": ua } }));
  return { res, text: res ? await res.text() : "", ms: Date.now() - started };
}

function expectIndexableText(path: string, { res, text }: { res?: Response; text: string }) {
  expect(res?.status).toBe(200);
  expect(text).not.toContain("noindex");
  expect(text).toMatch(/<div id="root"><main><h1>[^<]+<\/h1><p>/);
  expect(text).toContain(`<link rel="canonical" href="https://www.olhaqueduas.com${path}" />`);
}

describe.each(Object.entries(FAILURES))("every query fails: %s", (_, fail) => {
  it.each([...FIXED, ...DETAIL])("%s: 200, index, text", async (path) => {
    expectIndexableText(path, await crawl(path, fail));
  });
});

describe.each(TABLES)("only `%s` fails", (broken) => {
  it.each(Object.keys(FAILURES))("%s: no page of the family turns into a 404 or noindex", async (kind) => {
    const db = (table: string) => (table === broken ? FAILURES[kind]() : ok(table));
    for (const path of [...FIXED, "/programas/top-10", "/galeria/um-album"]) expectIndexableText(path, await crawl(path, db));
  });
});

it("only the pieces query fails: the long text is not sent (nobody knows if the page shows it)", async () => {
  const { text } = await crawl("/programas/top-10", (t) => (t === "vinagre_posts" ? FAILURES["500 in JSON"]() : ok(t)));
  expect(text).not.toContain("Texto longo");
  expect(text).toContain("Top 10");
});

it("news keep their own noindex, follow on a failure (Leo, 21/11/2026), with 200", async () => {
  const { res, text } = await crawl("/noticias/uma-noticia", FAILURES["500 in JSON"]);
  expect(res?.status).toBe(200);
  expect(text).toContain('<meta name="robots" content="noindex, follow" />');
});

describe("a valid empty answer is the only proof that an address does not exist", () => {
  const empty = () => new Response("[]");
  it.each([...DETAIL, "/noticias/uma-noticia"])("%s -> 404 noindex", async (path) => {
    const { res, text } = await crawl(path, empty);
    expect(res?.status).toBe(404);
    expect(text).toContain("noindex");
  });
  it("program without pieces whose event ended -> 404", async () => {
    const { res } = await crawl("/programas/top-10", (t) => (t === "events" ? empty() : ok(t)));
    expect(res?.status).toBe(404);
  });
  it.each(FIXED)("%s stays 200 with text", async (path) => {
    expectIndexableText(path, await crawl(path, empty));
  });
});

describe("hanging database (the fetch even ignores the abort signal)", () => {
  const hang = () => new Promise<Response>(() => undefined);

  it("one deadline for the whole request, for every route", async () => {
    // One stub for all: they run at the same time.
    const all = await Promise.all([...FIXED, ...DETAIL].map(async (path) => [path, await crawl(path, hang)] as const));
    for (const [path, page] of all) {
      expectIndexableText(path, page);
      expect(page.ms, path).toBeLessThan(3200);
    }
  }, 10_000);

  it("slow queries in a row share the deadline (programs answer late, then events hang)", async () => {
    const slow = async (table: string) => {
      if (table === "events") return hang();
      await new Promise((r) => setTimeout(r, 1500));
      return ok(table);
    };
    const page = await crawl("/programas/top-10", slow);
    expectIndexableText("/programas/top-10", page);
    expect(page.ms).toBeLessThan(3200);
  }, 10_000);

  it("social previews do not wait either", async () => {
    const page = await crawl("/galeria/um-album", hang, "facebookexternalhit/1.1");
    expect(page.res).toBeUndefined(); // the plain SPA
    expect(page.ms).toBeLessThan(3200);
  }, 10_000);

  it("a hanging shell falls back to the plain SPA", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => undefined)));
    const started = Date.now();
    expect(await middleware(new Request("https://www.olhaqueduas.com/faq", { headers: { "user-agent": GOOGLE } }))).toBeUndefined();
    expect(Date.now() - started).toBeLessThan(3200);
  }, 10_000);
});
