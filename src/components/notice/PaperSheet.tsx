import type { CSSProperties, ReactNode } from "react";
import { categoryColor } from "../../lib/categories";
import type { Category } from "../../types";
import classes from "./PaperSheet.module.css";

interface Props {
  children: ReactNode;
  /** Any fixed text (a bench id): decides how this paper is held and creased, so notices are not copies of each other */
  seed: string;
  /** The color of the push pin */
  category?: Category;
  className?: string;
}

/** A small stable number from a text. */
export const hashOf = (text: string) => [...text].reduce((hash, letter) => (hash * 31 + letter.charCodeAt(0)) >>> 0, 7);

const CREASES = [
  { "--crease-angle": "90deg", "--crease-at": "48%" },
  { "--crease-angle": "0deg", "--crease-at": "42%" },
  { "--crease-at": "140%" }, // no crease
  { "--crease-angle": "2deg", "--crease-at": "61%" },
  { "--crease-at": "140%" },
];

/** A sheet of paper on the board: texture, a soft crease, and a push pin in the color of its category (or a bit of tape). */
export default function PaperSheet({ children, seed, category, className }: Props) {
  const hash = hashOf(seed);
  const isTaped = hash % 4 === 0;
  return (
    <div className={[classes.paper, className].filter(Boolean).join(" ")} style={CREASES[hash % CREASES.length] as CSSProperties}>
      {isTaped ? <span className={classes.tape} /> : <span className={classes.pushPin} style={{ color: categoryColor(category ?? "other") }} />}
      {children}
    </div>
  );
}
