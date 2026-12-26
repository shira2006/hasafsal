import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { useRouteBench } from "./hooks/useRouteBench";
import BenchSheet from "./components/BenchSheet";
import { useBenchActions } from "./hooks/useBenchActions";

/** `#/b/<id>`: a bench's panel, with the three actions (took / added / not here). The bench is loaded by the route's loader (benchLoader). */
export default function BenchPage() {
  const bench = useRouteBench();
  const nav = usePanelNavigation();
  const actions = useBenchActions();

  return (
    <BenchSheet
      bench={bench}
      onTook={actions.tookFromBench}
      onAdded={actions.addedToBench}
      onMissing={actions.reportMissing}
      onClose={nav.closePanel}
    />
  );
}
