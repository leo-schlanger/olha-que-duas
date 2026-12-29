/**
 * Seasonal theme gate: Ano Novo (New Year).
 * Outside siteConfig.anonovo's window these slots render null, the lazy chunks
 * (art, confetti, scenes) are never requested and <html data-season> is not
 * set, so season.css (token overrides, scoped to that attribute) stays inert.
 * Dates are read through ../clock, so an open tab changes at midnight and
 * undresses itself at the end of the window.
 * To remove the theme: delete this folder, src/assets/seasonal/anonovo/,
 * siteConfig.anonovo and its lines in ../activeSeason.ts, ../index.tsx and ../kids.tsx.
 */
import { Suspense, useLayoutEffect, useState } from "react";
import { subscribeSeasonClock, useSeasonClock } from "../clock";
import { isAnoNovoActive, ANONOVO_BANNER_DISMISS_KEY } from "./isAnoNovoActive";
import { optionalLazy } from "./optionalLazy";
import "./season.css";
// Medallion logo (client art, 29/12): cut with alpha, one file per size.
import logo64 from "@/assets/seasonal/anonovo/logo-anonovo-64.webp";
import logo96 from "@/assets/seasonal/anonovo/logo-anonovo-96.webp";
import logo128 from "@/assets/seasonal/anonovo/logo-anonovo-128.webp";
import logo192 from "@/assets/seasonal/anonovo/logo-anonovo-192.webp";
import logo256 from "@/assets/seasonal/anonovo/logo-anonovo-256.webp";
import logo288 from "@/assets/seasonal/anonovo/logo-anonovo-288.webp";
import logoPng128 from "@/assets/seasonal/anonovo/logo-anonovo-128.png";
import logoPng256 from "@/assets/seasonal/anonovo/logo-anonovo-256.png";
import logoKidsAnoNovo from "@/assets/seasonal/anonovo/logo-kids-anonovo.webp";
// Compact cut for the header (48–80 px), where the full art makes «DUAS» too small.
import compact48 from "@/assets/seasonal/anonovo/logo-anonovo-compacto-48.webp";
import compact64 from "@/assets/seasonal/anonovo/logo-anonovo-compacto-64.webp";
import compact96 from "@/assets/seasonal/anonovo/logo-anonovo-compacto-96.webp";
import compact128 from "@/assets/seasonal/anonovo/logo-anonovo-compacto-128.webp";
import compact192 from "@/assets/seasonal/anonovo/logo-anonovo-compacto-192.webp";
import compactPng128 from "@/assets/seasonal/anonovo/logo-anonovo-compacto-128.png";

const PlainStrip = () => <div className="h-10 bg-[#14100e]" aria-hidden="true" />;

const Banner = optionalLazy(() => import("./AnoNovoBanner"), PlainStrip);
const Overlay = optionalLazy(() => import("./AnoNovoOverlay"));
const HeroScene = optionalLazy(() => import("./AnoNovoHeroScene"));
const FooterScene = optionalLazy(() => import("./AnoNovoFooterScene"));
const KidsAccent = optionalLazy(() => import("./AnoNovoKidsAccent"));

export { ANONOVO_BANNER_DISMISS_KEY };

/** <html data-season="anonovo"> follows the window. */
export function syncAnoNovoRoot() {
  const root = document.documentElement;
  if (isAnoNovoActive(new Date())) root.dataset.season = "anonovo";
  else if (root.dataset.season === "anonovo") delete root.dataset.season;
}

/** Strip height (h-10). Published as --seasonal-bar-h so page offsets clear it. */
export const ANONOVO_BAR_H = "2.5rem";

// Pages with the site Header (and so the strip); the others have their own layout.
// Same paths as in App.tsx: on a 404 the strip never mounts to give the space back.
const STRIP_ROUTE =
  /^\/(|servicos|rockinrio|(noticias|galeria)(\/[^/]+)?|programas(\/[^/]+){0,2}|kids(\/historias|\/jogos(\/(quiz|memoria|pacman|snake))?)?)\/?$/;

/**
 * Lazy pages show a spinner before their Header mounts: book the strip's height
 * from the start, so it does not push the page down. The slot takes over then.
 */
export function reserveStrip(pathname: string) {
  if (!isAnoNovoActive(new Date()) || readSession(ANONOVO_BANNER_DISMISS_KEY) || !STRIP_ROUTE.test(pathname)) return;
  document.documentElement.style.setProperty("--seasonal-bar-h", ANONOVO_BAR_H);
}

// Before the first render (no flash of the normal palette), then at each boundary.
if (typeof document !== "undefined") {
  syncAnoNovoRoot();
  reserveStrip(window.location.pathname);
  subscribeSeasonClock(syncAnoNovoRoot);
}

const useActive = () => useSeasonClock(isAnoNovoActive);

/** Logo files for the shared hooks in ../index.tsx (imports are just URLs). */
export const ANONOVO_LOGOS = {
  single: logo288,
  kids: logoKidsAnoNovo,
  set: {
    src: logoPng128,
    srcSet: `${logoPng128} 128w, ${logoPng256} 256w`,
    webpSrcSet: `${logo64} 64w, ${logo96} 96w, ${logo128} 128w, ${logo192} 192w, ${logo256} 256w, ${logo288} 288w`,
  },
  compact: {
    src: compactPng128,
    srcSet: `${compactPng128} 128w`,
    webpSrcSet: `${compact48} 48w, ${compact64} 64w, ${compact96} 96w, ${compact128} 128w, ${compact192} 192w`,
  },
};

function readSession(key: string) {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

/**
 * New Year strip inside the fixed Header (same contract as the other seasons:
 * publishes --seasonal-bar-h while it shows, 0 when closed).
 */
export function AnoNovoBannerSlot() {
  const active = useActive();
  const [open, setOpen] = useState(() => !readSession(ANONOVO_BANNER_DISMISS_KEY));
  const show = active && open;
  useLayoutEffect(() => {
    if (!show) return;
    const root = document.documentElement;
    root.style.setProperty("--seasonal-bar-h", ANONOVO_BAR_H);
    return () => {
      root.style.removeProperty("--seasonal-bar-h");
    };
  }, [show]);
  if (!show) return null;
  return (
    <Suspense fallback={<PlainStrip />}>
      <Banner onClose={() => setOpen(false)} />
    </Suspense>
  );
}

function lazySlot(Component: React.ComponentType) {
  return function Slot() {
    const active = useActive();
    if (!active) return null;
    return (
      <Suspense fallback={null}>
        <Component />
      </Suspense>
    );
  };
}

/** Confetti over the whole site (App). */
export const AnoNovoOverlaySlot = lazySlot(Overlay);
/** Fireworks over the river behind the home Hero. Parent must be `relative`. */
export const AnoNovoHeroSlot = lazySlot(HeroScene);
/** Flutes and skyline in the Footer. Parent must be `relative`. */
export const AnoNovoFooterSlot = lazySlot(FooterScene);

/** Kids: "patch" = party poppers easter egg on the /kids hill; "sky" = smiling clock. */
export function AnoNovoKidsSlot({ variant }: { variant: "patch" | "sky" }) {
  const active = useActive();
  if (!active) return null;
  return (
    <Suspense fallback={null}>
      <KidsAccent variant={variant} />
    </Suspense>
  );
}
