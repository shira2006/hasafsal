import { useState } from "react";
import { Image, Stack, Text, UnstyledButton } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import type { Item } from "../../../../types";
import benchDrawing from "../../../../assets/bench-generic.svg";
import BenchLoader from "../../../../components/common/BenchLoader";
import PhotoModal from "./PhotoModal";
import classes from "./BenchSheet.module.css";

/**
 * The bench photo. Tapping it opens it full size.
 * No photo (or it fails to load): our bench drawing and a note, right away, without a loader.
 * The loader shows only while a real photo is loading.
 */
export default function BenchPhoto({ bench }: { bench: Item }) {
  const [isBroken, setIsBroken] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isFullSizeOpen, fullSize] = useDisclosure(false);

  if (!bench.photo_url || isBroken) {
    return (
      <Stack className={classes.noPhoto} align="center" gap={4}>
        <img className={classes.noPhotoDrawing} src={benchDrawing} alt="" />
        <Text fz="lg">אין תמונה, תצטרכו ללכת לשם לגלות</Text>
      </Stack>
    );
  }

  return (
    <>
      <UnstyledButton
        className={classes.photoFrame}
        data-loaded={isLoaded || undefined}
        onClick={fullSize.open}
        disabled={!isLoaded}
        aria-label="הגדלת התמונה"
      >
        {!isLoaded && <BenchLoader size={36} label="טוענים תמונה" />}
        <Image
          className={classes.photo}
          src={bench.photo_url}
          alt="תמונת הפריט"
          onLoad={() => setIsLoaded(true)}
          onError={() => setIsBroken(true)}
        />
      </UnstyledButton>
      {isFullSizeOpen && <PhotoModal src={bench.photo_url} alt="תמונת הפריט" onClose={fullSize.close} />}
    </>
  );
}
