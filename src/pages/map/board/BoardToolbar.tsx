import { Button, Popover, UnstyledButton } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import CategoryIcon from "../../../components/common/CategoryIcon";
import CategoryChips from "../../../components/form/CategoryChips";
import { FilterIcon } from "../../../components/common/icons";
import { BOARD_RADIUS_M, type BoardSort, DISTANCES_M } from "../../../lib/boardList";
import { categoryColor, categoryInfo } from "../../../lib/categories";
import { formatDistance } from "../../../lib/geo";
import type { View } from "../../../hooks/routing/useView";
import { clearFilter, setMaxMeters, setSort, toggleCategory, useBoardFilter } from "../../../stores/boardFilterStore";
import { useChosenPlace, useUserPosition } from "../../../stores/userLocationStore";
import type { useBoardBenches } from "../hooks/useBoardBenches";
import classes from "./BoardToolbar.module.css";

const SORTS: { id: BoardSort; label: string }[] = [
  { id: "near", label: "הכי קרוב" },
  { id: "new", label: "הכי חדש" },
];

interface Props {
  board: ReturnType<typeof useBoardBenches>;
  view: View;
}

/** The row under the top bar: what to show (both views), and in what order (the board only). */
export default function BoardToolbar({ board, view }: Props) {
  const { categories, maxMeters, sort } = useBoardFilter();
  const [isOpen, { toggle, close }] = useDisclosure();
  const hasGps = useUserPosition() !== null;
  const isFromAddress = useChosenPlace() !== null && !hasGps;
  const isFiltered = categories.length > 0 || maxMeters !== BOARD_RADIUS_M;

  return (
    <div className={classes.toolbar}>
      <Popover opened={isOpen} onChange={(opened) => !opened && close()} position="bottom-start" width={340} shadow="md" trapFocus returnFocus zIndex={900}>
        <Popover.Target>
          <Button variant="default" size="sm" className={classes.filterButton} data-on={isFiltered || undefined} leftSection={<FilterIcon />} onClick={toggle}>
            סינון לפי
          </Button>
        </Popover.Target>
        <Popover.Dropdown className={classes.dropdown}>
          <h2 className={classes.heading}>מה מחפשים?</h2>
          <CategoryChips selected={categories} onToggle={toggleCategory} counts={board.counts} />
          <h2 className={classes.heading}>{isFromAddress ? "כמה רחוק מהכתובת?" : "כמה רחוק מהמיקום הנוכחי?"}</h2>
          <Choice options={DISTANCES_M.map((meters) => ({ id: meters, label: `עד ${formatDistance(meters)}` }))} value={maxMeters} onChange={setMaxMeters} label="מרחק" />
          <div className={classes.dropdownActions}>
            <Button size="sm" onClick={close}>
              {board.shown.length === 0 ? "אין כאלה כרגע" : board.shown.length === 1 ? "להראות מודעה אחת" : `להראות ${board.shown.length} מודעות`}
            </Button>
            {isFiltered && (
              <Button size="sm" variant="subtle" color="ink" onClick={clearFilter}>
                ניקוי
              </Button>
            )}
          </div>
        </Popover.Dropdown>
      </Popover>

      {/* What is filtered right now; a tap removes it */}
      <div className={classes.active}>
        {categories.map((category) => (
          <UnstyledButton key={category} className={classes.activeChip} style={{ background: categoryColor(category) }} onClick={() => toggleCategory(category)} aria-label={`להסיר את הסינון: ${categoryInfo(category).label}`}>
            <CategoryIcon category={category} size={16} />
            {categoryInfo(category).label} ×
          </UnstyledButton>
        ))}
      </div>

      {view === "board" && <Choice options={SORTS} value={sort} onChange={setSort} label="סדר המודעות" />}
    </div>
  );
}

interface ChoiceProps<T> {
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}

/** A few options in a row, one of them chosen. */
function Choice<T extends string | number>({ options, value, onChange, label }: ChoiceProps<T>) {
  return (
    <fieldset className={classes.choice} aria-label={label}>
      {options.map((option) => (
        <UnstyledButton key={option.id} className={classes.option} aria-pressed={option.id === value} onClick={() => onChange(option.id)}>
          {option.label}
        </UnstyledButton>
      ))}
    </fieldset>
  );
}
