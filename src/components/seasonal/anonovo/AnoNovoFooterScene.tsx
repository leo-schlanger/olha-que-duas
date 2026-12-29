import { useLocation } from "react-router-dom";
import { AN, BurstShape, FluteShape, PartyHatShape, SkylineShape } from "./art";
import "./anonovo.css";

/**
 * Footer: a pair of flutes (party hats on /kids) in the corner above the logo, fireworks falling from
 * the top edge and the city by the river under the credit line. Everything is
 * placed in px inside the footer's own paddings, never by % of its height (that
 * lands on text when the columns wrap).
 */
const AnoNovoFooterScene = () => {
  const kids = useLocation().pathname.startsWith("/kids");
  return (
  <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    {/* bottom of both stays above the footer's pt-12/md:pt-16 */}
    <div className="absolute left-3 top-1.5 flex md:left-5 md:top-2">
      {kids ? (
        <>
          <svg viewBox="0 0 44 56" className="w-7 -rotate-6 md:w-9">
            <PartyHatShape fill={AN.vermelho} />
          </svg>
          <svg viewBox="0 0 44 56" className="w-6 rotate-6 md:w-8">
            <PartyHatShape fill={AN.dourado} band={AN.vermelho} />
          </svg>
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 64" className="w-[15px] rotate-[10deg] md:w-[19px]">
            <FluteShape />
          </svg>
          <svg viewBox="0 0 24 64" className="w-[15px] -rotate-[10deg] md:w-[19px]">
            <FluteShape />
          </svg>
        </>
      )}
    </div>
    <svg viewBox="0 96 200 104" className="an-burst absolute right-2 top-0 w-[84px] md:right-8 md:w-[112px]">
      <BurstShape />
    </svg>
    <svg
      viewBox="0 96 200 104"
      className="an-burst absolute right-[92px] top-0 w-[60px] md:right-[150px] md:w-[84px]"
      style={{ animationDelay: "1.2s" }}
    >
      <BurstShape color={AN.prata} rays={14} />
    </svg>
    {/* pb-20/md:pb-24 leaves 80/96 px free under the credit line; the whole city, centred */}
    <svg viewBox="0 14 1440 150" className="absolute bottom-0 left-1/2 h-14 w-[538px] max-w-none -translate-x-1/2 md:h-[76px] md:w-[730px]">
      <SkylineShape />
    </svg>
  </div>
  );
};

export default AnoNovoFooterScene;
