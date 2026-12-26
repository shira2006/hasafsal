import { Button, UnstyledButton } from "@mantine/core";
import { PlusIcon } from "../../../components/common/icons";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import type { View } from "../../../hooks/routing/useView";
import type { NearbyBench } from "../../../lib/boardList";
import { useMapPicture } from "../hooks/useMapPicture";
import classes from "./ViewDock.module.css";

interface Props {
  view: View;
  shown: NearbyBench[];
  onSwitch: (view: View) => void;
}

/**
 * Always at the bottom, in both views: a small picture of the OTHER view (a tap goes there), and "new post".
 */
export default function ViewDock({ view, shown, onSwitch }: Props) {
  const nav = usePanelNavigation();
  const mapPicture = useMapPicture(shown, view === "board");
  const isBoard = view === "board";

  return (
    <div className={classes.dock}>
      <UnstyledButton className={classes.thumbnail} onClick={() => onSwitch(isBoard ? "map" : "board")} aria-label={isBoard ? "מעבר למפה" : "חזרה ללוח"}>
        {isBoard ? (
          <span className={classes.map} style={mapPicture ? { backgroundImage: `url(${mapPicture})` } : undefined} />
        ) : (
          <span className={classes.board}>
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
        <span className={classes.label}>{isBoard ? "מפה" : "לוח"}</span>
      </UnstyledButton>
      <Button className={classes.post} size="lg" leftSection={<PlusIcon size={22} />} onClick={nav.openAdd}>
        פרסום חדש
      </Button>
    </div>
  );
}
