import { createContext, useContext } from "react";

export type ToastKind = "success" | "error" | "info";

export interface ToastApi {
  success: (text: string) => void;
  error: (text: string) => void;
  info: (text: string) => void;
}

/** Filled by <ToastProvider> (components/common/Toasts.tsx), which also draws the toasts. */
export const ToastContext = createContext<ToastApi | null>(null);

/** Show toasts from any component or hook: `const toast = useToasts(); toast.success("...")`. */
export function useToasts(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToasts must be used inside ToastProvider");
  return api;
}
