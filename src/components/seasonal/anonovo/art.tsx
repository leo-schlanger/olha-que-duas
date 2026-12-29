/**
 * Original New Year illustrations for Olha que Duas (palette measured on the
 * client's medallion logo): fireworks, sparkles, midnight clock, flutes, the
 * waterfront skyline and, for Kids only, balloons, party hats and poppers.
 */

export const AN = {
  preto: "#14100e",
  noite: "#2a070c",
  bordo: "#3f0a0f",
  bordoVivo: "#790d14",
  vermelho: "#b3121b",
  dourado: "#f2c14e",
  douradoClaro: "#fadf82",
  ouroVelho: "#cfab56",
  prata: "#c9c8c4",
  champanhe: "#fbf4e4",
} as const;

/**
 * Firework in a 200×200 box: two rings of rays that droop a little (gravity),
 * each ending in a spark. Deterministic, no randomness.
 */
export function BurstShape({
  color = AN.dourado,
  tip = AN.champanhe,
  rays = 18,
}: {
  color?: string;
  tip?: string;
  rays?: number;
}) {
  const ring = (n: number, r0: number, r1: number, shift: number) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + shift) / n) * Math.PI * 2;
      const len = r1 * (i % 2 ? 0.86 : 1);
      const x = (r: number) => +(100 + Math.cos(a) * r).toFixed(1);
      const y = (r: number, g: number) => +(96 + Math.sin(a) * r + g).toFixed(1);
      return { d: `M${x(r0)} ${y(r0, 0)}Q${x(len * 0.65)} ${y(len * 0.65, 0)} ${x(len)} ${y(len, len * 0.09)}`, cx: x(len), cy: y(len, len * 0.09) };
    });
  const outer = ring(rays, 26, 88, 0);
  const inner = ring(Math.round(rays * 0.6), 10, 48, 0.5);
  return (
    <g fill="none" strokeLinecap="round">
      <g stroke={color}>
        {outer.map((p, i) => (
          <path key={i} d={p.d} strokeWidth={1.7} opacity={0.85} />
        ))}
        {inner.map((p, i) => (
          <path key={i} d={p.d} strokeWidth={1.3} opacity={0.65} />
        ))}
      </g>
      <g fill={tip}>
        {outer.map((p, i) => (
          <circle key={i} cx={p.cx} cy={p.cy} r={i % 2 ? 1.7 : 2.5} />
        ))}
        {inner.map((p, i) => (
          <circle key={i} cx={p.cx} cy={p.cy} r={1.4} />
        ))}
        <circle cx={100} cy={96} r={3} />
      </g>
    </g>
  );
}

/** Four-point sparkle in a 24×24 box. */
export function SparkleShape({ fill = AN.dourado }: { fill?: string }) {
  return <path d="M12 1Q13.2 10.8 23 12 13.2 13.2 12 23 10.8 13.2 1 12 10.8 10.8 12 1Z" fill={fill} />;
}

/** Clock at one minute to midnight in a 64×64 box. `face` draws a smile (Kids). */
export function ClockShape({ face = false }: { face?: boolean }) {
  return (
    <g strokeLinecap="round">
      <circle cx={32} cy={32} r={29} fill={AN.champanhe} stroke={AN.ouroVelho} strokeWidth={5} />
      <circle cx={32} cy={32} r={24.5} fill="none" stroke={AN.ouroVelho} strokeWidth={0.8} />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={i % 3 === 0 ? "M32 10v5" : "M32 10.5v2.5"}
          stroke={AN.preto}
          strokeWidth={i % 3 === 0 ? 2.4 : 1.4}
          transform={`rotate(${i * 30} 32 32)`}
        />
      ))}
      <path d="M32 32V20" stroke={AN.preto} strokeWidth={3.2} transform="rotate(-2 32 32)" />
      <path d="M32 32V14.5" stroke={AN.vermelho} strokeWidth={2} transform="rotate(-9 32 32)" />
      <circle cx={32} cy={32} r={2.6} fill={AN.preto} />
      {face && (
        <g>
          <circle cx={23.5} cy={36} r={2.3} fill={AN.preto} />
          <circle cx={40.5} cy={36} r={2.3} fill={AN.preto} />
          <path d="M25 43q7 6 14 0" fill="none" stroke={AN.preto} strokeWidth={2.2} />
        </g>
      )}
    </g>
  );
}

