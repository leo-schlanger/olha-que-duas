import { lazy, type ComponentType } from "react";

/**
 * lazy() for decoration: if the chunk fails to load (network drop, old tab after
 * a deploy) it renders `fallback` instead of throwing, which would replace the
 * whole page with the error screen.
 */
export function optionalLazy<P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
  fallback: ComponentType<P> = () => null,
) {
  return lazy(() => load().catch(() => ({ default: fallback })));
}
