import { useSyncExternalStore } from "react";
import { nextBoundary } from "./isAnoNovoActive";

/**
 * Season clock. This is a radio: tabs stay open over midnight, so everything
 * that depends on the date subscribes here and is re-read at each boundary
 * (day change, 31 Dec, 1 Jan 00:00, end of the window). Timers run late in
 * background tabs and sleeping laptops, so it also re-reads when the tab shows.
 */
const MAX_DELAY = 2 ** 31 - 1;
const listeners = new Set<() => void>();
let timer: number | undefined;

function arm() {
  window.clearTimeout(timer);
  timer = undefined;
  const next = nextBoundary(new Date());
  if (next !== null) timer = window.setTimeout(tick, Math.min(next - Date.now(), MAX_DELAY));
}

function tick() {
  // Read the clock again rather than assume which phase comes next.
  listeners.forEach((l) => l());
  if (listeners.size > 0) arm();
}

function onShow() {
  if (document.visibilityState !== "hidden") tick();
}

export function subscribeSeasonClock(listener: () => void) {
  if (listeners.size === 0) {
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("pageshow", onShow);
  }
  listeners.add(listener);
  arm();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.clearTimeout(timer);
    timer = undefined;
    document.removeEventListener("visibilitychange", onShow);
    window.removeEventListener("pageshow", onShow);
  };
}

/** Value derived from the current date; re-renders when a boundary changes it. Return a primitive. */
export function useSeasonClock<T extends string | number | boolean | null>(read: (now: Date) => T): T {
  const snapshot = () => read(new Date());
  return useSyncExternalStore(subscribeSeasonClock, snapshot, snapshot);
}
