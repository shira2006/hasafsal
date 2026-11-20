import { ActionIcon, CloseButton, Stack, Text } from "@mantine/core";
import type { BenchAction, Item } from "../../../../types";
import { distanceMeters, formatDistance } from "../../../../lib/geo";
import { formatExpiry } from "../../../../lib/expiry";
import { benchLink, buildBenchShareText } from "../../../../lib/share";
import { useUserPosition } from "../../../../stores/userLocationStore";
import { useShare } from "../../../../hooks/share/useShare";
import { CardField } from "../../../../components/common/CardField";
import { ShareIcon } from "../../../../components/common/icons";
import { Sheet, SheetHeader } from "../../../../components/common/Sheet";
import BenchPhoto from "./BenchPhoto";
import BenchDescription from "./BenchDescription";
import BenchLocationCard from "./BenchLocationCard";
import BenchActions from "./BenchActions";
import classes from "./BenchSheet.module.css";

interface Props {
  bench: Item;
  /** "לקחתי": asks whether anything is left */
  onTook: BenchAction;
  /** "הוספתי לספסל": the bench stays and gets updated */
  onAdded: BenchAction;
  /** "זה לא כאן": the bench is no longer there */
  onMissing: BenchAction;
  onClose: () => void;
}

const formatPostedTime = (createdAt: string) =>
  new Date(createdAt).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short" });

/** The bench view: when it was posted, photo, description, location, and the three actions. */
export default function BenchSheet({ bench, onTook, onAdded, onMissing, onClose }: Props) {
  const { share } = useShare();
  const userPosition = useUserPosition();
  const distance = userPosition ? formatDistance(distanceMeters(userPosition, [bench.lat, bench.lng])) : null;
  // Old benches saved a separate location note: show it after the description
  const descriptionText = [bench.description, bench.location_note].filter(Boolean).join("\n") || "ללא תיאור";

  return (
    <Sheet variant="bench">
      {/* Summary on the right (posted time, distance from me); share and close on the left, outside the photo */}
      <SheetHeader
        lead={
          <Stack gap={0} className={classes.summary}>
            <Text fz="sm" c="dimmed">פורסם {formatPostedTime(bench.created_at)}</Text>
            {distance && <Text fz="sm" c="dimmed">{distance} ממך</Text>}
            <Text fz="sm" c="dimmed">במפה עד {formatExpiry(bench.expires_at)}</Text>
          </Stack>
        }
        actions={
          <>
            <ActionIcon
              variant="white"
              size={36}
              radius="sm"
              className={classes.headerButton}
              onClick={() => share(benchLink(bench.id), buildBenchShareText(bench))}
              aria-label="שיתוף הספסל"
              title="שיתוף"
            >
              <ShareIcon size={18} />
            </ActionIcon>
            <CloseButton onClick={onClose} aria-label="סגירה" />
          </>
        }
      />

      <BenchPhoto key={bench.id} bench={bench} />

      <CardField label="תיאור">
        <BenchDescription key={bench.id} text={descriptionText} />
      </CardField>

      <CardField label="מיקום">
        <BenchLocationCard bench={bench} />
      </CardField>

      <BenchActions bench={bench} onTook={onTook} onAdded={onAdded} onMissing={onMissing} />
    </Sheet>
  );
}
