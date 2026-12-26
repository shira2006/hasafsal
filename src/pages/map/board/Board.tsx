import { useQueryClient } from "@tanstack/react-query";
import { Anchor, Button, Group } from "@mantine/core";
import type { ReactNode } from "react";
import BenchLoader from "../../../components/common/BenchLoader";
import Cat from "../../../components/common/Cat";
import AddressSearch from "../../../components/form/AddressSearch";
import PaperSheet from "../../../components/notice/PaperSheet";
import { fetchNearest } from "../../../hooks/api/benchQueries";
import { useAsyncAction } from "../../../hooks/common/useAsyncAction";
import { useMinute } from "../../../hooks/common/useMinute";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { BOARD_RADIUS_M } from "../../../lib/boardList";
import { friendlyError } from "../../../lib/errors";
import { formatDistance } from "../../../lib/geo";
import { MESSAGES } from "../../../lib/messages";
import { toast } from "../../../lib/toast";
import { clearFilter, setMaxMeters, useBoardFilter } from "../../../stores/boardFilterStore";
import { setChosenPlace, useChosenPlace, useIsLocationUnavailable, useUserPosition } from "../../../stores/userLocationStore";
import type { LatLng } from "../../../types";
import type { useBoardBenches } from "../hooks/useBoardBenches";
import classes from "./Board.module.css";
import Notice from "./Notice";
import { useMasonry } from "./useMasonry";

type BoardBenches = ReturnType<typeof useBoardBenches>;

/** The cork board: everything posted near the user, as notices. When there is nothing to show, the cat explains why. */
export default function Board({ board }: { board: BoardBenches }) {
  const { shown } = board;
  return (
    <div className={classes.inner}>
      {shown.length > 0 ? (
        <>
          <Greeting count={shown.length} />
          <Notices shown={shown} />
        </>
      ) : (
        <EmptyBoard board={board} />
      )}
    </div>
  );
}

/** "עד 500 מ' מהמיקום הנוכחי", or from the address the user typed. */
function useScopeText() {
  const maxMeters = useBoardFilter((filter) => filter.maxMeters);
  const hasGps = useUserPosition() !== null;
  const chosenPlace = useChosenPlace();
  const from = !hasGps && chosenPlace ? `מ${chosenPlace.label}` : "מהמיקום הנוכחי";
  return `עד ${formatDistance(maxMeters)} ${from}`;
}

/** Without GPS: back to typing an address. */
function OtherAddress() {
  const hasGps = useUserPosition() !== null;
  if (hasGps) return null;
  return (
    <Anchor component="button" type="button" fz="inherit" onClick={() => setChosenPlace(null)}>
      כתובת אחרת
    </Anchor>
  );
}

function Greeting({ count }: { count: number }) {
  const scope = useScopeText();
  return (
    <header className={classes.greeting}>
      <Cat size={74} />
      <div className={classes.speech}>
        <h1 className={classes.greetingTitle}>{count === 1 ? "מודעה אחת מחכה לך" : `${count} מודעות מחכות לך`}</h1>
        <p className={classes.greetingScope}>
          {scope} <OtherAddress />
        </p>
      </div>
    </header>
  );
}

function Notices({ shown }: Pick<BoardBenches, "shown">) {
  const nav = usePanelNavigation();
  const now = useMinute();
  const listRef = useMasonry(shown.map(({ bench }) => bench.id).join());
  return (
    <ul ref={listRef} className={classes.notices}>
      {shown.map(({ bench, meters }) => (
        <li key={bench.id} className={classes.place} data-bench-id={bench.id}>
          <Notice bench={bench} meters={meters} now={now} onOpen={() => nav.openBench(bench.id)} />
        </li>
      ))}
    </ul>
  );
}

/** One big notice with the cat on top of it: used for everything that is not a list of notices. */
function CatNotice({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className={classes.empty}>
      <Cat size={132} />
      <PaperSheet seed="empty" category="plants" className={classes.emptyPaper}>
        <h1 className={classes.emptyTitle}>{title}</h1>
        {text && <p className={classes.emptyText}>{text}</p>}
        {children}
      </PaperSheet>
    </div>
  );
}

function EmptyBoard({ board }: { board: BoardBenches }) {
  const isLocationUnavailable = useIsLocationUnavailable();
  const { categories, maxMeters } = useBoardFilter();
  const scope = useScopeText();
  const nav = usePanelNavigation();

  if (!board.origin) {
    if (!isLocationUnavailable) {
      return (
        <CatNotice title="רגע, איפה אתם?" text="אשרו מיקום בדפדפן, ונראה מה השאירו ממש לידכם.">
          <BenchLoader size={34} label="מחפשים מיקום" />
        </CatNotice>
      );
    }
    return (
      <CatNotice title="איפה לחפש?" text="אין לנו גישה למיקום שלכם. כתבו רחוב ועיר, ונראה מה השאירו שם.">
        <AddressSearch
          placeholder="רחוב ועיר"
          near={() => null}
          onFound={({ lat, lng, label }) => setChosenPlace({ point: [lat, lng], label })}
        />
      </CatNotice>
    );
  }
  if (board.isError) {
    return (
      <CatNotice title="הלוח לא נטען" text="אולי החיבור נפל לרגע.">
        <Button onClick={board.reload}>לנסות שוב</Button>
      </CatNotice>
    );
  }
  if (board.isLoading) {
    return (
      <div className={classes.loading}>
        <BenchLoader size={70} label="טוענים את הלוח" />
      </div>
    );
  }
  if (categories.length > 0 && board.nearbyCount > 0) {
    return (
      <CatNotice title="מזה אין כרגע" text={`אבל יש ${board.nearbyCount === 1 ? "מודעה אחת" : `${board.nearbyCount} מודעות`} מסוג אחר, ${scope}.`}>
        <Button onClick={clearFilter}>להראות הכול</Button>
      </CatNotice>
    );
  }
  return (
    <CatNotice title="שקט פה כרגע" text={`אין מודעות ${scope}. ראיתם משהו ברחוב? תהיו הראשונים לתלות.`}>
      <Group justify="center" gap={8}>
        <Button onClick={nav.openAdd}>פרסום חדש</Button>
        {maxMeters < BOARD_RADIUS_M ? (
          <Button variant="default" onClick={() => setMaxMeters(BOARD_RADIUS_M)}>
            לחפש עד {formatDistance(BOARD_RADIUS_M)}
          </Button>
        ) : (
          <NearestButton origin={board.origin} />
        )}
        <OtherAddress />
      </Group>
    </CatNotice>
  );
}

/** Opens the nearest notice, however far it is. */
function NearestButton({ origin }: { origin: LatLng }) {
  const queryClient = useQueryClient();
  const nav = usePanelNavigation();
  const { run, isRunning } = useAsyncAction(async () => {
    try {
      const nearest = await fetchNearest(queryClient, origin);
      if (!nearest) return toast.info(MESSAGES.noBenchesYet);
      nav.openBench(nearest.bench.id);
      toast.info(MESSAGES.nearestBenchAt(formatDistance(nearest.meters)));
    } catch (error) {
      toast.error(friendlyError(error, MESSAGES.findNearestFailed));
    }
  });
  return (
    <Button variant="default" disabled={isRunning} onClick={run}>
      מה הכי קרוב?
    </Button>
  );
}
