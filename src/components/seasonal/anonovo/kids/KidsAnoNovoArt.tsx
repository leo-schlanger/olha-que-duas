/**
 * Kids New Year dress-up: midnight-blue sky with colourful fireworks, balloons,
 * party hats and streamers. Playful on purpose (ages 3–12), and no champagne
 * here. One lazy chunk; it also brings kids-anonovo.css.
 */
import { AN, BalloonShape, BurstShape, ClockShape, PartyHatShape, PopperShape, StreamerShape } from "../art";
import "../anonovo.css";
import "./kids-anonovo.css";

const ROSA = "#ff7a9c";
const TURQUESA = "#4fd1c5";

const SKY = "linear-gradient(180deg, #0f1230 0%, #1c1f55 45%, #41307a 80%, #6b3a86 100%)";
const GLOW =
  "radial-gradient(60% 50% at 20% 30%, rgba(242, 193, 78, 0.24), transparent 70%), radial-gradient(50% 45% at 82% 22%, rgba(255, 122, 156, 0.22), transparent 70%)";

// Only the top strip and the side edges: a 5 px dot touching a letter reads as an accent («Duaş»).
const STARS: [number, number, number][] = [
  [6, 9, 3], [14, 5, 2], [22, 8, 2.5], [31, 4, 2], [41, 6, 3], [48, 3, 2], [57, 7, 2.5],
  [66, 4, 2], [74, 9, 2], [83, 5, 2.5], [92, 8, 3], [2, 24, 2], [97.5, 30, 2.5], [2.5, 44, 2],
  [97, 52, 2], [1.5, 62, 2.5], [98, 70, 2], [2, 76, 2],
];

type SkyBurst = { c: string; color: string; tip?: string; d: number };

// px from the top: beside and behind the mascots, above the title.
const HERO_BURSTS: SkyBurst[] = [
  { c: "top-[8.25rem] left-[-1.5rem] w-32 sm:w-40 md:top-40 md:left-[2%] md:w-64", color: AN.dourado, d: 0 },
  { c: "top-[8.5rem] right-[-1.5rem] w-32 sm:w-40 md:top-36 md:right-[2%] md:w-60", color: ROSA, d: 0.9 },
  { c: "hidden md:block top-[8.5rem] left-[24%] w-32", color: TURQUESA, d: 1.8 },
  { c: "hidden md:block top-[8.5rem] right-[24%] w-32", color: AN.prata, d: 2.4 },
  { c: "hidden lg:block top-[27rem] left-[1%] w-44", color: ROSA, d: 1.4 },
  { c: "hidden lg:block top-[26rem] right-[1%] w-48", color: AN.dourado, d: 0.5 },
];
// Games pages: titles and boards use the middle, so only the wide edges.
const SHELL_BURSTS: SkyBurst[] = [
  { c: "hidden xl:block top-[13rem] left-[1%] w-40", color: AN.dourado, d: 0 },
  { c: "hidden xl:block top-[14rem] right-[1%] w-40", color: ROSA, d: 0.9 },
];

function Sky({ variant }: { variant: "hero" | "shell" }) {
  const hero = variant === "hero";
  return (
    <div className="kh-sky absolute inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: SKY }} />
      <div className="absolute inset-x-0 top-0 h-2/3" style={{ background: GLOW }} />
      {STARS.map(([x, y, r], i) => (
        <span
          key={i}
          className={`absolute rounded-full kh-twinkle ${i % 3 === 0 ? "" : "hidden sm:block"}`}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: r * 2,
            height: r * 2,
            background: i % 4 === 0 ? AN.dourado : AN.champanhe,
            animationDelay: `${(i % 5) * 0.7}s`,
          }}
        />
      ))}
      {(hero ? HERO_BURSTS : SHELL_BURSTS).map((b, i) => (
        <svg key={i} viewBox="0 0 200 200" className={`an-burst absolute ${b.c}`} style={{ animationDelay: `${b.d}s` }}>
          <BurstShape color={b.color} tip={b.tip} rays={16} />
        </svg>
      ))}
      {hero && (
        <>
          <svg viewBox="0 0 40 72" className="absolute hidden lg:block top-[40rem] left-[4%] w-14 kh-float">
            <BalloonShape fill={AN.dourado} />
          </svg>
          <svg viewBox="0 0 40 72" className="absolute hidden lg:block top-[42rem] left-[8%] w-11 kh-float kh-float-late">
            <BalloonShape fill={ROSA} />
          </svg>
          <svg viewBox="0 0 40 72" className="absolute hidden lg:block top-[39rem] right-[4%] w-14 kh-float kh-float-late">
            <BalloonShape fill={TURQUESA} />
          </svg>
          <svg viewBox="0 0 40 72" className="absolute hidden lg:block top-[42rem] right-[8.5%] w-11 kh-float">
            <BalloonShape fill={AN.prata} />
          </svg>
        </>
      )}
    </div>
  );
}

