import { useQuery } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { Button, UnstyledButton } from "@mantine/core";
import { Sheet } from "../../../../components/common/Sheet";
import { openPhotoDialog } from "../../../../components/dialogs/dialogs";
import PaperSheet from "../../../../components/notice/PaperSheet";
import { TearOffStrips } from "../../../../components/notice/TearStrips";
import { benchKeys } from "../../../../hooks/api/benchCache";
import { useGoToBench } from "../../../../hooks/api/benchMutations";
import { useMinute } from "../../../../hooks/common/useMinute";
import { mainCategory } from "../../../../lib/categories";
import { formatExpiry } from "../../../../lib/expiry";
import { distanceMeters, formatDistance } from "../../../../lib/geo";
import { noticeText } from "../../../../lib/noticeText";
import { isOnWay } from "../../../../lib/onWay";
import { benchLink, buildBenchShareText, shareWithToasts } from "../../../../lib/share";
import { formatNoticeAge } from "../../../../lib/timeAgo";
import { useOrigin } from "../../../../stores/userLocationStore";
import type { Bench, BenchAction } from "../../../../types";
import { useBenchAddress } from "../hooks/useBenchAddress";
import classes from "./BenchSheet.module.css";

interface Props {
  bench: Bench;
  /** "לקחתי": asks whether anything is left */
  onTook: BenchAction;
  /** "הוספתי משהו": the bench stays and gets updated */
  onAdded: BenchAction;
  /** "זה לא כאן": the bench is no longer there */
  onMissing: BenchAction;
  onClose: () => void;
}

/** Google Maps walking directions to the bench. */
const navigationUrl = (bench: Bench) =>
  `https://www.google.com/maps/dir/?api=1&destination=${bench.lat},${bench.lng}&travelmode=walking`;

/** An open notice: the photo, what it is, where, since when, what to do about it, and the strips to tear. */
export default function BenchSheet({ bench, onTook, onAdded, onMissing, onClose }: Props) {
  const origin = useOrigin();
  const now = useMinute();
  const { address, isLoading: isLoadingAddress } = useBenchAddress(bench);
  const { title, details } = noticeText(bench);
  const distance = origin ? `${formatDistance(distanceMeters(origin, [bench.lat, bench.lng]))} ממך` : null;
  const place = address ?? (isLoadingAddress ? "מחפשים כתובת..." : null);

  return (
    <Sheet label={title} onClose={onClose}>
      <PaperSheet seed={bench.id} category={mainCategory(bench)} className={classes.paper}>
        <BenchPhoto key={bench.id} bench={bench} alt={title} />
        <h1 className={classes.title}>{title}</h1>
        {details && <p className={classes.details}>{details}</p>}

        <dl className={classes.facts}>
          <Fact label="איפה">{[place, distance].filter(Boolean).join(", ") || "הכתובת לא זמינה"}</Fact>
          <Fact label="מתי">
            {formatNoticeAge(bench, now)}, על הלוח עד {formatExpiry(bench.expires_at)}
          </Fact>
        </dl>

        <div className={classes.mainActions}>
          <Button component="a" href={navigationUrl(bench)} target="_blank" rel="noopener noreferrer" variant="default" size="lg">
            איך מגיעים
          </Button>
          <Button size="lg" onClick={() => onTook(bench)}>
            לקחתי
          </Button>
        </div>
        <div className={classes.moreActions}>
          <UnstyledButton onClick={() => shareWithToasts(benchLink(bench.id), buildBenchShareText(bench))}>שיתוף</UnstyledButton>
          <UnstyledButton onClick={() => onAdded(bench)}>הוספתי משהו</UnstyledButton>
          <UnstyledButton onClick={() => onMissing(bench)}>זה לא כאן</UnstyledButton>
        </div>

        <OnMyWayText bench={bench} />
      </PaperSheet>
      <OnMyWayStrips bench={bench} />
    </Sheet>
  );
}

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);

/** The photo; a tap opens it full size. No photo, or a broken one: nothing, the words are enough. */
function BenchPhoto({ bench, alt }: { bench: Bench; alt: string }) {
  const [isBroken, setIsBroken] = useState(false);
  if (!bench.photo_url || isBroken) return null;
  const url = bench.photo_url;
  return (
    <UnstyledButton className={classes.photoButton} onClick={() => openPhotoDialog(url, alt)} aria-label="הגדלת התמונה">
      <img className={classes.photo} src={url} alt={alt} onError={() => setIsBroken(true)} />
    </UnstyledButton>
  );
}

/** Did this browser already say it is on its way? (Written by useGoToBench, kept in lib/onWay.) */
const useIsOnMyWay = (benchId: string) =>
  useQuery({ queryKey: benchKeys.onWay(benchId), queryFn: () => isOnWay(benchId), initialData: () => isOnWay(benchId), networkMode: "always" }).data;

function OnMyWayText({ bench }: { bench: Bench }) {
  const isOnMyWay = useIsOnMyWay(bench.id);
  const others = bench.on_way_count - (isOnMyWay ? 1 : 0);
  const othersText = others === 1 ? "עוד מישהו בדרך לשם" : `עוד ${others} אנשים בדרך לשם`;
  return (
    <p className={classes.onWay} aria-live="polite">
      {isOnMyWay ? <b>רשמנו שאתם בדרך. </b> : <b>יוצאים לשם? תלשו פתק. </b>}
      {others > 0 ? `${othersText}, והראשון שמגיע לוקח.` : isOnMyWay ? "זה לא שומר את הפריט, אז כדאי להזדרז." : "ככה אחרים ידעו שמישהו בדרך."}
    </p>
  );
}

function OnMyWayStrips({ bench }: { bench: Bench }) {
  const isOnMyWay = useIsOnMyWay(bench.id);
  const goTo = useGoToBench();
  return <TearOffStrips onWayCount={bench.on_way_count} isDisabled={isOnMyWay || goTo.isPending} onTear={() => goTo.mutate(bench)} />;
}
