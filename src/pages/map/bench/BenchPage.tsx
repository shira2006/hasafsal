import { useParams } from "react-router";
import BenchUnavailable from "../../../components/bench/BenchUnavailable";
import { openLeftoverDialog } from "../../../components/dialogs/dialogs";
import { useBench } from "../../../hooks/api/useBench";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import BenchSheet from "./components/BenchSheet";
import { useBenchActions } from "./hooks/useBenchActions";

/** `#/b/<id>`: a bench's panel, with the three actions (took / added / not here). */
export default function BenchPage() {
  const { benchId } = useParams();
  const nav = usePanelNavigation();

  const state = useBench(benchId);
  const bench = state.status === "found" ? state.bench : null;

  const actions = useBenchActions({
    onStartUpdate: (benchToUpdate, mode) => nav.openUpdate(benchToUpdate.id, mode),
    askWhatIsLeft: openLeftoverDialog,
  });

  if (state.status === "missing" || state.status === "failed") return <BenchUnavailable benchId={benchId} reason={state.status} />;
  if (!bench) return null; // still loading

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
