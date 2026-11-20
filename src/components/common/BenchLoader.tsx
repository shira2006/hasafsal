import type { CSSProperties } from "react";
import benchDrawing from "../../assets/bench-loader-paths.json";
import classes from "./BenchLoader.module.css";

// The logo bench, line by line (the same order you would draw a bench with a pencil: backrest, seat, legs, supports).
// The path data is shared with the first-paint loader in index.html (see bootLoaderPlugin in vite.config.ts).
const { viewBox, strokes: BENCH_STROKES, heart: HEART_PATH } = benchDrawing;
const VIEWBOX_WIDTH = viewBox.width;
const VIEWBOX_HEIGHT = viewBox.height;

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
        viewBox={`${viewBox.x} ${viewBox.y} ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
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
