import { UnstyledButton } from "@mantine/core";
import type { CSSProperties } from "react";
import { CATEGORIES, categoryColor } from "../../lib/categories";
import type { Category } from "../../types";
import CategoryIcon from "../common/CategoryIcon";
import classes from "./CategoryChips.module.css";

interface Props {
  selected: Category[];
  onToggle: (category: Category) => void;
  /** How many there are of each (the filter). Without it, no numbers. */
  counts?: Partial<Record<Category, number>>;
  /** No more can be chosen: the ones that are not selected are disabled */
  isFull?: boolean;
}

/** The categories as buttons that turn on and off: in the filter and in the form. */
export default function CategoryChips({ selected, onToggle, counts, isFull = false }: Props) {
  return (
    <div className={classes.chips}>
      {CATEGORIES.map(({ id, label }) => {
        const isSelected = selected.includes(id);
        return (
          <UnstyledButton
            key={id}
            className={classes.chip}
            style={{ "--chip-color": categoryColor(id) } as CSSProperties}
            aria-pressed={isSelected}
            disabled={isFull && !isSelected}
            onClick={() => onToggle(id)}
          >
            <CategoryIcon category={id} size={18} />
            {label}
            {counts && <span className={classes.count}>{counts[id] ?? 0}</span>}
          </UnstyledButton>
        );
      })}
    </div>
  );
}
