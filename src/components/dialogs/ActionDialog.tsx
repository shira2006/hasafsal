import type { ReactNode } from "react";
import { Anchor, Modal, Stack, Text } from "@mantine/core";

interface Props {
  title: string;
  /** Optional explanation under the title */
  description?: string;
  /** Text of the small link under the buttons that closes the dialog */
  cancelLabel: string;
  onClose: () => void;
  /** The action buttons */
  children: ReactNode;
}

/** A small centered dialog: a title, optional text, action buttons, and a "cancel" link. */
export default function ActionDialog({ title, description, cancelLabel, onClose, children }: Props) {
  return (
    <Modal opened onClose={onClose} title={title} withCloseButton={false} size={380}>
      <Stack gap={14}>
        {description && (
          <Text fz={16} c="dimmed">
            {description}
          </Text>
        )}
        {children}
        <Anchor component="button" type="button" fz={15} onClick={onClose}>
          {cancelLabel}
        </Anchor>
      </Stack>
    </Modal>
  );
}
