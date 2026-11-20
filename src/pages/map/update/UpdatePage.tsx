import { useParams, useSearchParams } from "react-router";
import { useBench } from "../../../hooks/api/useBench";
import { useBenchUpdate } from "./hooks/useBenchUpdate";
import { usePanelNavigation } from "../../../hooks/routing/usePanelNavigation";
import { parseUpdateMode } from "../../../lib/routes";
import { openShareDialog } from "../../../components/dialogs/openShareDialog";
import UpdateBenchSheet from "./components/UpdateBenchSheet";
import BenchUnavailable from "../../../components/bench/BenchUnavailable";

/** `#/b/<id>/update?mode=took|added`: update a bench (same place, new description and photo). */
export default function UpdatePage() {
  const { benchId } = useParams();
  const [searchParams] = useSearchParams();
  const mode = parseUpdateMode(searchParams.get("mode"));
  const nav = usePanelNavigation();

  const state = useBench(benchId);
  const bench = state.status === "found" ? state.bench : null;

  const { submitUpdate } = useBenchUpdate({
    // The old bench is gone now, so this sheet leaves by itself (see BenchUnavailable): only the sharing is left to do
    onUpdated: (newBench, message) => openShareDialog(newBench, message),
  });

  if (state.status === "missing" || state.status === "failed") return <BenchUnavailable benchId={benchId} reason={state.status} />;
  if (!bench) return null; // still loading

  return (
    <UpdateBenchSheet
      key={bench.id}
      bench={bench}
      mode={mode}
      onSubmit={(draft) => submitUpdate(bench, mode, draft)}
      onClose={() => nav.openBench(bench.id)}
    />
  );
}
