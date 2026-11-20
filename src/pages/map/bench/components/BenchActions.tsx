import { Button, Group, Stack } from "@mantine/core";
import type { BenchAction, Item } from "../../../../types";
import { useAsyncAction } from "../../../../hooks/common/useAsyncAction";
import { SadFaceIcon } from "../../../../components/common/icons";
import classes from "./BenchSheet.module.css";

interface Props {
  bench: Item;
  onTook: BenchAction;
  onAdded: BenchAction;
  onMissing: BenchAction;
}

/**
 * The three actions, stuck to the bottom of the sheet:
 * "לקחתי" (took, the main action), "הוספתי לספסל" (added, the bench stays) and "זה לא כאן" (not here).
 * All are disabled while one is running.
 */
export default function BenchActions({ bench, onTook, onAdded, onMissing }: Props) {
  const { run, isRunning: isBusy } = useAsyncAction((action: BenchAction) => action(bench));

  return (
    <Stack className={classes.actions} gap={8}>
      <Button className={classes.tookButton} color="sage" size="lg" fullWidth disabled={isBusy} onClick={() => run(onTook)}>
        לקחתי ✔
      </Button>
      <Group grow gap={8}>
        <Button className={classes.secondaryAction} color="sky" disabled={isBusy} onClick={() => run(onAdded)}>
          הוספתי לספסל
        </Button>
        <Button
          className={classes.secondaryAction}
          color="peach"
          disabled={isBusy}
          onClick={() => run(onMissing)}
          leftSection={<SadFaceIcon />}
        >
          זה לא כאן
        </Button>
      </Group>
    </Stack>
  );
}
