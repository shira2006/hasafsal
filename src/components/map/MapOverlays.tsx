import { Button, Paper, Text } from "@mantine/core";
import BenchLoader from "../common/BenchLoader";
import classes from "./MapOverlays.module.css";

/** Small "loading benches" pill at the top of the map. The bench drawing always finishes once shown. */
export function LoadingBenchesPill() {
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
      <Text fz={15}>גוררים את הלב, או מקישים על המפה, למקום המדויק</Text>
      <Button size="sm" onClick={onConfirm}>אישור מיקום</Button>
    </Paper>
  );
}
