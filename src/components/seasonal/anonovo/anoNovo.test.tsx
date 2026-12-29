import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteConfig } from "@/config/site";
import { seasonalHeroImage, useSeason, useSeasonalLogo, useSeasonalLogoSet } from "../index";
import { kidsScopeProps } from "../kids";
import AnoNovoBanner, { anoNovoCopy } from "./AnoNovoBanner";
import AnoNovoFooterScene from "./AnoNovoFooterScene";
import AnoNovoHeroScene from "./AnoNovoHeroScene";
import AnoNovoOverlay from "./AnoNovoOverlay";
import { AnoNovoBannerSlot, ANONOVO_BANNER_DISMISS_KEY, ANONOVO_BAR_H, reserveStrip, syncAnoNovoRoot } from "./index";
import type { AnoNovoPhase } from "./isAnoNovoActive";
import { setShow, SHOW_OFF_KEY } from "./showStore";

const root = document.documentElement;
const barVar = () => root.style.getPropertyValue("--seasonal-bar-h");
const at = (path: string, ui: React.ReactNode) => render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>);
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

function reducedMotion(on: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: on && query.includes("reduce"), media: query, addEventListener() {}, removeEventListener() {} }));
}

beforeEach(() => {
  // Real module clock: Date and the timeout that crosses midnight are both faked.
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(new Date("2026-12-29T12:00:00Z"));
  sessionStorage.clear();
  reducedMotion(false);
});
afterEach(() => {
  cleanup();
  act(() => setShow(false));
  vi.unstubAllGlobals();
  vi.useRealTimers();
  delete root.dataset.season;
  root.style.removeProperty("--seasonal-bar-h");
});

describe("anoNovoCopy", () => {
  const all = (phase: AnoNovoPhase) =>
    (["site", "kids"] as const).flatMap((a) => Object.values(anoNovoCopy(a, phase, 1))).join(" ");

  it("counts down with the right plural", () => {
    expect(anoNovoCopy("site", "countdown", 3).long).toMatch(/^Faltam 3 dias para o Ano Novo/);
    expect(anoNovoCopy("kids", "countdown", 1).long).toBe("Falta 1 dia para o Ano Novo!");
  });

  it("never says «falta» from 31 Dec on, and 1–2 Jan say «Feliz 2027»", () => {
    expect(all("vespera")).not.toMatch(/falta/i);
    expect(all("anoNovo")).not.toMatch(/falta/i);
    for (const area of ["site", "kids"] as const) {
      const copy = anoNovoCopy(area, "anoNovo", 0);
      expect(`${copy.label} ${copy.long}`).toContain("Feliz 2027");
      expect(`${copy.labelShort} ${copy.short}`).toContain("Feliz 2027");
    }
  });
});

describe("strip with the tab left open", () => {
  it("changes by itself at each Lisbon midnight", () => {
    vi.setSystemTime(new Date("2026-12-29T23:59:59Z"));
    const { container } = at("/", <AnoNovoBanner onClose={() => {}} />);
    expect(container.textContent).toContain("Faltam 3 dias");
    advance(1000);
    expect(container.textContent).toContain("Faltam 2 dias");
    advance(86_400_000);
    expect(container.textContent).toContain("Boa passagem de ano");
    advance(86_400_000 - 1);
    expect(container.textContent).toContain("Boa passagem de ano");
    advance(1);
    expect(container.textContent).toContain("Feliz 2027");
    expect(container.textContent).not.toMatch(/falta|passagem/i);
  });

  it("catches up when the tab shows again after the laptop slept", () => {
    vi.setSystemTime(new Date("2026-12-31T22:00:00Z"));
    const { container } = at("/kids", <AnoNovoBanner onClose={() => {}} />);
    expect(container.textContent).toContain("Esta noite chega");
    vi.setSystemTime(new Date("2027-01-01T09:00:00Z")); // the timer never fired
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(container.textContent).toContain("Viva o Ano Novo");
  });
});

describe("end of the window with the tab left open", () => {
  it("drops the strip, its offset, data-season and the logos at 3 Jan 00:00", () => {
    vi.setSystemTime(new Date("2027-01-02T23:59:59Z"));
    syncAnoNovoRoot();
    at("/", <AnoNovoBannerSlot />);
    const season = renderHook(() => useSeason());
    const kidsLogo = renderHook(() => useSeasonalLogo("normal.webp", "kids"));
    const header = renderHook(() => useSeasonalLogoSet("compact"));
    expect(barVar()).toBe(ANONOVO_BAR_H);
    expect(root.dataset.season).toBe("anonovo");
    expect(kidsLogo.result.current).toMatch(/logo-kids-anonovo/);
    expect(header.result.current?.webpSrcSet).toMatch(/compacto-48.*48w.*compacto-192.*192w/);

    advance(1000);
    expect(barVar()).toBe("");
    expect(root.dataset.season).toBeUndefined();
    expect(season.result.current).toBeNull();
    expect(kidsScopeProps(season.result.current)).toEqual({});
    expect(kidsLogo.result.current).toBe("normal.webp");
    expect(header.result.current).toBeNull();
  });

  it("books the strip height before the first render only where the strip will be", () => {
    const booked = (path: string) => {
      root.style.removeProperty("--seasonal-bar-h");
      reserveStrip(path);
      return barVar();
    };
    for (const p of ["/", "/servicos", "/programas", "/programas/receitas/x", "/noticias/x", "/galeria/x", "/rockinrio", "/kids", "/kids/historias", "/kids/jogos", "/kids/jogos/quiz"]) {
      expect(booked(p), p).toBe(ANONOVO_BAR_H);
    }
    for (const p of ["/faq", "/privacidade", "/termos", "/newsletter", "/auditoria-gratuita", "/nao-existe", "/historias", "/kids/karaoke", "/kids/jogos/x", "/programas/a/b/c", "/noticias/a/b"]) {
      expect(booked(p), p).toBe("");
    }
    vi.setSystemTime(new Date("2027-01-03T00:00:00Z"));
    expect(booked("/")).toBe("");
    vi.setSystemTime(new Date("2027-01-02T12:00:00Z"));
    sessionStorage.setItem(ANONOVO_BANNER_DISMISS_KEY, "1");
    expect(booked("/")).toBe("");
  });

  it("does not touch another season's data-season", () => {
    vi.setSystemTime(new Date("2026-12-20T12:00:00Z"));
    root.dataset.season = "natal";
    syncAnoNovoRoot();
    expect(root.dataset.season).toBe("natal");
  });

  it("stays closed for the session once dismissed", () => {
    sessionStorage.setItem(ANONOVO_BANNER_DISMISS_KEY, "1");
    at("/", <AnoNovoBannerSlot />);
    expect(barVar()).toBe("");
  });

  it("keeps the regular hero photo during the whole window", () => {
    const { start, end } = siteConfig.anonovo;
    for (let t = Date.parse(start); t <= Date.parse(end); t += 3_600_000) {
      expect(seasonalHeroImage(new Date(t))).toBeNull();
    }
  });
});

