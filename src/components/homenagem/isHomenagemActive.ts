import { siteConfig } from "@/config/site";

type HomenagemWindow = { enabled: boolean; start: string; end: string };

/**
 * True while the mourning strip should show on the home. Window is [start, end).
 * Pure: takes the clock and the config so it can be tested without mocks.
 */
export function isHomenagemActive(
  now: Date = new Date(),
  config: HomenagemWindow = siteConfig.homenagem,
): boolean {
  if (!config.enabled) return false;
  const t = now.getTime();
  const start = Date.parse(config.start);
  const end = Date.parse(config.end);
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  return t >= start && t < end;
}
