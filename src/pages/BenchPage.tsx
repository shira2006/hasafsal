import { useParams } from "react-router";
import { useBench } from "../hooks/bench/useBench";
import { useBenchActions } from "../hooks/bench/useBenchActions";
import { useFocusBench } from "../hooks/bench/useFocusBench";
import { usePanelNavigation } from "../hooks/routing/usePanelNavigation";
import BenchSheet from "../components/bench/BenchSheet";
import LeftoverDialog from "../components/dialogs/LeftoverDialog";
import BenchUnavailable from "../components/bench/BenchUnavailable";
import { useMapPageContext } from "./MapPageContext";

/** `#/b/<id>`: a bench's panel, with the three actions (took / added / not here). */
export default function BenchPage() {
  const { benchId } = useParams();
  const { userPosition, benches, focusOn } = useMapPageContext();
  const nav = usePanelNavigation();

  const state = useBench(benchId, benches);
  const bench = state.status === "found" ? state.bench : null;
  useFocusBench(bench, focusOn);

  const actions = useBenchActions({
    onStartUpdate: (benchToUpdate, mode) => nav.openUpdate(benchToUpdate.id, mode),
    onBenchRemoved: nav.closePanel,
  });

  if (state.status === "missing" || state.status === "failed") return <BenchUnavailable reason={state.status} />;
  if (!bench) return null; // still loading

  return (
    <>
      <BenchSheet
        bench={bench}
        userPosition={userPosition}
        onTook={actions.tookFromBench}
        onAdded={actions.addedToBench}
        onMissing={actions.reportMissing}
        onClose={nav.closePanel}
      />
      {actions.leftoverQuestionBench && (
        <LeftoverDialog onAnswer={actions.answerLeftoverQuestion} onClose={actions.cancelLeftoverQuestion} />
      )}
    </>
  );
}
