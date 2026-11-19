import { Modal } from "@mantine/core";
import classes from "./PhotoModal.module.css";

interface Props {
  src: string;
  alt: string;
  onClose: () => void;
}

/** The photo full size, above everything. Closes with a tap on the backdrop, the close button, or Escape. */
export default function PhotoModal({ src, alt, onClose }: Props) {
  return (
    <Modal
      opened
      onClose={onClose}
      size="auto"
      padding={0}
      withCloseButton={false}
      overlayProps={{ backgroundOpacity: 0.82, color: "rgb(35, 45, 50)" }}
      classNames={{ content: classes.content, body: classes.body }}
      aria-label={alt}
    >
      {/* Tapping the photo itself does not close it; tapping around it does */}
      <img className={classes.photo} src={src} alt={alt} />
    </Modal>
  );
}
