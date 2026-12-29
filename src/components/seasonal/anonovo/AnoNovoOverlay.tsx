import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useSeasonClock } from "../clock";
import { getAnoNovoPhase } from "./isAnoNovoActive";
import { mayMoveOn, prefersReducedMotion, setShow, showOffThisSession, useShow } from "./showStore";
import "./anonovo.css";

const mayAutoplay = () => !prefersReducedMotion() && !showOffThisSession();

/**
 * Confetti behind the content for ~18 s after load, again at midnight on
 * 1 Jan if the tab is open, and whenever the strip button asks. While it plays,
 * <html data-an-show> lets the fireworks of the scenes move too. Only while the
 * strip is mounted: it holds the stop button (none on 404, FAQ, legal…). Fixed,
 * pointer-events-none, aria-hidden, transform/opacity only: no layout shift.
 */
const AnoNovoOverlay = () => {
  const { pathname } = useLocation();
  const { playing, run, strip } = useShow();
  const phase = useSeasonClock(getAnoNovoPhase);
  const lastPhase = useRef(phase);
  const autoplayed = useRef(false);
  const canMove = strip && mayMoveOn(pathname);
  const live = playing && canMove;

  // Once per visit, on the first page that allows it.
  useEffect(() => {
    if (!canMove || autoplayed.current) return;
    autoplayed.current = true;
    if (mayAutoplay()) setShow(true);
  }, [canMove]);

  // Strip closed, or gone while the next page loads: the show ends there.
  useEffect(() => {
    if (!strip) setShow(false);
  }, [strip]);

  useEffect(() => () => setShow(false), []);

  useEffect(() => {
    if (lastPhase.current !== phase && phase === "anoNovo" && canMove && mayAutoplay()) setShow(true);
    lastPhase.current = phase;
  }, [phase, canMove]);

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
