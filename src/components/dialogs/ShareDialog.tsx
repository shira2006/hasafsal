import { Button } from "@mantine/core";
import { MESSAGES } from "../../lib/messages";
import { benchLink } from "../../lib/share";
import { useShare } from "../../hooks/share/useShare";
import { ShareIcon } from "../common/icons";
import ActionDialog from "./ActionDialog";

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
    <ActionDialog
      title={message}
      description="רוצים לספר לחברים ולשכנים? שולחים להם קישור ישר לספסל הזה."
      cancelLabel="לא עכשיו"
      onClose={onClose}
    >
      <Button color="sky" size="lg" onClick={shareBench} disabled={isSharing} leftSection={<ShareIcon />}>
        שיתוף הספסל
      </Button>
    </ActionDialog>
  );
}
