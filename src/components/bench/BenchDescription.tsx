import { Spoiler, Text } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import classes from "./BenchSheet.module.css";

// Font size 17px * line height 1.55 ≈ 26px per line
const LINE_HEIGHT_PX = 26;

/**
 * The bench description, cut to a few lines with "קראו עוד" (read more), so the sheet does not need to scroll.
 * Short windows show 2 lines, others 3.
 */
export default function BenchDescription({ text }: { text: string }) {
  const isShortWindow = useMediaQuery("(max-height: 700px)");
  const visibleLines = isShortWindow ? 2 : 3;

  return (
    <Spoiler
      maxHeight={LINE_HEIGHT_PX * visibleLines}
      showLabel="קראו עוד"
      hideLabel="הצגת פחות"
      classNames={{ control: classes.readMore }}
    >
      <Text className={classes.description}>{text}</Text>
    </Spoiler>
  );
}
