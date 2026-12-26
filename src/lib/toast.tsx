import { notifications } from "@mantine/notifications";
import type { ReactNode } from "react";

/**
 * Toast messages, built on Mantine's notifications system (the <Notifications /> container is mounted in main.tsx,
 * and its position, stacking limit and look are set once in the theme).
 *
 *   toast.success("הקישור הועתק");   toast.error(friendlyError(e));   toast.info("...");
 *
 * There is nothing to provide or inject: import `toast` and call it from any component, hook or plain function.
 */

type ToastKind = "success" | "error" | "info";

interface ToastStyle {
  /** Theme color of the round icon */
  color: string;
  /** Inside the icon */
  glyph: ReactNode;
  /** How long it stays. Errors stay longer, so they can be read. */
  durationMs: number;
}

const TOAST_STYLES: Record<ToastKind, ToastStyle> = {
  success: { color: "leaf", glyph: <path d="M5 12.5l4.5 4.5L19 7.5" />, durationMs: 3500 },
  error: { color: "danger", glyph: <path d="M12 6v7M12 17.5v.5" />, durationMs: 6000 },
  info: { color: "userDot", glyph: <path d="M12 11v6M12 7v.5" />, durationMs: 3500 },
};

function showToast(kind: ToastKind, text: string) {
  const { color, glyph, durationMs } = TOAST_STYLES[kind];
  notifications.show({
    // The text is the id: showing the same text again while it is on screen does nothing (no duplicates)
    id: text,
    message: text,
    color,
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {glyph}
      </svg>
    ),
    autoClose: durationMs,
    // A tap anywhere on the toast dismisses it
    onClick: () => notifications.hide(text),
  });
}

export const toast = {
  success: (text: string) => showToast("success", text),
  error: (text: string) => showToast("error", text),
  info: (text: string) => showToast("info", text),
};
