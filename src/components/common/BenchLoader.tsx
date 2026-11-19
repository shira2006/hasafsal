import type { CSSProperties } from "react";
import classes from "./BenchLoader.module.css";

// The logo bench, line by line (the same order you would draw a bench with a pencil)
const BENCH_STROKES = [
  "M34 34 L286 30 L288 92 L36 96 Z", // backrest
  "M37 38 L283 34",
  "M38 92 L285 88",
  "M22 112 L298 108 L304 132 L20 138 Z", // seat
  "M26 116 L296 112",
  "M52 138 L46 178", // legs
  "M268 136 L274 178",
  "M50 96 L52 112", // supports
  "M270 92 L268 110",
];
const HEART_PATH =
  "M286 62 C274 53 266 46 266 37 C266 31 271 27 276 27 C280 27 284 29 286 33 C288 29 292 27 296 27 C301 27 306 31 306 37 C306 46 298 53 286 62 Z";
const VIEWBOX_WIDTH = 324;
const VIEWBOX_HEIGHT = 168;

interface Props {
  /** Drawing height in pixels */
  size?: number;
  /** Text for screen readers; with `showLabel` also shown next to the drawing */
  label?: string;
  showLabel?: boolean;
  /** Draw once and stay complete (instead of looping). For an indicator shown for a limited time. */
  once?: boolean;
}

/**
 * Loading indicator: the bench is drawn stroke by stroke, again and again (or once, with `once`).
 * With reduced motion, a finished bench is shown.
 */
export default function BenchLoader({ size = 40, label = "טוענים", showLabel = false, once = false }: Props) {
  // Keep the line roughly the same thickness in pixels, whatever the size
  const strokeWidth = Math.max(4, (VIEWBOX_HEIGHT / size) * 1.7);
  return (
    <span className={classes.loader} data-once={once || undefined} role="status" aria-label={label}>
      <svg
        viewBox={`0 20 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        height={size}
        width={(size * VIEWBOX_WIDTH) / VIEWBOX_HEIGHT}
        aria-hidden="true"
        style={{ "--stroke-width": strokeWidth } as CSSProperties}
      >
        {BENCH_STROKES.map((path, index) => (
          <path key={index} className={classes.stroke} d={path} pathLength={1} style={{ "--stroke-index": index } as CSSProperties} />
        ))}
        <path className={classes.heart} d={HEART_PATH} />
      </svg>
      {showLabel && <span className={classes.label}>{label}</span>}
    </span>
  );
}
