const MAX_SIDE_PX = 1280;
const JPEG_QUALITY = 0.82;

/** Shrinks a photo to at most 1280px and converts it to JPEG, to save data and storage. */
export function shrinkImage(file: File, maxSidePx = MAX_SIDE_PX): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const sourceUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(sourceUrl);
      const scale = Math.min(1, maxSidePx / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("תמונה לא תקינה"))), "image/jpeg", JPEG_QUALITY);
    };
    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl);
      reject(new Error("לא ניתן לקרוא את התמונה"));
    };
    image.src = sourceUrl;
  });
}
