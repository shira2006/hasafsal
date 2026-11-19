import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { ThemeIcon, UnstyledButton } from "@mantine/core";
import classes from "./Toasts.module.css";

type ToastKind = "success" | "error" | "info";

interface Toast {
  id: number;
  kind: ToastKind;
  text: string;
}

export interface ToastApi {
  success: (text: string) => void;
  error: (text: string) => void;
  info: (text: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const ICON_PATHS: Record<ToastKind, ReactNode> = {
  success: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  error: <path d="M12 6v7M12 17.5v.5" />,
  info: <path d="M12 11v6M12 7v.5" />,
};
const ICON_COLORS: Record<ToastKind, string> = { success: "sage", error: "pink", info: "sky" };
const DURATION_MS: Record<ToastKind, number> = { success: 3500, info: 3500, error: 6000 };
/** At most this many toasts are stacked; older ones are dropped. */
const MAX_VISIBLE = 3;

/**
 * Toast notifications: success, error, info. They disappear by themselves and can be dismissed with a tap.
 * The same text is never shown twice at the same time.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timersRef.current.get(id));
    timersRef.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(
    (kind: ToastKind, text: string) => {
      setToasts((current) => {
        if (current.some((toast) => toast.text === text)) return current; // already showing
        const id = nextIdRef.current++;
        timersRef.current.set(id, setTimeout(() => dismiss(id), DURATION_MS[kind]));
        return [...current, { id, kind, text }].slice(-MAX_VISIBLE);
      });
    },
    [dismiss]
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (text) => show("success", text),
      error: (text) => show("error", text),
      info: (text) => show("info", text),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={classes.stack} aria-live="polite">
        {toasts.map((toast) => (
          <UnstyledButton
            key={toast.id}
            className={classes.toast}
            onClick={() => dismiss(toast.id)}
            role={toast.kind === "error" ? "alert" : "status"}
          >
            <ThemeIcon color={ICON_COLORS[toast.kind]} radius="xl" size={26} c="ink" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                {ICON_PATHS[toast.kind]}
              </svg>
            </ThemeIcon>
            <span>{toast.text}</span>
          </UnstyledButton>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Show toasts from any component: `const toast = useToasts(); toast.success("...")`. */
export function useToasts(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToasts must be used inside ToastProvider");
  return api;
}
