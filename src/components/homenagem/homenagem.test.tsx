import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { isHomenagemActive } from "./isHomenagemActive";
import HomenagemFaixa from "./HomenagemFaixa";
import { siteConfig } from "@/config/site";

const cfg = { enabled: true, start: "2026-12-18T00:00:00+00:00", end: "2026-12-25T00:00:00+00:00" };

describe("isHomenagemActive", () => {
  it("is off before the window", () => {
    expect(isHomenagemActive(new Date("2026-12-17T23:59:59Z"), cfg)).toBe(false);
  });

  it("is on inside the window, up to the last second of 24 Dec", () => {
    expect(isHomenagemActive(new Date("2026-12-18T00:00:00Z"), cfg)).toBe(true);
    expect(isHomenagemActive(new Date("2026-12-21T12:00:00Z"), cfg)).toBe(true);
    expect(isHomenagemActive(new Date("2026-12-24T23:59:59Z"), cfg)).toBe(true);
  });

  it("is off from 25 Dec 00:00 UTC onwards", () => {
    expect(isHomenagemActive(new Date("2026-12-25T00:00:00Z"), cfg)).toBe(false);
    expect(isHomenagemActive(new Date("2027-12-20T12:00:00Z"), cfg)).toBe(false);
  });

  it("is off when disabled or with an invalid date", () => {
    expect(isHomenagemActive(new Date("2026-12-20T12:00:00Z"), { ...cfg, enabled: false })).toBe(false);
    expect(isHomenagemActive(new Date("2026-12-20T12:00:00Z"), { ...cfg, end: "nope" })).toBe(false);
  });

  it("site config ends at 25 Dec 00:00 UTC and points at the Notícias piece", () => {
    expect(Date.parse(siteConfig.homenagem.end)).toBe(Date.parse("2026-12-25T00:00:00Z"));
    expect(siteConfig.homenagem.href).toBe("/programas/noticias-olha-que-duas/homenagem-judite-sousa");
    expect(isHomenagemActive(new Date("2026-12-24T23:59:59Z"))).toBe(true);
    expect(isHomenagemActive(new Date("2026-12-25T00:00:00Z"))).toBe(false);
  });
});

describe("HomenagemFaixa", () => {
  afterEach(() => vi.useRealTimers());

  const renderAt = (iso: string) => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(iso));
    return render(
      <MemoryRouter>
        <HomenagemFaixa />
      </MemoryRouter>,
    );
  };

  it("links to the tribute piece inside the window", () => {
    renderAt("2026-12-20T10:00:00Z");
    const link = screen.getByRole("link", { name: /Homenagem · Judite Sousa \(1960–2026\)/ });
    expect(link.getAttribute("href")).toBe(siteConfig.homenagem.href);
  });

  it("renders nothing after the window", () => {
    const { container } = renderAt("2026-12-25T00:00:00Z");
    expect(container.innerHTML).toBe("");
  });
});
