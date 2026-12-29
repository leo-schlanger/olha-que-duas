/**
 * Kids area New Year slots. Outside siteConfig.anonovo's window they render
 * null and the art chunk (SVG + kids-anonovo.css) is never requested.
 * Pages add kh-* hook classes; kids-anonovo.css keys on data-kids-season="anonovo".
 */
import { Suspense } from "react";
import { useSeasonClock } from "../../clock";
import { isAnoNovoActive } from "../isAnoNovoActive";
import { optionalLazy } from "../optionalLazy";
import type { KidsAnoNovoPiece } from "./KidsAnoNovoArt";

const Art = optionalLazy(() => import("./KidsAnoNovoArt"));

export function KidsAnoNovoSlot(props: KidsAnoNovoPiece) {
  const active = useSeasonClock(isAnoNovoActive);
  if (!active) return null;
  return (
    <Suspense fallback={null}>
      <Art {...props} />
    </Suspense>
  );
}