describe("show (confetti and moving fireworks)", () => {
  const confetti = (c: HTMLElement) => c.querySelector(".an-confetti");
  const both = (path: string) =>
    at(
      path,
      <>
        <AnoNovoBanner onClose={() => {}} />
        <AnoNovoOverlay />
      </>,
    );

  it("starts by itself, stops and replays from the strip button", () => {
    const { container } = both("/");
    expect(confetti(container)).not.toBeNull();
    expect(root.dataset.anShow).toBe("on");
    fireEvent.click(screen.getByRole("button", { name: "Parar a animação de Ano Novo" }));
    expect(confetti(container)).toBeNull();
    expect(root.dataset.anShow).toBeUndefined();
    expect(sessionStorage.getItem(SHOW_OFF_KEY)).toBe("1");
    fireEvent.click(screen.getByRole("button", { name: "Repetir a animação de Ano Novo" }));
    expect(confetti(container)).not.toBeNull();
  });

  it("does not start where there is no strip (404, FAQ), whatever the address", () => {
    const { container } = at("/", <AnoNovoOverlay />);
    expect(confetti(container)).toBeNull();
    expect(root.dataset.anShow).toBeUndefined();
  });

  it.each(["/", "/servicos", "/noticias", "/programas", "/programas/receitas", "/galeria", "/kids", "/kids/jogos"])("plays on %s", (path) => {
    expect(confetti(both(path).container)).not.toBeNull();
  });

  it("ends with its own animation", () => {
    const { container } = both("/");
    fireEvent.animationEnd(confetti(container)!);
    expect(confetti(container)).toBeNull();
    expect(root.dataset.anShow).toBeUndefined();
  });

  it("closing the strip also stops it (the stop button goes away)", () => {
    const Page = () => {
      const [open, setOpen] = useState(true);
      return (
        <>
          {open && <AnoNovoBanner onClose={() => setOpen(false)} />}
          <AnoNovoOverlay />
        </>
      );
    };
    const { container } = at("/", <Page />);
    expect(confetti(container)).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Fechar mensagem de Ano Novo" }));
    expect(confetti(container)).toBeNull();
  });

  it("plays again at midnight on 1 Jan", () => {
    vi.setSystemTime(new Date("2026-12-31T23:59:00Z"));
    const { container } = both("/");
    fireEvent.animationEnd(confetti(container)!);
    advance(60_000);
    expect(confetti(container)).not.toBeNull();
  });

  it("does not play at midnight for who stopped it", () => {
    vi.setSystemTime(new Date("2026-12-31T23:59:00Z"));
    const { container } = both("/");
    fireEvent.click(screen.getByRole("button", { name: "Parar a animação de Ano Novo" }));
    advance(60_000);
    expect(confetti(container)).toBeNull();
  });

  it.each([
    "/kids/jogos/quiz",
    "/kids/jogos/memoria",
    "/kids/jogos/pacman",
    "/kids/jogos/snake",
    "/programas/noticias-olha-que-duas/homenagem-judite-sousa",
    "/noticias/uma-noticia",
    "/faq",
    "/rockinrio",
    "/newsletter",
    "/auditoria-gratuita",
  ])("nothing moves on %s, and there is no button", (path) => {
    const { container } = both(path);
    expect(confetti(container)).toBeNull();
    expect(root.dataset.anShow).toBeUndefined();
    expect(screen.queryByRole("button", { name: /animação/ })).toBeNull();
  });

  it("nothing moves with prefers-reduced-motion", () => {
    reducedMotion(true);
    const { container } = both("/");
    expect(confetti(container)).toBeNull();
    expect(screen.queryByRole("button", { name: /animação/ })).toBeNull();
  });
});

describe("scenes", () => {
  it.each([
    ["hero", AnoNovoHeroScene],
    ["footer", AnoNovoFooterScene],
  ])("%s is decorative and out of the pointer's way", (_name, Scene) => {
    const { container } = at("/", <Scene />);
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
    expect(container.firstElementChild?.className).toContain("pointer-events-none");
  });

  it("has no champagne flutes in the footer of the Kids pages", () => {
    const flutes = (path: string) => {
      const { container, unmount } = at(path, <AnoNovoFooterScene />);
      const n = container.querySelectorAll('svg[viewBox="0 0 24 64"]').length;
      unmount();
      return n;
    };
    expect(flutes("/")).toBe(2);
    expect(flutes("/kids")).toBe(0);
    expect(flutes("/kids/jogos")).toBe(0);
  });
});
