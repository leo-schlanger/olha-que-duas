// Search Console (27/11/2026): no SPA catch-all. vercel.json rewrites only the routes of
// App.tsx; any other path gets dist/404.html with status 404 (no soft 404).
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { pathToRegexp } from "path-to-regexp";
import middleware, { config, legacyRedirect } from "../../middleware";
import vercel from "../../vercel.json";
import { notFoundShell } from "./notFoundShell";

const root = resolve(__dirname, "../..");
const app = readFileSync(resolve(root, "src/App.tsx"), "utf8").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
const routes = [...app.matchAll(/<Route (?:caseSensitive )?path="([^"]+)" element=\{<(\w+)/g)].map(([, path, el]) => ({ path, el }));
const spaRewrites = vercel.rewrites.filter((r) => !r.source.includes("sitemap"));
const shape = (p: string) => p.replace(/:\w+/g, ":x");
const matches = (pattern: string, path: string) => pathToRegexp(pattern).test(path);
const rewritten = (path: string) => spaRewrites.some((r) => matches(r.source, path));
const inMatcher = (path: string) => config.matcher.some((m) => matches(m, path));

describe("vercel.json: only the SPA routes are rewritten", () => {
  it("App.tsx was parsed", () => expect(routes.length).toBeGreaterThan(20));

  it("no catch-all rewrite (any path would be a 200 soft 404)", () => {
    for (const r of spaRewrites) {
      expect(r.source, r.source).not.toMatch(/[(*]/);
      expect(r.destination).toBe("/");
    }
  });

  it("every SPA route has a rewrite; redirect routes are 301 in the middleware", () => {
    for (const { path, el } of routes) {
      if (path === "/" || path === "*") continue;
      if (el === "Navigate" || el === "LegacyProgramasRedirect") {
        const sample = path.replace("/*", "/mente-aberta");
        expect(legacyRedirect(sample), path).not.toBeNull();
        expect(inMatcher(sample), path).toBe(true);
        continue;
      }
      expect(spaRewrites.map((r) => shape(r.source)), path).toContain(shape(path));
    }
  });

  it("every rewrite is a route of App.tsx", () => {
    const shapes = routes.map((r) => shape(r.path));
    for (const r of spaRewrites) expect(shapes, r.source).toContain(shape(r.source));
  });

  it("with a trailing slash, every route goes through the middleware (one 301)", () => {
    for (const r of spaRewrites) {
      const sample = r.source.replace(/:\w+/g, "x") + "/";
      expect(inMatcher(sample), sample).toBe(true);
    }
    expect(inMatcher("/index.html")).toBe(true);
  });

  it("unknown paths are not rewritten (they get the 404.html)", () => {
    for (const p of ["/radio", "/sobre", "/xyz/abc", "/wp-login.php", "/logo.png", "/kids/karaoke", "/programas/a/b/c", "/noticias/a/b"]) {
      expect(rewritten(p), p).toBe(false);
    }
  });
});

describe("internal links point to something that answers", () => {
  const tracked = execSync("git ls-files src", { cwd: root, encoding: "utf8" })
    .split("\n")
    .filter((f) => /\.(tsx?|jsx?)$/.test(f) && !/\.test\./.test(f) && !f.includes("__tests__"));
  const links = new Map<string, string>();
  for (const f of tracked) {
    // Stories pages are unreachable while on standby (their routes are commented out).
    if (!routes.some((r) => r.path.startsWith("/historias")) && /src\/pages\/Stor(y|ies)/.test(f)) continue;
    const src = readFileSync(resolve(root, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const re = /(?:\bto=|\bhref=|navigate\(|\bpath:\s*|\bhref:\s*|\bto:\s*|\blink:\s*|\burl:\s*)\{?\s*["'`](\/[^"'`\s]*)["'`]/g;
    for (const [, raw] of src.matchAll(re)) {
      if (raw.startsWith("//") || /^\/\$\{[^}]*\}$/.test(raw)) continue; // `/${link.href}` = "#anchor"
      const path = raw.replace(/\$\{[^}]*\}/g, "x").split(/[?#]/)[0] || "/";
      if (!links.has(path)) links.set(path, f);
    }
  }
  const publicFile = (p: string) => existsSync(resolve(root, "public", decodeURIComponent(p.slice(1))));
  const answers = (p: string) => {
    const clean = p.length > 1 ? p.replace(/\/+$/, "") : p;
    return clean === "/" || rewritten(clean) || publicFile(clean) || /^\/(api|sitemap|assets)\b/.test(clean) || legacyRedirect(clean) !== null;
  };

  it("found the links", () => expect(links.size).toBeGreaterThan(20));

  it("each one is a route, a public file, the API or a 301", () => {
    const dead = [...links].filter(([p]) => !answers(p)).map(([p, f]) => `${p} (${f})`);
    expect(dead).toEqual([]);
  });
});

describe("slugs that cannot exist: 404 to search engines, without asking the database", () => {
  const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
  const bad = ["x", "a_b", "-abc", "abc-", "%C3%A7a", "a".repeat(141)];
  const families = ["/galeria/S", "/programas/S", "/programas/mente-aberta/S", "/programas/S/abc", "/noticias/S"];
  for (const fam of families) {
    it(fam, async () => {
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("no network in tests"));
      try {
        for (const slug of bad) {
          if (fam.startsWith("/noticias") && (slug === "abc-" || slug === "x")) continue; // NEWS_SLUG_REGEX: 96 real slugs end in "-"
          if (fam.startsWith("/programas") && slug.includes("%")) continue; // first a 301 to the lower-case form
          const res = await middleware(new Request(`https://www.olhaqueduas.com${fam.replace("S", slug)}`, { headers: { "user-agent": GOOGLEBOT } }));
          expect(res?.status, `${fam} ${slug.slice(0, 12)}`).toBe(404);
        }
        expect(fetchSpy).not.toHaveBeenCalled();
      } finally {
        fetchSpy.mockRestore();
      }
    });
  }
});

describe("stories on standby", () => {
  it("sitemap-historias.xml is empty while App.tsx has no /historias route", () => {
    const api = readFileSync(resolve(root, "api/sitemap-historias.ts"), "utf8");
    const live = routes.some((r) => r.path.startsWith("/historias"));
    expect(api).toContain(`export const STORIES_STANDBY = ${!live};`);
  });
});

describe("404.html", () => {
  const shell = readFileSync(resolve(root, "index.html"), "utf8");
  const page = notFoundShell(shell);

  it("noindex in robots and googlebot, no canonical", () => {
    expect(page).toContain('<meta name="robots" content="noindex, follow" />');
    expect(page).toContain('<meta name="googlebot" content="noindex, follow" />');
    expect(page).not.toMatch(/rel="canonical"/);
    expect(page).not.toMatch(/content="index,/);
  });

  it("keeps the rest of the shell (the SPA renders «Página não encontrada»)", () => {
    expect(page).toContain('<div id="root"');
    expect(page.length).toBeGreaterThan(shell.length - 400);
  });

  it("refuses a shell without the tags", () => {
    expect(() => notFoundShell("<html><head></head></html>")).toThrow();
  });
});
