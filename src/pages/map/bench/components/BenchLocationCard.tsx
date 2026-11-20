import { Button, Group } from "@mantine/core";
import type { Item } from "../../../../types";
import { useBenchAddress } from "../hooks/useBenchAddress";
import BenchLoader from "../../../../components/common/BenchLoader";
import { AddressText } from "../../../../components/common/CardField";

/** Google Maps walking directions to the bench. */
const navigationUrl = (bench: Item) =>
  `https://www.google.com/maps/dir/?api=1&destination=${bench.lat},${bench.lng}&travelmode=walking`;

/** The content of the bench's location card: its address and a "navigate there" button, in one row. */
export default function BenchLocationCard({ bench }: { bench: Item }) {
  const { address, isLoading } = useBenchAddress(bench);

  return (
    <Group justify="space-between" wrap="nowrap" gap={12}>
      <AddressText>{address ?? (isLoading ? <BenchLoader size={22} label="מחפשים כתובת" /> : "הכתובת לא זמינה")}</AddressText>
      <Button component="a" href={navigationUrl(bench)} target="_blank" rel="noopener noreferrer" size="sm" color="butter">
        ניווט לשם
      </Button>
    </Group>
  );
}
