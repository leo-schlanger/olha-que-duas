import { useSyncExternalStore } from "react";

/**
 * Shared on/off switch for the show (confetti + moving fireworks): the overlay
 * starts it, the banner button stops or replays it. `run` changes on every
 * start so the overlay remounts and the finite animation plays again.
 */
type State = { playing: boolean; run: number };

let state: State = { playing: false, run: 0 };
const listeners = new Set<() => void>();

export const SHOW_OFF_KEY = "an-show-off";

/**
 * Pages where the show may play: the ones with the strip (it holds the stop
 * button). Left out on purpose: game screens (focus), the pieces (reading; some
 * are obituaries), Rock in Rio and the pages with their own layout (FAQ, legal…).
 */
const SHOW_ROUTE = /^\/(|servicos|noticias|programas(\/[^/]+)?|galeria(\/[^/]+)?|historias|kids(\/historias|\/jogos)?)\/?$/;
export const mayMoveOn = (pathname: string) => SHOW_ROUTE.test(pathname);

export function setShow(playing: boolean) {
  if (playing === state.playing) return;
  state = { playing, run: playing ? state.run + 1 : state.run };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useShow(): State {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

export function showOffThisSession() {
  try {
    return sessionStorage.getItem(SHOW_OFF_KEY) === "1";
  } catch {
    return false;
  }
}

export function rememberShowChoice(on: boolean) {
  try {
    if (on) sessionStorage.removeItem(SHOW_OFF_KEY);
    else sessionStorage.setItem(SHOW_OFF_KEY, "1");
  } catch {
    /* private mode: choice lasts for this view */
  }
}
