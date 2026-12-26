import { categoryInfo } from "../../lib/categories";
import type { Category } from "../../types";

/** The line icon of a category, in the current text color. */
export default function CategoryIcon({ category, size = 20 }: { category: Category; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={categoryInfo(category).icon} />
    </svg>
  );
}
