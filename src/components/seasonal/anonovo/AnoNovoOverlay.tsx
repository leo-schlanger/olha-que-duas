import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useSeasonClock } from "./clock";
import { ANONOVO_BANNER_DISMISS_KEY, getAnoNovoPhase } from "./isAnoNovoActive";
import { mayMoveOn, prefersReducedMotion, setShow, showOffThisSession, useShow } from "./showStore";
import "./anonovo.css";

/** The strip carries the stop button: without it nothing starts by itself. */
function mayAutoplay() {
  if (prefersReducedMotion() || showOffThisSession()) return false;
  try {
    return sessionStorage.getItem(ANONOVO_BANNER_DISMISS_KEY) !== "1";
  } catch {
    return true;
  }
}

/**
 * Confetti over the whole site for ~18 s after load, again at midnight on
 * 1 Jan if the tab is open, and whenever the strip button asks. While it plays,
 * <html data-an-show> lets the fireworks of the scenes move too. Fixed,
 * pointer-events-none, aria-hidden, transform/opacity only: no layout shift.
 */
const AnoNovoOverlay = () => {
  const { pathname } = useLocation();
  const { playing, run } = useShow();
  const phase = useSeasonClock(getAnoNovoPhase);
  const lastPhase = useRef(phase);
  const live = playing && mayMoveOn(pathname);

  useEffect(() => {
    if (mayAutoplay()) setShow(true);
    return () => setShow(false);
  }, []);

  useEffect(() => {
    if (lastPhase.current !== phase && phase === "anoNovo" && mayAutoplay()) setShow(true);
    lastPhase.current = phase;
  }, [phase]);

  useEffect(() => {
    if (!live) return;
    const root = document.documentElement;
    root.dataset.anShow = "on";
    return () => {
      delete root.dataset.anShow;
    };
  }, [live]);

  if (!live) return null;

  return (
    <div
      key={run}
      className="an-confetti"
      aria-hidden="true"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setShow(false);
      }}
    >
      <div className="an-confetti-layer an-confetti-a" />
      <div className="an-confetti-layer an-confetti-b" />
      <div className="an-confetti-layer an-confetti-c" />
    </div>
  );
};

export default AnoNovoOverlay;
