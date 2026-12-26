import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { CloseButton } from "@mantine/core";
import { useFocusTrap, useWindowEvent } from "@mantine/hooks";
import { useView } from "../../hooks/routing/useView";
import classes from "./Sheet.module.css";

interface SheetProps {
  children: ReactNode;
  /** What it is, for screen readers */
  label: string;
  onClose: () => void;
  /** Hide on mobile (while the user places the pin, the whole map must be visible) */
  isHiddenOnMobile?: boolean;
  /** A form: a tap next to it must not throw away what was written */
  keepsOpenOnOutsideTap?: boolean;
}

/**
 * The panel of a bench / add / update. Over the board: a notice taken off the board, in the middle, with the board
 * dimmed. Over the map: at the bottom on mobile and at the side on desktop, and the map stays usable.
 */
export function Sheet({ children, label, onClose, isHiddenOnMobile = false, keepsOpenOnOutsideTap = false }: SheetProps) {
  const view = useView();
  const ref = useRef<HTMLElement>(null);
  // Over the board the sheet is all there is: Tab stays in it. Over the map, the map can be used too.
  const trapRef = useFocusTrap(view === "board");
  const [openedFrom] = useState(() => document.activeElement);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    // Closed: the keyboard goes back to where it was (the notice that was opened)
    return () => {
      if (openedFrom instanceof HTMLElement && openedFrom.isConnected) openedFrom.focus({ preventScroll: true });
    };
  }, [openedFrom]);
  useWindowEvent("keydown", (event) => {
    const isDialogAbove = document.querySelector('[aria-modal="true"]') !== null; // that one closes first
    if (event.key === "Escape" && !isDialogAbove) onClose();
  });
  // Pressed AND released outside: selecting text and letting go outside the sheet does not count
  const wasPressedOutsideRef = useRef(false);
  const isOutside = (event: MouseEvent) => event.target === event.currentTarget;
  const closeOnBackdrop = (event: MouseEvent) => {
    if (!keepsOpenOnOutsideTap && isOutside(event) && wasPressedOutsideRef.current) onClose();
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: tapping outside is a shortcut; the close button and Escape do the same
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape is handled above
    <div
      ref={trapRef}
      className={classes.backdrop} data-over={view} data-hidden-on-mobile={isHiddenOnMobile || undefined} onMouseDown={(event) => {
        wasPressedOutsideRef.current = isOutside(event);
      }}
      onClick={closeOnBackdrop}
    >
      <section ref={ref} className={classes.sheet} role="dialog" aria-label={label} tabIndex={-1} data-autofocus>
        <CloseButton className={classes.close} onClick={onClose} aria-label="סגירה" />
        {children}
      </section>
    </div>
  );
}
