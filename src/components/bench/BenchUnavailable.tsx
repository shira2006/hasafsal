import { useEffect } from "react";
import { Navigate } from "react-router";
import { MESSAGES } from "../../lib/messages";
import { ROUTES } from "../../lib/routes";
import { toast } from "../../lib/toast";

/**
 * Shown instead of a bench panel when the bench in the URL cannot be opened:
 * it goes back to the map (replacing the bad URL in the history), and tells the user why if the bench is gone.
 * (When loading failed, the toast was already shown.)
 */
export default function BenchUnavailable({ reason }: { reason: "missing" | "failed" }) {
  useEffect(() => {
    if (reason === "missing") toast.info(MESSAGES.sharedBenchGone);
  }, [reason]);

  return <Navigate to={ROUTES.map} replace />;
}
