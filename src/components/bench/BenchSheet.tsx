import { ActionIcon, CloseButton, Input, Paper, Stack, Text } from "@mantine/core";
import { MESSAGES } from "../../lib/messages";
import type { Item, LatLng } from "../../types";
import { distanceMeters, formatDistance } from "../../lib/geo";
import { benchLink } from "../../lib/share";
import { useShare } from "../../hooks/useShare";
import { ShareIcon } from "../common/icons";
import { Sheet, SheetHeader } from "../common/Sheet";
import BenchPhoto from "./BenchPhoto";
import BenchDescription from "./BenchDescription";
import BenchLocationCard from "./BenchLocationCard";
import BenchActions from "./BenchActions";
import classes from "./BenchSheet.module.css";

interface Props {
  bench: Item;
  userPosition: LatLng | null;
  /** "לקחתי": asks whether anything is left */
  onTook: (bench: Item) => void;
  /** "הוספתי לספסל": the bench stays and gets updated */
  onAdded: (bench: Item) => void;
  /** "זה לא כאן": the bench is no longer there */
  onMissing: (bench: Item) => Promise<void>;
  onClose: () => void;
}

const formatPostedTime = (createdAt: string) =>
  new Date(createdAt).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short" });

/** The bench view: when it was posted, photo, description, location, and the three actions. */
export default function BenchSheet({ bench, userPosition, onTook, onAdded, onMissing, onClose }: Props) {
  const { share } = useShare();
  const distance = userPosition ? formatDistance(distanceMeters(userPosition, [bench.lat, bench.lng])) : null;
  // Old benches saved a separate location note: show it after the description
  const descriptionText = [bench.description, bench.location_note].filter(Boolean).join("\n") || "ללא תיאור";

  return (
    <Sheet variant="bench">
      {/* Summary on the right (posted time, distance from me); share and close on the left, outside the photo */}
      <SheetHeader
        title={
          <Stack gap={0} className={classes.summary}>
            <Text fz={14} c="dimmed">פורסם {formatPostedTime(bench.created_at)}</Text>
            {distance && <Text fz={14} c="dimmed">{distance} ממך</Text>}
          </Stack>
        }
        actions={
          <>
            <ActionIcon
              variant="white"
              size={36}
              radius={10}
              className={classes.headerButton}
              onClick={() => share(benchLink(bench.id), MESSAGES.shareTextBench)}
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

      <Input.Wrapper label="תיאור">
        <Paper withBorder className={classes.card}>
          <BenchDescription key={bench.id} text={descriptionText} />
        </Paper>
      </Input.Wrapper>

      <Input.Wrapper label="מיקום">
        <BenchLocationCard bench={bench} />
      </Input.Wrapper>

      <BenchActions bench={bench} onTook={onTook} onAdded={onAdded} onMissing={onMissing} />
    </Sheet>
  );
}
