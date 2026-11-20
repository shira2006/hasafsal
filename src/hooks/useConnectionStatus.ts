import { useWindowEvent } from "@mantine/hooks";
import { useToasts } from "./useToasts";
import { MESSAGES } from "../lib/messages";

/** Shows a toast when the internet connection drops or returns, and calls `onReconnect` when it returns. */
export function useConnectionStatus(onReconnect: () => void) {
  const toast = useToasts();

  useWindowEvent("offline", () => toast.error(MESSAGES.offline));
  useWindowEvent("online", () => {
    toast.success(MESSAGES.backOnline);
    onReconnect();
  });
}
