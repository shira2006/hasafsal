import { Button, Stack } from "@mantine/core";
import ActionDialog from "./ActionDialog";

interface Props {
  /** The answer: true = something is left (update the bench), false = the bench is empty (remove it) */
  onAnswer: (somethingIsLeft: boolean) => void;
  onClose: () => void;
}

/** After "לקחתי": asks whether anything is left on the bench. */
export default function LeftoverDialog({ onAnswer, onClose }: Props) {
  return (
    <ActionDialog title="תתחדש/י! נשאר משהו על הספסל?" cancelLabel="ביטול" onClose={onClose}>
      <Stack gap={10}>
        <Button color="sage" size="lg" onClick={() => onAnswer(false)}>
          לא, הספסל ריק
        </Button>
        <Button color="butter" size="lg" onClick={() => onAnswer(true)}>
          כן, נשאר משהו
        </Button>
      </Stack>
    </ActionDialog>
  );
}
