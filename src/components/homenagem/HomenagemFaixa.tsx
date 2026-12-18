import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isHomenagemActive } from "./isHomenagemActive";

/** Black awareness ribbon with a light rim (readable on the dark strip). */
const Ribbon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
    <path
      d="M12 3.2c-2.3 0-4 1.7-4 3.9 0 1.5.8 3 1.9 4.6L5.6 19.6l2.6 1.2L12 14.4l3.8 6.4 2.6-1.2-4.3-7.9c1.1-1.6 1.9-3.1 1.9-4.6 0-2.2-1.7-3.9-4-3.9Zm0 2.1c1 0 1.8.8 1.8 1.8 0 .9-.7 2.1-1.8 3.7-1.1-1.6-1.8-2.8-1.8-3.7 0-1 .8-1.8 1.8-1.8Z"
      fill="#0b0b0c"
      stroke="#d9d3c9"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Sober mourning strip at the top of the home Hero (in flow, no header offset),
 * linking to the tribute piece. Self-expiring by siteConfig.homenagem; explicit
 * hex colours so the seasonal palettes (season.css) do not repaint it.
 */
const HomenagemFaixa = () => {
  const [active] = useState(() => isHomenagemActive(new Date()));
  if (!active) return null;
  const { label, href } = siteConfig.homenagem;
  return (
    <Link
      to={href}
      className="group mb-6 inline-flex max-w-full items-center gap-2 rounded-3xl border border-white/15 bg-[#0b0b0c] py-2 pl-2.5 pr-3 sm:gap-2.5 sm:pl-3 sm:pr-4 text-[#f3eee6] shadow-md shadow-black/20 transition-colors hover:bg-[#1a1a1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9d3c9]"
    >
      <Ribbon />
      <span className="min-w-0 text-[13px] font-semibold leading-snug sm:text-sm sm:tracking-wide">{label}</span>
      <ChevronRight
        className="h-4 w-4 shrink-0 text-[#d9d3c9] transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
};

export default HomenagemFaixa;
