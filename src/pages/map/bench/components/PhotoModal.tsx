import { Modal } from "@mantine/core";
import { palette } from "../../../../theme/theme";
import classes from "./PhotoModal.module.css";

interface Props {
  src: string;
  alt: string;
  onClose: () => void;
}

/** The photo full size, above everything. Closes with the close button, a tap on the backdrop, or Escape. */
export default function PhotoModal({ src, alt, onClose }: Props) {
  return (
    <Modal
      opened
      onClose={onClose}
      size="auto"
      padding={0}
      overlayProps={{ backgroundOpacity: 0.82, color: palette.overlay }}
      closeButtonProps={{ "aria-label": "סגירה" }}
      classNames={{ content: classes.content, header: classes.header, body: classes.body }}
      aria-label={alt}
    >
      {/* Tapping the photo itself does not close it; tapping around it does */}
      <img className={classes.photo} src={src} alt={alt} />
    </Modal>
  );
}
