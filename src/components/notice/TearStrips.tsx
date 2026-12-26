import { useRef } from "react";
import classes from "./TearStrips.module.css";

const STRIPS = 7;
/** The order in which strips go missing, so the gaps look torn by people */
const TEAR_ORDER = [2, 5, 0, 3, 6, 1];

const tornStrips = (onWayCount: number) => TEAR_ORDER.slice(0, onWayCount);

/** The row of tear-off strips at the bottom of a notice, only drawn: one is missing for each person on their way. */
export function TearStrips({ onWayCount }: { onWayCount: number }) {
  const torn = tornStrips(onWayCount);
  return (
    <span className={classes.strips} aria-hidden="true">
      {Array.from({ length: STRIPS }, (_, index) => (
        <span key={index} className={classes.strip} data-torn={torn.includes(index) || undefined}>
          אני בדרך
        </span>
      ))}
    </span>
  );
}

interface TearOffProps {
  onWayCount: number;
  /** The user already tore one, or it is being saved */
  isDisabled: boolean;
  onTear: () => void;
}

/** The same strips on an open notice: tearing one says "I'm on my way". One button for the keyboard, any strip for a finger. */
export function TearOffStrips({ onWayCount, isDisabled, onTear }: TearOffProps) {
  const rowRef = useRef<HTMLButtonElement>(null);
  const torn = tornStrips(onWayCount);

  /** The strip that was tapped falls (or the first one that is left, when it was the keyboard) */
  function tear(target: EventTarget) {
    const tapped = (target as HTMLElement).closest<HTMLElement>("[data-strip]:not([data-torn])");
    const strip = tapped ?? rowRef.current?.querySelector<HTMLElement>("[data-strip]:not([data-torn])");
    if (strip && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      strip.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: "rotate(8deg) translateY(6px)", offset: 0.3 },
          { transform: "rotate(-22deg) translate(24px, 220px)", opacity: 0 },
        ],
        { duration: 750, easing: "ease-in" }
      );
    }
    onTear();
  }

  return (
    <button ref={rowRef} type="button" className={`${classes.strips} ${classes.big}`} disabled={isDisabled} onClick={(event) => tear(event.target)} aria-label="אני בדרך">
      {Array.from({ length: STRIPS }, (_, index) => (
        <span key={index} className={classes.strip} data-strip data-torn={torn.includes(index) || undefined} aria-hidden="true">
          אני בדרך
        </span>
      ))}
    </button>
  );
}
