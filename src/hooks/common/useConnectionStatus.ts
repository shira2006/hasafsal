import { useWindowEvent } from "@mantine/hooks";
import { MESSAGES } from "../../lib/messages";
import { toast } from "../../lib/toast";

/**
 * Shows a toast when the internet connection drops or returns.
 * (Reloading the data when the connection returns is done by the query cache by itself.)
 */
export function useConnectionStatus() {
  useWindowEvent("offline", () => toast.error(MESSAGES.offline));
  useWindowEvent("online", () => toast.success(MESSAGES.backOnline));
}
