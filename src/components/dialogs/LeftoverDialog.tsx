import { Anchor, Button, Modal, Stack } from "@mantine/core";

interface Props {
  /** The answer: true = something is left (update the bench), false = the bench is empty (remove it) */
  onAnswer: (somethingIsLeft: boolean) => void;
  onClose: () => void;
}

/** After "לקחתי": asks whether anything is left on the bench. */
export default function LeftoverDialog({ onAnswer, onClose }: Props) {
  return (
    <Modal opened onClose={onClose} title="תתחדש/י! נשאר משהו על הספסל?" withCloseButton={false} size={380}>
      <Stack gap={14}>
        <Stack gap={10}>
          <Button color="sage" size="lg" onClick={() => onAnswer(false)}>לא, הספסל ריק</Button>
          <Button color="butter" size="lg" onClick={() => onAnswer(true)}>כן, נשאר משהו</Button>
        </Stack>
        <Anchor component="button" type="button" fz={15} onClick={onClose}>ביטול</Anchor>
      </Stack>
    </Modal>
  );
}
