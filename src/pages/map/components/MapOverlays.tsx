import { Button, Paper, Text } from "@mantine/core";
import { useMinimumVisibleTime } from "../../../hooks/common/useMinimumVisibleTime";
import BenchLoader from "../../../components/common/BenchLoader";
import classes from "./MapOverlays.module.css";

/** Once shown, the pill stays until its drawing animation has finished. */
const PILL_MIN_VISIBLE_MS = 2000;

/**
 * Small "loading benches" pill at the top of the map. Show it with `isLoading`;
 * it keeps itself on screen long enough for the bench drawing to finish.
 */
export function LoadingBenchesPill({ isLoading }: { isLoading: boolean }) {
  const isVisible = useMinimumVisibleTime(isLoading, PILL_MIN_VISIBLE_MS);
  if (!isVisible) return null;

  return (
    <Paper withBorder className={classes.loadingPill}>
      <BenchLoader size={26} once label="טוענים ספסלים..." showLabel />
    </Paper>
  );
}

/** Bar at the bottom of the map while the user places the new bench's heart. */
export function PlacingBar({ onConfirm }: { onConfirm: () => void }) {
  return (
    <Paper withBorder className={classes.placingBar} role="status">
      <Text fz="sm">גוררים את הלב, או מקישים על המפה, למקום המדויק</Text>
      <Button size="sm" onClick={onConfirm}>אישור מיקום</Button>
    </Paper>
  );
}
