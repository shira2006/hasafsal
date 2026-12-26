import type { ReactNode } from "react";
import { Group, Title } from "@mantine/core";
import classes from "./Sheet.module.css";

export type SheetVariant = "default" | "tall" | "bench";

interface SheetProps {
  children: ReactNode;
  /** "bench": the bench view (actions stick to the bottom); "tall": may use up to 90% of the screen */
  variant?: SheetVariant;
  /** Hide on mobile (while the user places the pin, the whole map must be visible) */
  isHiddenOnMobile?: boolean;
}

/**
 * The panel for a bench / add / update: a bottom sheet over the map on mobile,
 * a side panel next to the map on desktop (>= 900px).
 */
export function Sheet({ children, variant = "default", isHiddenOnMobile = false }: SheetProps) {
  return (
    <section className={classes.sheet} data-variant={variant} data-hidden-on-mobile={isHiddenOnMobile || undefined}>
      {children}
    </section>
  );
}

interface SheetHeaderProps {
  /** A heading. Use `lead` instead for custom content. */
  title?: string;
  /** Custom content in the heading's place (e.g. the bench summary: posted time and distance) */
  lead?: ReactNode;
  /** Buttons on the other side (publish, share, close...) */
  actions: ReactNode;
}

/** Top row of a sheet: a heading (or custom lead content) on one side, actions (and the close button) on the other. */
export function SheetHeader({ title, lead, actions }: SheetHeaderProps) {
  return (
    <Group justify="space-between" wrap="nowrap" gap={10}>
      {title !== undefined ? (
        <Title order={2} className={classes.title}>
          {title}
        </Title>
      ) : (
        lead
      )}
      <Group gap={8} wrap="nowrap">
        {actions}
      </Group>
    </Group>
  );
}
