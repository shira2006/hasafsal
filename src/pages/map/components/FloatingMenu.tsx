import { ActionIcon, Stack } from "@mantine/core";
import { HeartIcon, LocateIcon, PlusIcon } from "../../../components/common/icons";
import classes from "./FloatingMenu.module.css";

interface Props {
  /** The "+" button is hidden while the add flow is open */
  showAddButton: boolean;
  onAdd: () => void;
  onNearestBench: () => void;
  onRecenter: () => void;
}

/** Floating buttons over the map: add a bench here (+), the nearest bench (heart), and center on my location. */
export default function FloatingMenu({ showAddButton, onAdd, onNearestBench, onRecenter }: Props) {
  return (
    <Stack className={classes.menu} gap={12} align="flex-end">
      {showAddButton && (
        <ActionIcon variant="filled" color="peach" size={50} radius="50%" c="ink" onClick={onAdd} aria-label="הוספת ספסל במיקום שלי" title="הוספת ספסל כאן">
          <PlusIcon />
        </ActionIcon>
      )}
      <ActionIcon color="pink" size={50} radius="50%" onClick={onNearestBench} aria-label="הספסל הקרוב אליי" title="הספסל הקרוב אליי">
        <HeartIcon size={24} />
      </ActionIcon>
      <ActionIcon size={50} radius="50%" onClick={onRecenter} aria-label="המיקום שלי" title="המיקום שלי">
        <LocateIcon />
      </ActionIcon>
    </Stack>
  );
}