const DOTS = [AN.vermelho, AN.dourado, ROSA, TURQUESA, "#8d8c88"];

function Hill({ variant }: { variant: "hero" | "shell" }) {
  return (
    <div className="kh-night-hill absolute bottom-0 left-0 right-0 z-0 pointer-events-none" aria-hidden="true">
      {/* the party on the right; the left belongs to the easter egg */}
      {/* games pages: tight to the right edge, the "outro jogo" buttons sit just above the hill */}
      <div
        className={`absolute z-[1] flex items-end gap-0.5 md:gap-1 ${
          variant === "hero" ? "bottom-[34%] right-[3%] md:bottom-[28%] md:right-[8%]" : "bottom-[28%] right-[1%] md:bottom-[22%] md:right-[2%]"
        }`}
      >
        <svg viewBox="0 0 44 56" className="w-7 md:w-11 hidden sm:block">
          <PartyHatShape />
        </svg>
        <svg viewBox="0 0 40 72" className="w-7 md:w-11 -mr-2">
          <BalloonShape fill={ROSA} />
        </svg>
        <svg viewBox="0 0 40 72" className="w-8 md:w-12 mb-1">
          <BalloonShape fill={AN.dourado} />
        </svg>
        <svg viewBox="0 0 40 72" className="w-7 md:w-11 -ml-2">
          <BalloonShape fill={TURQUESA} />
        </svg>
        <svg viewBox="0 0 64 64" className="w-8 md:w-14">
          <ClockShape face />
        </svg>
      </div>
      <svg viewBox="0 0 1440 180" className="relative w-full h-auto block" preserveAspectRatio="none">
        <path fill={AN.dourado} d="M0 90 C240 30, 480 150, 720 90 S1200 30, 1440 90 L1440 180 L0 180 Z" />
        <path fill={AN.champanhe} d="M0 130 C240 80, 520 180, 760 130 S1220 80, 1440 130 L1440 180 L0 180 Z" />
        {Array.from({ length: 34 }, (_, i) => (
          <circle key={i} cx={20 + ((i * 211) % 1410)} cy={158 + ((i * 17) % 20)} r={3.4} fill={DOTS[i % DOTS.length]} />
        ))}
      </svg>
    </div>
  );
}

const FLAGS = [AN.dourado, AN.vermelho, TURQUESA, AN.preto, ROSA];

function Garland({ className = "" }: { className?: string }) {
  const n = 20;
  return (
    <div className={`pointer-events-none absolute inset-x-0 top-0 z-[1] ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="w-full h-12 md:h-20">
        <path d="M0 6 Q720 64 1440 6" fill="none" stroke={AN.ouroVelho} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        {Array.from({ length: n }, (_, i) => {
          const t = (i + 0.5) / n;
          const y = 6 + 2 * t * (1 - t) * 58; // quadratic bezier, control at the middle
          return (
            <g key={i} transform={`translate(${t * 1440} ${y})`}>
              <path d="M-25 0H25L0 36Z" fill={FLAGS[i % FLAGS.length]} stroke={AN.ouroVelho} strokeWidth="1.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Balloons, hats, streamers and a popper in the side margins of a light section. */
function Treats() {
  return (
    // xl+ only: below that the text runs edge to edge and the treats would sit on it
    <div className="absolute inset-0 pointer-events-none overflow-hidden hidden xl:block" aria-hidden="true">
      <svg viewBox="0 0 40 72" className="absolute top-[14%] left-[1%] w-11 kh-float">
        <BalloonShape fill={AN.vermelho} />
      </svg>
      <svg viewBox="0 0 24 64" className="absolute top-[40%] right-[1.5%] w-7 rotate-12">
        <StreamerShape stroke={AN.ouroVelho} />
      </svg>
      <svg viewBox="0 -14 52 62" className="absolute bottom-[18%] left-[1%] w-12">
        <PopperShape open />
      </svg>
      <svg viewBox="0 0 44 56" className="absolute bottom-[10%] right-[1%] w-12 rotate-12 kh-float kh-float-late">
        <PartyHatShape />
      </svg>
      <svg viewBox="0 0 40 72" className="absolute top-[16%] right-[1%] w-10 kh-float kh-float-late">
        <BalloonShape fill={TURQUESA} />
      </svg>
    </div>
  );
}

export type KidsAnoNovoPiece =
  | { piece: "sky"; variant: "hero" | "shell" }
  | { piece: "hill"; variant: "hero" | "shell" }
  | { piece: "garland"; className?: string }
  | { piece: "treats" };

export default function KidsAnoNovoArt(props: KidsAnoNovoPiece) {
  switch (props.piece) {
    case "sky":
      return <Sky variant={props.variant} />;
    case "hill":
      return <Hill variant={props.variant} />;
    case "garland":
      return <Garland className={props.className} />;
    case "treats":
      return <Treats />;
  }
}
