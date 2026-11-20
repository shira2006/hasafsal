import { Button, type MantineSize } from "@mantine/core";
import BenchLoader from "./BenchLoader";

interface Props {
  label: string;
  /** Shown (next to the bench loader) while submitting, e.g. "שולחים..." */
  busyLabel: string;
  isSubmitting: boolean;
  disabled?: boolean;
  size?: MantineSize;
  color?: string;
  type?: "button" | "submit";
  onClick?: () => void;
}

/** A button that shows the bench loader and a "busy" text while it works, and is disabled meanwhile. */
export default function SubmitButton({ label, busyLabel, isSubmitting, disabled = false, size = "md", color, type = "button", onClick }: Props) {
  return (
    <Button type={type} size={size} color={color} disabled={disabled || isSubmitting} onClick={onClick}>
      {isSubmitting ? (
        <>
          <BenchLoader size={size === "sm" ? 16 : 18} label={busyLabel} /> {busyLabel}
        </>
      ) : (
        label
      )}
    </Button>
  );
}
