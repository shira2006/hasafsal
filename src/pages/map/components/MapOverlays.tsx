import { ActionIcon } from "@mantine/core";
import BenchLoader from "../../../components/common/BenchLoader";
import { LocateIcon } from "../../../components/common/icons";
import AddressSearch from "../../../components/form/AddressSearch";
import { centerOnPoint } from "../../../lib/mapCommands";
import { MESSAGES } from "../../../lib/messages";
import { toast } from "../../../lib/toast";
import { useMap } from "../../../stores/mapStore";
import { setChosenPlace, useOrigin, useUserPosition } from "../../../stores/userLocationStore";
import classes from "./MapOverlays.module.css";

interface Props {
  /** A new area of benches is slowly loading (the pill) */
  isLoadingBenches: boolean;
}

/** Drawn OVER the map: the address search, "my location", and the "loading" pill. */
export default function MapOverlays({ isLoadingBenches }: Props) {
  const map = useMap();
  const origin = useOrigin();
  const hasGps = useUserPosition() !== null;

  return (
    <div className={classes.overlays}>
      <div className={classes.top}>
        <AddressSearch
          className={classes.search}
          placeholder="חיפוש רחוב או שכונה"
          near={() => [map.getCenter().lat, map.getCenter().lng]}
          onFound={({ lat, lng, label }) => {
            // Without GPS, the place they look for is also what "near me" means on the board
            if (!hasGps) setChosenPlace({ point: [lat, lng], label });
            centerOnPoint(map, [lat, lng]);
          }}
        />
        <ActionIcon
          className={classes.locate}
          size={46}
          onClick={() => (origin ? centerOnPoint(map, origin) : toast.info(MESSAGES.lookingForLocation))}
          aria-label="המיקום שלי"
          title="המיקום שלי"
        >
          <LocateIcon />
        </ActionIcon>
      </div>
      {isLoadingBenches && (
        <div className={classes.loadingPill}>
          <BenchLoader size={24} once label="טוענים מודעות..." showLabel />
        </div>
      )}
    </div>
  );
}
