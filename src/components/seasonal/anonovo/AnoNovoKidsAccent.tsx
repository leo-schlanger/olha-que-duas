import { useEffect, useState } from "react";
import { AN, ClockShape, PopperShape } from "./art";
import "./anonovo.css";

const POPPERS = [
  { fill: AN.vermelho, size: "w-12 sm:w-14 md:w-16" },
  { fill: "#1d7d78", size: "w-11 sm:w-12 md:w-14" },
  { fill: "#c23a68", size: "w-12 sm:w-14 md:w-16" },
] as const;

/** Easter egg: fire the three party poppers and the clock says «Feliz 2027!». */
function Poppers() {
  const [open, setOpen] = useState<boolean[]>([false, false, false]);
  const allOpen = open.every(Boolean);

  useEffect(() => {
    if (!allOpen) return;
    const t = window.setTimeout(() => setOpen([false, false, false]), 4200);
    return () => window.clearTimeout(t);
  }, [allOpen]);

  const toggle = (i: number) => setOpen((prev) => prev.map((v, j) => (j === i ? !v : v)));

  return (
    <div className="absolute bottom-1 left-2 sm:left-6 md:left-[7%] z-20 font-kids">
      {/* clock + speech to the right of the poppers, on the hill: never over the CTAs */}
      <div className="absolute left-full bottom-0 ml-1 w-[12rem] md:w-60 pointer-events-none" role="status" aria-live="polite">
        {allOpen && (
          <div className="an-pop flex items-end gap-1">
            <svg viewBox="0 0 64 64" className="w-10 md:w-12 shrink-0" aria-hidden="true">
              <ClockShape face />
            </svg>
            <span className="mb-5 rounded-2xl rounded-bl-sm bg-white px-2.5 py-1.5 text-[13px] md:text-sm font-extrabold leading-tight whitespace-nowrap text-[#790d14] shadow-[0_4px_0_rgba(20,16,14,0.3)]">
              Pum, pum, pum!<br />Viva o Ano Novo!
            </span>
          </div>
        )}
      </div>
      <div className="flex items-end gap-0.5">
        {POPPERS.map((p, i) => (
          <button
            key={i}
            type="button"
            onClick={() => toggle(i)}
            aria-pressed={open[i]}
            aria-label={open[i] ? `Arrumar os confetes ${i + 1}` : `Lançar os confetes ${i + 1}`}
            className={`${p.size} min-h-[44px] flex items-end cursor-pointer transition-transform active:scale-95 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#14100e] rounded-lg`}
          >
            <svg viewBox="0 -14 52 62" className="w-full h-auto" aria-hidden="true">
              <PopperShape fill={p.fill} open={open[i]} />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Smiling clock, one minute to midnight, in the sky of the games hub. */
function SkyClock() {
  return (
    <div
      className="pointer-events-none absolute top-[9.5rem] right-[24%] sm:right-[20%] md:top-40 md:right-[14%] z-0 w-11 md:w-16"
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-auto">
        <ClockShape face />
      </svg>
    </div>
  );
}

const AnoNovoKidsAccent = ({ variant }: { variant: "patch" | "sky" }) =>
  variant === "patch" ? <Poppers /> : <SkyClock />;

export default AnoNovoKidsAccent;
