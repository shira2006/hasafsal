import { ActionIcon, Paper, Stack } from "@mantine/core";
import { useMap } from "react-leaflet";
import BenchLoader from "../../../components/common/BenchLoader";
import { HeartIcon, LocateIcon, PlusIcon } from "../../../components/common/icons";
import { usePanel } from "../../../hooks/routing/usePanel";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { centerOnPoint } from "../../../lib/mapCommands";
import { MESSAGES } from "../../../lib/messages";
import { toast } from "../../../lib/toast";
import { useUserPosition } from "../../../stores/userLocationStore";
import { useGoToNearestBench } from "../hooks/useGoToNearestBench";
import classes from "./MapOverlays.module.css";
import OverlayLayer from "./OverlayLayer";

interface Props {
  /** A new area of benches is slowly loading (the pill) */
  isLoadingBenches: boolean;
}

/**
 * The always-there things drawn OVER the map: the "loading benches" pill and the floating buttons (add a bench, the
 * nearest bench, my location). (The bar for placing the new pin belongs to the pin: see MapMarkers.)
 */
export default function MapOverlays({ isLoadingBenches }: Props) {
  const map = useMap();
  const nav = usePanelNavigation();
  const isAddOpen = usePanel().kind === "add";
  const userPosition = useUserPosition();
  const goToNearestBench = useGoToNearestBench();

  return (
    <OverlayLayer>
      {isLoadingBenches && (
        <Paper withBorder className={classes.loadingPill}>
          <BenchLoader size={26} once label="טוענים ספסלים..." showLabel />
        </Paper>
      )}

      <Stack className={classes.menu} gap={12} align="flex-end">
        {!isAddOpen && (
          <ActionIcon
            variant="filled"
            color="peach"
            size={50}
            radius="50%"
            c="ink"
            onClick={nav.openAdd}
            aria-label="הוספת ספסל במיקום שלי"
            title="הוספת ספסל כאן"
          >
            <PlusIcon />
          </ActionIcon>
        )}
        <ActionIcon color="pink" size={50} radius="50%" onClick={goToNearestBench} aria-label="הספסל הקרוב אליי" title="הספסל הקרוב אליי">
          <HeartIcon size={24} />
        </ActionIcon>
        <ActionIcon
          size={50}
          radius="50%"
          onClick={() => (userPosition ? centerOnPoint(map, userPosition) : toast.info(MESSAGES.lookingForLocation))}
          aria-label="המיקום שלי"
          title="המיקום שלי"
        >
          <LocateIcon />
        </ActionIcon>
      </Stack>
    </OverlayLayer>
  );
}