/** Champagne flute in a 24×64 box (adult site only). */
export function FluteShape() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.6 16h10.8c.2 9-1.2 17-5.4 20-4.2-3-5.6-11-5.4-20Z" fill={AN.dourado} opacity={0.9} />
      <path
        d="M6.5 5h11c1 15 .3 27-5.5 31C6.2 32 5.5 20 6.5 5ZM12 36v21M5.5 59q6.5-4 13 0Z"
        fill="none"
        stroke={AN.champanhe}
        strokeWidth={1.4}
      />
      <g fill={AN.champanhe}>
        <circle cx={10.5} cy={27} r={0.9} />
        <circle cx={13.5} cy={22} r={0.9} />
        <circle cx={11} cy={18.5} r={0.8} />
      </g>
    </g>
  );
}

// Waterfront blocks: x, width, height. Lit windows come from the same numbers.
const BLOCKS: Array<[number, number, number]> = [
  [0, 46, 44], [46, 30, 62], [76, 52, 36], [128, 28, 54], [156, 44, 40], [200, 34, 28], [234, 40, 20],
  [1166, 38, 22], [1204, 42, 34], [1246, 30, 58], [1276, 48, 40], [1324, 26, 68], [1350, 50, 46], [1400, 40, 56],
];
const DECK = 118;

/** City by the river with a lit suspension bridge, 1440×200 (night silhouette). */
export function SkylineShape() {
  const hangers = Array.from({ length: 19 }, (_, i) => {
    const t = (i + 1) / 20;
    return { x: 500 + t * 440, y: 30 + 4 * t * (1 - t) * 74 };
  });
  return (
    <g>
      <path d="M0 128V96Q90 74 190 92T330 112L360 128ZM1080 128Q1150 98 1250 90T1440 84V128Z" fill={AN.noite} />
      <g fill={AN.preto}>
        {BLOCKS.map(([x, w, h]) => (
          <rect key={x} x={x} y={128 - h} width={w} height={h} />
        ))}
      </g>
      <g fill={AN.dourado}>
        {BLOCKS.flatMap(([x, w, h], b) =>
          Array.from({ length: Math.floor(w / 9) * Math.floor(h / 12) }, (_, i) => {
            const cols = Math.floor(w / 9);
            if ((i * 7 + b * 3) % 5 > 1) return null;
            return <rect key={`${b}-${i}`} x={x + 4 + (i % cols) * 9} y={128 - h + 5 + Math.floor(i / cols) * 12} width={2.6} height={4} opacity={0.8} />;
          }),
        )}
      </g>
      {/* bridge: cables in gold light, towers and deck in black */}
      <g fill="none" stroke={AN.ouroVelho}>
        <path d="M270 116Q420 100 500 30Q720 178 940 30Q1020 100 1170 116" strokeWidth={2.4} />
        {hangers.map((h) => (
          <path key={h.x} d={`M${h.x} ${h.y.toFixed(1)}V${DECK}`} strokeWidth={0.9} opacity={0.7} />
        ))}
        {[330, 370, 410, 450].flatMap((x, i) => {
          const y = [109, 99, 83, 63][i];
          return [x, 1440 - x].map((px) => <path key={px} d={`M${px} ${y}V${DECK}`} strokeWidth={0.9} opacity={0.7} />);
        })}
      </g>
      <g fill={AN.preto} stroke={AN.ouroVelho} strokeWidth={1.2}>
        <path d="M493 24h14V150H493ZM933 24h14V150H933Z" />
        <rect x={236} y={DECK - 3} width={968} height={7} />
      </g>
      <g fill={AN.douradoClaro}>
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={250 + i * 40.9} cy={DECK - 5} r={2} />
        ))}
        <circle cx={500} cy={21} r={3.2} />
        <circle cx={940} cy={21} r={3.2} />
      </g>
      {/* river with the lights on it */}
      <rect x={0} y={128} width={1440} height={72} fill={AN.preto} />
      <g strokeLinecap="round" strokeWidth={2}>
        {Array.from({ length: 58 }, (_, i) => {
          const x = (i * 149) % 1440;
          const y = 136 + ((i * 31) % 56);
          return <path key={i} d={`M${x} ${y}h${12 + ((i * 13) % 26)}`} stroke={i % 5 === 0 ? AN.prata : i % 4 === 0 ? AN.vermelho : AN.dourado} opacity={0.22 + (i % 4) * 0.13} />;
        })}
      </g>
    </g>
  );
}

