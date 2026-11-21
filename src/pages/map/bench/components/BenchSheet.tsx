import { useState } from "react";
import { ActionIcon, Button, CloseButton, Group, Image, Spoiler, Stack, Text, UnstyledButton } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import benchDrawing from "../../../../assets/bench-generic.svg";
import BenchLoader from "../../../../components/common/BenchLoader";
import { AddressText, CardField } from "../../../../components/common/CardField";
import { SadFaceIcon, ShareIcon } from "../../../../components/common/icons";
import { Sheet, SheetHeader } from "../../../../components/common/Sheet";
import { openPhotoDialog } from "../../../../components/dialogs/dialogs";
import { useAsyncAction } from "../../../../hooks/common/useAsyncAction";
import { formatExpiry } from "../../../../lib/expiry";
import { distanceMeters, formatDistance } from "../../../../lib/geo";
import { benchLink, buildBenchShareText, shareWithToasts } from "../../../../lib/share";
import { useUserPosition } from "../../../../stores/userLocationStore";
import { MEDIA_QUERIES } from "../../../../theme/breakpoints";
import type { BenchAction, Bench } from "../../../../types";
import { useBenchAddress } from "../hooks/useBenchAddress";
import classes from "./BenchSheet.module.css";

interface Props {
  bench: Bench;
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
  const userPosition = useUserPosition();
  const distance = userPosition ? formatDistance(distanceMeters(userPosition, [bench.lat, bench.lng])) : null;
  // Old benches saved a separate location note: show it after the description
  const descriptionText = [bench.description, bench.location_note].filter(Boolean).join("\n") || "ללא תיאור";

  return (
    <Sheet variant="bench">
      {/* Summary on the right (posted time, distance from me, until when); share and close on the left, outside the photo */}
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
              onClick={() => shareWithToasts(benchLink(bench.id), buildBenchShareText(bench))}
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
        <BenchLocation bench={bench} />
      </CardField>

      <BenchActions bench={bench} onTook={onTook} onAdded={onAdded} onMissing={onMissing} />
    </Sheet>
  );
}

/**
 * The bench photo. Tapping it opens it full size.
 * No photo (or it fails to load): our bench drawing and a note, right away, without a loader.
 * The loader shows only while a real photo is loading.
 */
function BenchPhoto({ bench }: { bench: Bench }) {
  const [isBroken, setIsBroken] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (!bench.photo_url || isBroken) {
    return (
      <Stack className={classes.noPhoto} align="center" gap={4}>
        <img className={classes.noPhotoDrawing} src={benchDrawing} alt="" />
        <Text fz="lg">אין תמונה, תצטרכו ללכת לשם לגלות</Text>
      </Stack>
    );
  }

  return (
    <UnstyledButton
      className={classes.photoFrame}
      data-loaded={isLoaded || undefined}
      onClick={() => openPhotoDialog(bench.photo_url as string, "תמונת הפריט")}
      disabled={!isLoaded}
      aria-label="הגדלת התמונה"
    >
      {!isLoaded && <BenchLoader size={36} label="טוענים תמונה" />}
      <Image
        className={classes.photo}
        src={bench.photo_url}
        alt="תמונת הפריט"
        onLoad={() => setIsLoaded(true)}
        onError={() => setIsBroken(true)}
      />
    </UnstyledButton>
  );
}

// The text size and line height are set on the <Text> below AND used to compute the height of N lines,
// so the cut-off always matches the real line height.
const FONT_SIZE_PX = 17;
const LINE_HEIGHT = 1.55;
const LINE_HEIGHT_PX = FONT_SIZE_PX * LINE_HEIGHT;

/**
 * The bench description, cut to a few lines with "קראו עוד" (read more), so the sheet does not need to scroll.
 * Short windows show 2 lines, others 3.
 */
function BenchDescription({ text }: { text: string }) {
  const isShortWindow = useMediaQuery(MEDIA_QUERIES.shortWindow);
  const visibleLines = isShortWindow ? 2 : 3;

  return (
    <Spoiler
      maxHeight={Math.round(LINE_HEIGHT_PX * visibleLines)}
      showLabel="קראו עוד"
      hideLabel="הצגת פחות"
      classNames={{ control: classes.readMore }}
    >
      <Text className={classes.description} fz={FONT_SIZE_PX} lh={LINE_HEIGHT}>
        {text}
      </Text>
    </Spoiler>
  );
}

/** Google Maps walking directions to the bench. */
const navigationUrl = (bench: Bench) =>
  `https://www.google.com/maps/dir/?api=1&destination=${bench.lat},${bench.lng}&travelmode=walking`;

/** The content of the bench's location card: its address and a "navigate there" button, in one row. */
function BenchLocation({ bench }: { bench: Bench }) {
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

/**
 * The three actions, stuck to the bottom of the sheet:
 * "לקחתי" (took, the main action), "הוספתי לספסל" (added, the bench stays) and "זה לא כאן" (not here).
 * All are disabled while one is running.
 */
function BenchActions({ bench, onTook, onAdded, onMissing }: Omit<Props, "onClose">) {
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
