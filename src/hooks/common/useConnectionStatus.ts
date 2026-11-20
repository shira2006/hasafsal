import { useWindowEvent } from "@mantine/hooks";
import { toast } from "../../lib/toast";
import { MESSAGES } from "../../lib/messages";

/** Shows a toast when the internet connection drops or returns, and calls `onReconnect` when it returns. */
export function useConnectionStatus(onReconnect: () => void) {

  useWindowEvent("offline", () => toast.error(MESSAGES.offline));
  useWindowEvent("online", () => {
    toast.success(MESSAGES.backOnline);
    onReconnect();
  });
}
