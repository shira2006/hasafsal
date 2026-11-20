import { Anchor, Button, Modal, Stack, Text } from "@mantine/core";
import { MESSAGES } from "../../lib/messages";
import { benchLink } from "../../lib/share";
import { useShare } from "../../hooks/useShare";
import { ShareIcon } from "../common/icons";

interface Props {
  /** The bench that was just published or updated */
  benchId: string;
  /** Thank-you title */
  message: string;
  onClose: () => void;
}

/** Right after publishing or updating: offer to share this bench. */
export default function ShareDialog({ benchId, message, onClose }: Props) {
  const { share, isSharing } = useShare();

  async function shareBench() {
    if (isSharing) return;
    const result = await share(benchLink(benchId), MESSAGES.shareTextNewBench);
    if (result === "shared" || result === "copied") onClose();
  }

  return (
    <Modal opened onClose={onClose} title={message} withCloseButton={false} size={380}>
      <Stack gap={14}>
        <Text fz={16} c="dimmed">רוצים לספר לחברים ולשכנים? שולחים להם קישור ישר לספסל הזה.</Text>
        <Button color="sky" size="lg" onClick={shareBench} disabled={isSharing} leftSection={<ShareIcon />}>
          שיתוף הספסל
        </Button>
        <Anchor component="button" type="button" fz={15} onClick={onClose}>לא עכשיו</Anchor>
      </Stack>
    </Modal>
  );
}
