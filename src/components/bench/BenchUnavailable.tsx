import { useEffect, useRef } from "react";
import { usePanelNavigation } from "../../hooks/routing/usePanelNavigation";
import { MESSAGES } from "../../lib/messages";
import { isOwnDeletion } from "../../lib/ownDeletions";
import { toast } from "../../lib/toast";

/**
 * Shown instead of a bench panel when its bench cannot be shown (it does not exist, it was deleted while the panel
 * was open, or it failed to load). It closes the panel, and tells the user why when someone else removed it.
 * (When WE removed it, the action already said so: no second message.)
 */
export default function BenchUnavailable({ benchId, reason }: { benchId: string | undefined; reason: "missing" | "failed" }) {
  const nav = usePanelNavigation();
  // Close once. (In development React runs effects twice; closing is a "go back", which must not happen twice.)
  const didCloseRef = useRef(false);

  useEffect(() => {
    if (didCloseRef.current) return;
    didCloseRef.current = true;
    if (reason === "missing" && !(benchId && isOwnDeletion(benchId))) toast.info(MESSAGES.sharedBenchGone);
    nav.closePanel();
  }, [benchId, reason, nav]);

  return null;
}
