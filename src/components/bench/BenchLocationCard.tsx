import { Button, Group, Paper, Text } from "@mantine/core";
import type { Item } from "../../types";
import { useBenchAddress } from "../../hooks/useBenchAddress";
import BenchLoader from "../common/BenchLoader";
import classes from "./BenchSheet.module.css";

/** Google Maps walking directions to the bench. */
const navigationUrl = (bench: Item) =>
  `https://www.google.com/maps/dir/?api=1&destination=${bench.lat},${bench.lng}&travelmode=walking`;

/** The address of the bench and a "navigate there" button, in one row. */
export default function BenchLocationCard({ bench }: { bench: Item }) {
  const { address, isLoading } = useBenchAddress(bench);

  return (
    <Paper withBorder className={classes.card}>
      <Group justify="space-between" wrap="nowrap" gap={12}>
        <Text className={classes.address} component="div">
          {address ?? (isLoading ? <BenchLoader size={22} label="מחפשים כתובת" /> : "הכתובת לא זמינה")}
        </Text>
        <Button component="a" href={navigationUrl(bench)} target="_blank" rel="noopener noreferrer" size="sm" color="butter">
          ניווט לשם
        </Button>
      </Group>
    </Paper>
  );
}
