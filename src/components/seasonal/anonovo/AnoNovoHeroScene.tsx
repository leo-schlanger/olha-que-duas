import { AN, BurstShape, SkylineShape } from "./art";
import "./anonovo.css";

// Fixed star field (percent positions): no randomness, no layout work.
const STARS: Array<[number, number, number]> = [
  [4, 14, 2], [11, 31, 1], [18, 9, 1.5], [28, 22, 1], [36, 6, 2], [46, 17, 1], [52, 8, 1.5],
  [61, 27, 1], [68, 12, 2], [76, 5, 1], [83, 20, 1.5], [91, 10, 1], [97, 29, 2], [7, 47, 1],
  [23, 55, 1], [57, 43, 1], [87, 38, 1], [42, 62, 1.5], [3, 68, 1.5], [96, 58, 1],
];

type Burst = { c: string; color?: string; tip?: string; rays?: number; d: number };

// Around the content, never under text: positions are px from the hero's centre
// line or edges (text column on the left, photo on the right from lg).
const BURSTS: Burst[] = [
  { c: "hidden lg:block w-[260px] left-[calc(50%+60px)] top-[34px]", color: AN.ouroVelho, d: 0.4 },
  { c: "hidden xl:block w-[300px] left-[calc(50%+410px)] top-[104px]", d: 1.2 },
  { c: "hidden xl:block w-[240px] left-[calc(50%+458px)] top-[470px]", color: AN.prata, d: 2.1 },
  { c: "hidden xl:block w-[126px] left-[calc(50%-711px)] top-[250px]", color: AN.prata, rays: 14, d: 1.7 },
  { c: "hidden xl:block w-[118px] left-[calc(50%-703px)] top-[520px]", rays: 14, d: 0.6 },
  // over the river, in the free band under the content
  { c: "w-[150px] left-[2%] bottom-[92px] md:w-[230px] md:left-[7%] md:bottom-[128px]", d: 0 },
  { c: "w-[112px] left-[41%] bottom-[116px] md:w-[180px] md:left-[34%] md:bottom-[166px]", color: AN.prata, rays: 16, d: 1.4 },
  { c: "hidden md:block w-[150px] left-[52%] bottom-[186px]", color: "#e8636b", tip: AN.douradoClaro, rays: 16, d: 2.3 },
  { c: "w-[140px] right-[1%] bottom-[88px] md:w-[240px] md:right-[8%] md:bottom-[124px]", color: AN.douradoClaro, d: 0.8 },
];

/**
 * New Year's Eve over the home Hero: stars, fireworks around the content and a
 * waterfront city with its bridge at the bottom. Sits under the content (z-0)
 * and never takes pointer events. The fireworks only move during the show.
 */
const AnoNovoHeroScene = () => (
  <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    {STARS.map(([x, y, s], i) => (
      <span
        key={i}
        className="absolute rounded-full"
        style={{
          left: `${x}%`,
          top: `${y}%`,
          width: s * 1.6,
          height: s * 1.6,
          background: i % 3 === 0 ? AN.dourado : AN.champanhe,
          opacity: 0.4 + (i % 4) * 0.15,
        }}
      />
    ))}
    {BURSTS.map((b, i) => (
      <svg key={i} viewBox="0 0 200 200" className={`an-burst absolute ${b.c}`} style={{ animationDelay: `${b.d}s` }}>
        <BurstShape color={b.color} tip={b.tip} rays={b.rays} />
      </svg>
    ))}
    <svg
      viewBox="0 0 1440 200"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-x-0 bottom-0 h-[104px] w-full md:h-[190px]"
    >
      <SkylineShape />
    </svg>
  </div>
);

export default AnoNovoHeroScene;
