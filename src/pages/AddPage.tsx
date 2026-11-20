import { usePanelNavigation } from "../hooks/routing/usePanelNavigation";
import AddBenchSheet from "../components/add/AddBenchSheet";
import { useMapPageContext } from "./MapPageContext";

/** `#/add`: post a new bench. The location logic lives in MapPage (the map shows the pin); the form is in the sheet. */
export default function AddPage() {
  const { addFlow } = useMapPageContext();
  const nav = usePanelNavigation();

  return <AddBenchSheet flow={addFlow} onClose={nav.closePanel} />;
}