/* ── Kids only ── */

/** Balloon in a 40×72 box with its string. */
export function BalloonShape({ fill = AN.dourado }: { fill?: string }) {
  return (
    <g strokeLinecap="round">
      <path d="M20 45q-6 8 0 14t-1 12" fill="none" stroke={AN.prata} strokeWidth={1.5} />
      <path d="M20 3c10 0 16 8 16 18 0 11-9 21-16 21S4 32 4 21C4 11 10 3 20 3Z" fill={fill} />
      <path d="M20 41l4 5h-8Z" fill={fill} />
      <ellipse cx={13} cy={14} rx={3.4} ry={6} fill="#fff" opacity={0.5} transform="rotate(24 13 14)" />
    </g>
  );
}

/** Striped party hat in a 44×56 box. */
export function PartyHatShape({ fill = AN.preto, band = AN.dourado }: { fill?: string; band?: string }) {
  return (
    <g strokeLinejoin="round">
      <path d="M22 9 39 48Q22 55 5 48Z" fill={fill} />
      <path d="M17.2 20 28 23l2.6 6L14 27.5ZM11 34l22.6 2 2.6 6L8.4 40Z" fill={band} />
      <path d="M5 48Q22 55 39 48" fill="none" stroke={AN.prata} strokeWidth={4} strokeLinecap="round" />
      <circle cx={22} cy={8} r={5.5} fill={band} />
    </g>
  );
}

/** Party popper in a 48×48 box; `open` shoots confetti up. */
export function PopperShape({ fill = AN.vermelho, open = false }: { fill?: string; open?: boolean }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {open && (
        <g>
          <path d="M26 18q-8-8 0-15M32 17q0-9 9-12M36 21q6-5 11-1" fill="none" stroke={AN.dourado} strokeWidth={2.4} />
          <g fill={AN.prata}>
            <rect x={12} y={6} width={5} height={3.5} rx={0.8} transform="rotate(20 14 8)" />
            <rect x={33} y={-5} width={5} height={3.5} rx={0.8} transform="rotate(-24 35 -3)" />
          </g>
          <circle cx={19} cy={-3} r={2.4} fill="#ff7a9c" />
          <circle cx={45} cy={11} r={2.4} fill="#4fd1c5" />
          <circle cx={29} cy={9} r={2} fill={AN.douradoClaro} />
        </g>
      )}
      <path d="M5 45 17 17Q29 20 34 31Z" fill={fill} />
      <path d="M12.2 28.3Q20 32 23.5 36.6M8.7 36.5q4 2 6 4.2" fill="none" stroke={AN.dourado} strokeWidth={2.6} />
      <ellipse cx={25.5} cy={24} rx={11} ry={4.8} fill={AN.preto} stroke={AN.dourado} strokeWidth={2} transform="rotate(41 25.5 24)" />
    </g>
  );
}

/** Curled paper streamer in a 24×64 box. */
export function StreamerShape({ stroke = AN.dourado }: { stroke?: string }) {
  return (
    <path
      d="M12 2q-9 5 0 10t0 10q-9 5 0 10t0 10q-9 5 0 10t0 10"
      fill="none"
      stroke={stroke}
      strokeWidth={4}
      strokeLinecap="round"
    />
  );
}
