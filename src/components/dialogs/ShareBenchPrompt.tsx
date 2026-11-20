import { Anchor, Button, Stack, Text } from "@mantine/core";
import { useShare } from "../../hooks/share/useShare";
import { formatExpiry } from "../../lib/expiry";
import { benchLink, buildBenchShareText } from "../../lib/share";
import type { Item } from "../../types";
import { ShareIcon } from "../common/icons";

interface Props {
  /** The bench that was just published or updated */
  bench: Item;
  /** Close the dialog */
  onDone: () => void;
}

/**
 * The content of the "share it now" dialog. Sharing is the whole point of the app: a bench only helps if the right
 * people hear about it before the street is cleared, so this is not a polite offer but the next step.
 */
export default function ShareBenchPrompt({ bench, onDone }: Props) {
  const { share, isSharing } = useShare();

  async function shareBench() {
    if (isSharing) return;
    const result = await share(benchLink(bench.id), buildBenchShareText(bench));
    if (result === "shared" || result === "copied") onDone();
  }

  return (
    <Stack gap={14}>
      <Text fz="md">
        הצעד הכי חשוב עכשיו: לשתף! שלחו את הקישור לקבוצות הוואטסאפ והפייסבוק של השכונה והבניין, כדי שהפריט יגיע למי
        שצריך אותו לפני שיפנו אותו.
      </Text>
      <Text fz="sm" c="dimmed">
        הספסל יופיע במפה עד {formatExpiry(bench.expires_at)}.
      </Text>
      <Button color="sky" size="lg" onClick={shareBench} disabled={isSharing} leftSection={<ShareIcon />}>
        שיתוף עכשיו
      </Button>
      <Anchor component="button" type="button" fz="sm" onClick={onDone}>
        לא עכשיו
      </Anchor>
    </Stack>
  );
}
