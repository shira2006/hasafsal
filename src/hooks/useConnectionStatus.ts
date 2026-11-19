import { useWindowEvent } from "@mantine/hooks";
import { useToasts } from "../components/common/Toasts";

/** Shows a toast when the internet connection drops or returns, and calls `onReconnect` when it returns. */
export function useConnectionStatus(onReconnect: () => void) {
  const toast = useToasts();

  useWindowEvent("offline", () => toast.error("אין חיבור לאינטרנט"));
  useWindowEvent("online", () => {
    toast.success("החיבור חזר");
    onReconnect();
  });
}
