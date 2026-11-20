import { Spoiler, Text } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { MEDIA_QUERIES } from "../../../../theme/breakpoints";
import classes from "./BenchSheet.module.css";

// The text size and line height are set on the <Text> below AND used to compute the height of N lines,
// so the cut-off always matches the real line height.
const FONT_SIZE_PX = 17;
const LINE_HEIGHT = 1.55;
const LINE_HEIGHT_PX = FONT_SIZE_PX * LINE_HEIGHT;

/**
 * The bench description, cut to a few lines with "קראו עוד" (read more), so the sheet does not need to scroll.
 * Short windows show 2 lines, others 3.
 */
export default function BenchDescription({ text }: { text: string }) {
  const isShortWindow = useMediaQuery(MEDIA_QUERIES.shortWindow);
  const visibleLines = isShortWindow ? 2 : 3;

  return (
    <Spoiler
      maxHeight={Math.round(LINE_HEIGHT_PX * visibleLines)}
      showLabel="קראו עוד"
      hideLabel="הצגת פחות"
      classNames={{ control: classes.readMore }}
    >
      <Text className={classes.description} fz={FONT_SIZE_PX} lh={LINE_HEIGHT}>
        {text}
      </Text>
    </Spoiler>
  );
}
