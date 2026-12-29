import { siteConfig } from "@/config/site";

type AnoNovoWindow = {
  enabled: boolean;
  start: string;
  end: string;
  newYear: string;
};

const DAY = 86_400_000;

/**
 * True while the New Year theme should render. Window is [start, end).
 * Pure: takes the clock and the config so it can be tested without mocks.
 */
export function isAnoNovoActive(now: Date = new Date(), config: AnoNovoWindow = siteConfig.anonovo): boolean {
  if (!config.enabled) return false;
  const t = now.getTime();
  const start = Date.parse(config.start);
  const end = Date.parse(config.end);
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  return t >= start && t < end;
}

export type AnoNovoPhase = "countdown" | "vespera" | "anoNovo";

/** Lisbon days: before 31 Dec, 31 Dec (passagem de ano), from 1 Jan 00:00 on. */
export function getAnoNovoPhase(now: Date = new Date(), config: AnoNovoWindow = siteConfig.anonovo): AnoNovoPhase {
  const t = now.getTime();
  const newYear = Date.parse(config.newYear);
  if (t < newYear - DAY) return "countdown";
  if (t < newYear) return "vespera";
  return "anoNovo";
}

/** Whole Lisbon days left until 1 Jan 00:00 (3 on 29 Dec, 2 on 30 Dec). */
export function daysToNewYear(now: Date = new Date(), config: AnoNovoWindow = siteConfig.anonovo): number {
  return Math.max(0, Math.ceil((Date.parse(config.newYear) - now.getTime()) / DAY));
}

/**
 * Next instant at which anything on screen changes: the window's start, each
 * Lisbon midnight inside it (day count and phase) and its end; null after it.
 */
export function nextBoundary(now: Date = new Date(), config: AnoNovoWindow = siteConfig.anonovo): number | null {
  if (!config.enabled) return null;
  const t = now.getTime();
  const start = Date.parse(config.start);
  const end = Date.parse(config.end);
  if (Number.isNaN(start) || Number.isNaN(end) || t >= end) return null;
  if (t < start) return start;
  // start is a Lisbon midnight and Lisbon stays in WET, so days are 24 h long
  return Math.min(end, start + (Math.floor((t - start) / DAY) + 1) * DAY);
}

export const ANONOVO_BANNER_DISMISS_KEY = "an-banner-dismissed";
