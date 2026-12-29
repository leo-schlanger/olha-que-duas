import { useSyncExternalStore } from "react";

/**
 * Season clock. This is a radio: tabs stay open over midnight, so what depends
 * on the date subscribes here and is re-read at each UTC midnight (season
 * windows and phases all change there; Lisbon = UTC from late October to late
 * March). Timers run late in background tabs and sleeping laptops, so it also
 * re-reads when the tab shows.
 */
const DAY = 86_400_000;
const listeners = new Set<() => void>();
let timer: number | undefined;

function arm() {
  window.clearTimeout(timer);
  timer = window.setTimeout(tick, DAY - (Date.now() % DAY));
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

/** Value derived from the current date; re-renders when midnight changes it. Return a primitive. */
export function useSeasonClock<T extends string | number | boolean | null>(read: (now: Date) => T): T {
  const snapshot = () => read(new Date());
  return useSyncExternalStore(subscribeSeasonClock, snapshot, snapshot);
}
