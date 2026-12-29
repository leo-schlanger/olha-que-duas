import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { PartyPopper, Square, X } from "lucide-react";
import { useSeasonClock } from "../clock";
import { SparkleShape } from "./art";
import { ANONOVO_BANNER_DISMISS_KEY, daysToNewYear, getAnoNovoPhase, type AnoNovoPhase } from "./isAnoNovoActive";
import { mayMoveOn, prefersReducedMotion, rememberShowChoice, setShow, setStrip, useShow } from "./showStore";
import "./anonovo.css";

type Copy = { label: string; labelShort: string; short: string; long: string };

const days = (n: number) => (n === 1 ? "Falta 1 dia" : `Faltam ${n} dias`);

/** PT-PT copy per phase. From 31 Dec on nothing counts down. */
export function anoNovoCopy(area: "site" | "kids", phase: AnoNovoPhase, n: number): Copy {
  if (area === "kids") {
    switch (phase) {
      case "countdown":
        return { label: "Vem aí 2027!", labelShort: "2027!", short: `${days(n)}!`, long: `${days(n)} para o Ano Novo!` };
      case "vespera":
        return { label: "É hoje!", labelShort: "É hoje!", short: "Esta noite chega 2027!", long: "Esta noite chega o ano de 2027!" };
      default:
        return { label: "Feliz 2027!", labelShort: "Feliz 2027!", short: "Viva o Ano Novo!", long: "Viva o Ano Novo! Vamos brincar?" };
    }
  }
  switch (phase) {
    case "countdown":
      return {
        label: "Rumo a 2027",
        labelShort: "Rumo a 2027",
        short: days(n),
        long: `${days(n)} para o Ano Novo. Entre em 2027 com a nossa música.`,
      };
    case "vespera":
      return {
        label: "31 dez · Passagem de ano",
        labelShort: "É hoje",
        short: "Boa passagem de ano!",
        long: "Boa passagem de ano, com quem mais gosta e a nossa música.",
      };
    default:
      return {
        label: "Ano Novo",
        labelShort: "Ano Novo",
        short: "Feliz 2027!",
        long: "Feliz 2027, de coração, do Olha que Duas.",
      };
  }
}

const BUTTON =
  "shrink-0 flex h-10 w-10 items-center justify-center rounded-full text-[#fbf4e4]/85 hover:text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f2c14e] transition-colors";

const AnoNovoBanner = ({ onClose }: { onClose: () => void }) => {
  const { pathname } = useLocation();
  const { playing } = useShow();
  // Re-render on their own at midnight, with the tab left open.
  const phase = useSeasonClock(getAnoNovoPhase);
  const left = useSeasonClock(daysToNewYear);
  const area = pathname.startsWith("/kids") ? "kids" : "site";
  const copy = anoNovoCopy(area, phase, left);
  const canPlay = !prefersReducedMotion() && mayMoveOn(pathname);
  const toggleLabel = playing ? "Parar a animação de Ano Novo" : "Repetir a animação de Ano Novo";

  // The show needs its stop button on screen (AnoNovoOverlay).
  useEffect(() => {
    setStrip(true);
    return () => setStrip(false);
  }, []);

  const dismiss = () => {
    onClose();
    try {
      sessionStorage.setItem(ANONOVO_BANNER_DISMISS_KEY, "1");
    } catch {
      /* private mode: banner just closes for this view */
    }
  };

  const toggle = () => {
    rememberShowChoice(!playing);
    setShow(!playing);
  };

  return (
    <div className="an-banner relative h-10 overflow-hidden text-[#fbf4e4]">
      <div className="container mx-auto h-full px-3 sm:px-6 flex items-center gap-1 sm:gap-3">
        <p className="flex-1 min-w-0 flex items-center justify-center gap-2 sm:gap-3 whitespace-nowrap">
          <svg viewBox="0 0 24 24" className="h-[15px] w-[15px] shrink-0" aria-hidden="true">
            <SparkleShape />
          </svg>
          <span
            className={
              area === "kids"
                ? "font-kids font-extrabold text-[13px] text-[#f2c14e]"
                : "font-sans font-bold text-[10.5px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#f2c14e]"
            }
          >
            <span className="sm:hidden">{copy.labelShort}</span>
            <span className="hidden sm:inline">{copy.label}</span>
          </span>
          <span
            className={
              area === "kids"
                ? "font-kids font-semibold text-[13px] truncate"
                : "font-display italic font-semibold text-[16px] sm:text-[17px] leading-none truncate py-0.5 [font-variant-numeric:lining-nums]"
            }
          >
            <span className="sm:hidden">{copy.short}</span>
            <span className="hidden sm:inline">{copy.long}</span>
          </span>
          <svg viewBox="0 0 24 24" className="hidden sm:block h-[15px] w-[15px] shrink-0" aria-hidden="true">
            <SparkleShape />
          </svg>
        </p>
        {canPlay && (
          <button type="button" onClick={toggle} className={BUTTON} aria-label={toggleLabel} title={toggleLabel}>
            {playing ? <Square className="h-3.5 w-3.5" fill="currentColor" /> : <PartyPopper className="h-4 w-4" />}
          </button>
        )}
        <button
          type="button"
          onClick={dismiss}
          className={`${BUTTON} -mr-2`}
          aria-label="Fechar mensagem de Ano Novo"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default AnoNovoBanner;
